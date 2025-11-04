"use client";
import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  DefaultDeviceController,
  DefaultMeetingSession,
  ConsoleLogger,
  LogLevel,
  MeetingSessionConfiguration,
  VideoTileState,
  DataMessage,
} from "amazon-chime-sdk-js";

interface Attendee {
  attendeeId: string;
  name: string;
  muted: boolean;
  videoEnabled: boolean;
}

interface ChatMessage {
  sender: string;
  message: string;
  timestamp: number;
}

export default function MeetingPage() {
  const { projectId } = useParams();
  const router = useRouter();
  const [meetingSession, setMeetingSession] =
    useState<DefaultMeetingSession | null>(null);
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showChat, setShowChat] = useState(false);
  const [showRoster, setShowRoster] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [attendees, setAttendees] = useState<Map<string, Attendee>>(new Map());
  const [videoTiles, setVideoTiles] = useState<Map<number, string>>(new Map());
  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedAudioInput, setSelectedAudioInput] = useState("");
  const [selectedVideoInput, setSelectedVideoInput] = useState("");

  const audioElementRef = useRef<HTMLAudioElement>(null);
  const videoRefs = useRef<Map<number, HTMLVideoElement>>(new Map());
  const contentShareRef = useRef<HTMLVideoElement>(null);

  const setupObservers = useCallback((session: DefaultMeetingSession) => {
    session.audioVideo.addObserver({
      videoTileDidUpdate: (tileState: VideoTileState) => {
        if (!tileState.boundVideoElement) {
          const videoElement = tileState.isContent
            ? contentShareRef.current
            : videoRefs.current.get(tileState.tileId!);
          if (videoElement) {
            session.audioVideo.bindVideoElement(
              tileState.tileId!,
              videoElement
            );
          }
        }
        setVideoTiles((prev) =>
          new Map(prev).set(tileState.tileId!, tileState.boundAttendeeId!)
        );
      },
      videoTileWasRemoved: (tileId: number) => {
        setVideoTiles((prev) => {
          const newMap = new Map(prev);
          newMap.delete(tileId);
          return newMap;
        });
      },
    });

    session.audioVideo.realtimeSubscribeToAttendeeIdPresence(
      (attendeeId: string, present: boolean, externalUserId?: string) => {
        if (present) {
          setAttendees((prev) => {
            const newMap = new Map(prev);
            const username =
              externalUserId?.split("#")[0] ||
              attendeeId.split("#")[0] ||
              "Unknown";
            newMap.set(attendeeId, {
              attendeeId,
              name: username,
              muted: false,
              videoEnabled: false,
            });
            return newMap;
          });
        } else {
          setAttendees((prev) => {
            const newMap = new Map(prev);
            newMap.delete(attendeeId);
            return newMap;
          });
        }
      }
    );

    session.audioVideo.realtimeSubscribeToVolumeIndicator(
      "",
      (attendeeId, volume, muted) => {
        setAttendees((prev) => {
          const newMap = new Map(prev);
          const attendee = newMap.get(attendeeId);
          if (attendee) {
            attendee.muted = muted || false;
            newMap.set(attendeeId, attendee);
          }
          return newMap;
        });
      }
    );

    session.audioVideo.realtimeSubscribeToReceiveDataMessage(
      "chat",
      (dataMessage: DataMessage) => {
        const data = JSON.parse(dataMessage.text());
        setChatMessages((prev) => [...prev, data]);
      }
    );
  }, []);

  useEffect(() => {
    const initializeMeeting = async () => {
      try {
        const storedInfo = sessionStorage.getItem("chimeMeetingInfo");
        if (!storedInfo) {
          toast.error("No meeting information found");
          router.push(`/user/projects/${projectId}`);
          return;
        }

        const joinInfo = JSON.parse(storedInfo);
        const meeting = joinInfo.meeting || joinInfo.Meeting;
        const attendee = joinInfo.attendee || joinInfo.Attendee;

        if (!meeting?.mediaPlacement && !meeting?.MediaPlacement) {
          throw new Error("Invalid meeting data");
        }

        const logger = new ConsoleLogger("ChimeMeeting", LogLevel.WARN);
        const deviceController = new DefaultDeviceController(logger);
        const configuration = new MeetingSessionConfiguration(
          meeting,
          attendee
        );
        const session = new DefaultMeetingSession(
          configuration,
          logger,
          deviceController
        );

        const audioInputs = await session.audioVideo.listAudioInputDevices();
        const videoInputs = await session.audioVideo.listVideoInputDevices();
        setAudioDevices(audioInputs);
        setVideoDevices(videoInputs);

        if (audioInputs.length > 0) {
          await session.audioVideo.startAudioInput(audioInputs[0].deviceId);
          setSelectedAudioInput(audioInputs[0].deviceId);
        }

        const audioElement = audioElementRef.current;
        if (audioElement) {
          session.audioVideo.bindAudioElement(audioElement);
        }

        setupObservers(session);
        session.audioVideo.start();
        setMeetingSession(session);
        setIsLoading(false);
        toast.success("Connected to meeting");
      } catch (error) {
        console.error("Failed to initialize meeting:", error);
        toast.error("Failed to join meeting");
        router.push(`/user/projects/${projectId}`);
      }
    };

    initializeMeeting();

    return () => {
      if (meetingSession) {
        meetingSession.audioVideo.stopLocalVideoTile();
        meetingSession.audioVideo.stop();
      }
    };
  }, [projectId, router, setupObservers]);

  const toggleAudio = () => {
    if (!meetingSession) return;
    if (isAudioMuted) {
      meetingSession.audioVideo.realtimeUnmuteLocalAudio();
      setIsAudioMuted(false);
    } else {
      meetingSession.audioVideo.realtimeMuteLocalAudio();
      setIsAudioMuted(true);
    }
  };

  const toggleVideo = async () => {
    if (!meetingSession) return;
    try {
      if (isVideoEnabled) {
        meetingSession.audioVideo.stopLocalVideoTile();
        setIsVideoEnabled(false);
      } else {
        const device = selectedVideoInput || videoDevices[0]?.deviceId;
        if (device) {
          await meetingSession.audioVideo.startVideoInput(device);
          meetingSession.audioVideo.startLocalVideoTile();
          setIsVideoEnabled(true);
        }
      }
    } catch (error) {
      toast.error("Failed to toggle video");
    }
  };

  const toggleScreenShare = async () => {
    if (!meetingSession) return;
    try {
      if (isScreenSharing) {
        await meetingSession.audioVideo.stopContentShare();
        setIsScreenSharing(false);
      } else {
        await meetingSession.audioVideo.startContentShareFromScreenCapture();
        setIsScreenSharing(true);
      }
    } catch (error) {
      toast.error("Failed to share screen");
    }
  };

  const sendChatMessage = () => {
    if (!meetingSession || !chatInput.trim()) return;
    const message: ChatMessage = {
      sender: "You",
      message: chatInput,
      timestamp: Date.now(),
    };
    meetingSession.audioVideo.realtimeSendDataMessage(
      "chat",
      JSON.stringify(message)
    );
    setChatMessages((prev) => [...prev, message]);
    setChatInput("");
  };

  const changeAudioInput = async (deviceId: string) => {
    if (!meetingSession) return;
    await meetingSession.audioVideo.startAudioInput(deviceId);
    setSelectedAudioInput(deviceId);
  };

  const changeVideoInput = async (deviceId: string) => {
    if (!meetingSession) return;
    setSelectedVideoInput(deviceId);
    if (isVideoEnabled) {
      await meetingSession.audioVideo.startVideoInput(deviceId);
    }
  };

  const leaveMeeting = () => {
    if (meetingSession) {
      meetingSession.audioVideo.stop();
    }
    sessionStorage.removeItem("chimeMeetingInfo");
    router.push(`/user/projects/${projectId}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Connecting...</div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-900 flex flex-col">
      <div className="flex-1 flex overflow-hidden">
        {/* Video Grid */}
        <div
          className="flex-1 p-4 grid gap-2"
          style={{
            gridTemplateColumns: `repeat(auto-fit, minmax(300px, 1fr))`,
          }}
        >
          {Array.from(videoTiles.entries()).map(([tileId, attendeeId]) => (
            <div
              key={tileId}
              className="relative bg-gray-800 rounded-lg overflow-hidden"
            >
              <video
                ref={(el) => {
                  if (el) videoRefs.current.set(tileId, el);
                }}
                className="w-full h-full object-cover"
                autoPlay
                playsInline
              />
              <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 px-2 py-1 rounded text-white text-sm">
                {attendees.get(attendeeId)?.name || "Unknown"}
              </div>
            </div>
          ))}
          {videoTiles.size === 0 && (
            <div className="flex items-center justify-center text-gray-500 text-xl">
              No video streams
            </div>
          )}
        </div>

        {/* Screen Share */}
        {isScreenSharing && (
          <div className="absolute inset-0 bg-black z-10">
            <video
              ref={contentShareRef}
              className="w-full h-full object-contain"
              autoPlay
              playsInline
            />
          </div>
        )}

        {/* Chat Panel */}
        {showChat && (
          <div className="w-80 bg-gray-800 flex flex-col">
            <div className="p-4 border-b border-gray-700 flex justify-between items-center">
              <h3 className="text-white font-semibold">Chat</h3>
              <button
                onClick={() => setShowChat(false)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {chatMessages.map((msg, i) => (
                <div key={i} className="bg-gray-700 p-2 rounded">
                  <div className="text-blue-400 text-sm font-semibold">
                    {msg.sender}
                  </div>
                  <div className="text-white text-sm">{msg.message}</div>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-gray-700 flex gap-2">
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && sendChatMessage()}
                placeholder="Type message..."
                className="flex-1 bg-gray-700 text-white px-3 py-2 rounded"
              />
              <button
                onClick={sendChatMessage}
                className="bg-blue-600 text-white px-4 py-2 rounded"
              >
                Send
              </button>
            </div>
          </div>
        )}

        {/* Roster Panel */}
        {showRoster && (
          <div className="w-64 bg-gray-800 p-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-white font-semibold">
                Participants ({attendees.size})
              </h3>
              <button
                onClick={() => setShowRoster(false)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="space-y-2">
              {Array.from(attendees.values()).map((attendee) => (
                <div
                  key={attendee.attendeeId}
                  className="flex items-center gap-2 text-white"
                >
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-sm">
                    {attendee.name[0]?.toUpperCase()}
                  </div>
                  <span className="flex-1">{attendee.name}</span>
                  {attendee.muted && <span>🔇</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Settings Panel */}
        {showSettings && (
          <div className="absolute inset-0 bg-black bg-opacity-75 flex items-center justify-center z-20">
            <div className="bg-gray-800 p-6 rounded-lg w-96">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-white font-semibold text-lg">Settings</h3>
                <button
                  onClick={() => setShowSettings(false)}
                  className="text-gray-400 hover:text-white"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-white text-sm block mb-2">
                    Microphone
                  </label>
                  <select
                    value={selectedAudioInput}
                    onChange={(e) => changeAudioInput(e.target.value)}
                    className="w-full bg-gray-700 text-white px-3 py-2 rounded"
                  >
                    {audioDevices.map((device) => (
                      <option key={device.deviceId} value={device.deviceId}>
                        {device.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-white text-sm block mb-2">
                    Camera
                  </label>
                  <select
                    value={selectedVideoInput}
                    onChange={(e) => changeVideoInput(e.target.value)}
                    className="w-full bg-gray-700 text-white px-3 py-2 rounded"
                  >
                    {videoDevices.map((device) => (
                      <option key={device.deviceId} value={device.deviceId}>
                        {device.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <audio ref={audioElementRef} style={{ display: "none" }} />

      {/* Control Bar */}
      <div className="bg-gray-800 p-4 flex justify-center gap-3">
        <button
          onClick={toggleAudio}
          className={`${
            isAudioMuted ? "bg-red-600" : "bg-gray-700"
          } hover:bg-opacity-80 text-white p-3 rounded-full`}
          title={isAudioMuted ? "Unmute" : "Mute"}
        >
          {isAudioMuted ? "🔇" : "🎤"}
        </button>
        <button
          onClick={toggleVideo}
          className={`${
            isVideoEnabled ? "bg-blue-600" : "bg-gray-700"
          } hover:bg-opacity-80 text-white p-3 rounded-full`}
          title={isVideoEnabled ? "Stop Video" : "Start Video"}
        >
          {isVideoEnabled ? "📹" : "📷"}
        </button>
        <button
          onClick={toggleScreenShare}
          className={`${
            isScreenSharing ? "bg-green-600" : "bg-gray-700"
          } hover:bg-opacity-80 text-white p-3 rounded-full`}
          title="Share Screen"
        >
          🖥️
        </button>
        <button
          onClick={() => setShowChat(!showChat)}
          className="bg-gray-700 hover:bg-opacity-80 text-white p-3 rounded-full"
          title="Chat"
        >
          💬
        </button>
        <button
          onClick={() => setShowRoster(!showRoster)}
          className="bg-gray-700 hover:bg-opacity-80 text-white p-3 rounded-full"
          title="Participants"
        >
          👥
        </button>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="bg-gray-700 hover:bg-opacity-80 text-white p-3 rounded-full"
          title="Settings"
        >
          ⚙️
        </button>
        <button
          onClick={leaveMeeting}
          className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-full ml-4"
        >
          Leave
        </button>
      </div>
    </div>
  );
}
