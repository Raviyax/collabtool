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
import { getToken } from "@/lib/auth";
import { jwtDecode } from "jwt-decode";

interface Attendee {
  attendeeId: string;
  name: string;
  muted: boolean;
  videoEnabled: boolean;
}

interface ChatMessage {
  senderId: string;
  senderName: string;
  message: string;
  timestamp: number;
}

export default function MeetingPage() {
  const { projectId } = useParams();
  const router = useRouter();
  const [meetingSession, setMeetingSession] =
    useState<DefaultMeetingSession | null>(null);
  const [currentUserName, setCurrentUserName] = useState("You");
  const [currentUserId, setCurrentUserId] = useState("me");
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
  const [audioOutputDevices, setAudioOutputDevices] = useState<
    MediaDeviceInfo[]
  >([]);
  const [selectedAudioInput, setSelectedAudioInput] = useState("");
  const [selectedVideoInput, setSelectedVideoInput] = useState("");
  const [selectedAudioOutput, setSelectedAudioOutput] = useState("");

  const audioElementRef = useRef<HTMLAudioElement>(null);
  const videoRefs = useRef<Map<number, HTMLVideoElement>>(new Map());
  const contentShareRef = useRef<HTMLVideoElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const setupObservers = useCallback((session: DefaultMeetingSession) => {
    session.audioVideo.addObserver({
      videoTileDidUpdate: (tileState: VideoTileState) => {
        console.log("Video tile updated:", tileState);
        const videoElement = tileState.isContent
          ? contentShareRef.current
          : videoRefs.current.get(tileState.tileId!);

        if (videoElement && tileState.tileId) {
          session.audioVideo.bindVideoElement(tileState.tileId, videoElement);
        }

        if (tileState.tileId && tileState.boundAttendeeId) {
          setVideoTiles((prev) => {
            const newMap = new Map(prev);
            newMap.set(tileState.tileId!, tileState.boundAttendeeId!);
            return newMap;
          });
        }
      },
      videoTileWasRemoved: (tileId: number) => {
        console.log("Video tile removed:", tileId);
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
        const data = JSON.parse(dataMessage.text()) as ChatMessage;
        setChatMessages((prev) => [...prev, data]);
      }
    );
  }, []);

  useEffect(() => {
    const initializeMeeting = async () => {
      try {
        const token = getToken();
        if (token) {
          const decoded = jwtDecode<{ name: string; nameid: string }>(token);
          setCurrentUserName(decoded.name || "You");
          setCurrentUserId(decoded.nameid || "me");
        }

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
        const audioOutputs = await session.audioVideo.listAudioOutputDevices();

        setAudioDevices(audioInputs);
        setVideoDevices(videoInputs);
        setAudioOutputDevices(audioOutputs);

        if (audioInputs.length > 0) {
          await session.audioVideo.startAudioInput(audioInputs[0].deviceId);
          setSelectedAudioInput(audioInputs[0].deviceId);
        }

        if (audioOutputs.length > 0) {
          await session.audioVideo.chooseAudioOutput(audioOutputs[0].deviceId);
          setSelectedAudioOutput(audioOutputs[0].deviceId);
        }

        const audioElement = audioElementRef.current;
        if (audioElement) {
          session.audioVideo.bindAudioElement(audioElement);
        }

        setupObservers(session);
        await session.audioVideo.start();

        // Ensure audio is properly started
        if (audioInputs.length > 0) {
          session.audioVideo.realtimeUnmuteLocalAudio();
        }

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
        try {
          meetingSession.audioVideo.stopVideoInput();
          meetingSession.audioVideo.stopContentShare();
        } catch (error) {
          console.error(error);
        }
        meetingSession.audioVideo.stop();
      }
    };
  }, [projectId, router, setupObservers]);

  const toggleAudio = () => {
    if (!meetingSession) return;
    if (isAudioMuted) {
      meetingSession.audioVideo.realtimeUnmuteLocalAudio();
      setIsAudioMuted(false);
      toast.success("Microphone on");
    } else {
      meetingSession.audioVideo.realtimeMuteLocalAudio();
      setIsAudioMuted(true);
      toast.success("Microphone off");
    }
  };

  const toggleVideo = async () => {
    if (!meetingSession) return;
    try {
      if (isVideoEnabled) {
        meetingSession.audioVideo.stopLocalVideoTile();
        await meetingSession.audioVideo.stopVideoInput();
        setIsVideoEnabled(false);
        toast.success("Camera off");
      } else {
        const device = selectedVideoInput || videoDevices[0]?.deviceId;
        if (device) {
          await meetingSession.audioVideo.startVideoInput(device);
          meetingSession.audioVideo.startLocalVideoTile();
          setIsVideoEnabled(true);
          toast.success("Camera on");
        }
      }
    } catch (error) {
      console.error("Video toggle error:", error);
      toast.error("Failed to toggle video");
    }
  };

  const toggleScreenShare = async () => {
    if (!meetingSession) return;
    try {
      if (isScreenSharing) {
        await meetingSession.audioVideo.stopContentShare();
        setIsScreenSharing(false);
        toast.success("Screen sharing stopped");
      } else {
        const observer = {
          contentShareDidStart: () => {
            console.log("Content share started");
            setIsScreenSharing(true);
            toast.success("Screen sharing started");
          },
          contentShareDidStop: () => {
            console.log("Content share stopped");
            setIsScreenSharing(false);
          },
        };
        meetingSession.audioVideo.addContentShareObserver(observer);
        await meetingSession.audioVideo.startContentShareFromScreenCapture();
      }
    } catch (error) {
      console.error("Screen share error:", error);
      toast.error("Failed to share screen");
      setIsScreenSharing(false);
    }
  };

  const sendChatMessage = () => {
    if (!meetingSession || !chatInput.trim()) return;
    const message: ChatMessage = {
      senderId: currentUserId,
      senderName: currentUserName,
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
    toast.success("Microphone changed");
  };

  const changeVideoInput = async (deviceId: string) => {
    if (!meetingSession) return;
    setSelectedVideoInput(deviceId);
    if (isVideoEnabled) {
      await meetingSession.audioVideo.startVideoInput(deviceId);
      toast.success("Camera changed");
    }
  };

  const changeAudioOutput = async (deviceId: string) => {
    if (!meetingSession) return;
    await meetingSession.audioVideo.chooseAudioOutput(deviceId);
    setSelectedAudioOutput(deviceId);
    toast.success("Speaker changed");
  };

  const leaveMeeting = async () => {
    if (meetingSession) {
      try {
        meetingSession.audioVideo.stopLocalVideoTile();
        await meetingSession.audioVideo.stopVideoInput();
        await meetingSession.audioVideo.stopContentShare();
        meetingSession.audioVideo.stop();
      } catch (error) {
        console.error("Error leaving meeting:", error);
      }
    }
    sessionStorage.removeItem("chimeMeetingInfo");
    router.push(`/user/projects/${projectId}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-700 text-lg">Connecting to meeting...</div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      <div className="flex-1 flex overflow-hidden relative">
        <div className={`flex-1 p-4 ${showChat || showRoster ? "pr-2" : ""}`}>
          <div
            className="h-full grid gap-2"
            style={{
              gridTemplateColumns:
                videoTiles.size > 1
                  ? "repeat(auto-fit, minmax(300px, 1fr))"
                  : "1fr",
            }}
          >
            {Array.from(videoTiles.entries()).map(([tileId, attendeeId]) => {
              const isContentShare = Array.from(videoTiles.entries()).find(
                ([id]) => id === tileId
              )?.[0];
              return (
                <div
                  key={tileId}
                  className="relative bg-gray-900 rounded border border-gray-200 overflow-hidden"
                >
                  <video
                    ref={(el) => {
                      if (el && !videoRefs.current.has(tileId)) {
                        videoRefs.current.set(tileId, el);
                        if (meetingSession) {
                          meetingSession.audioVideo.bindVideoElement(
                            tileId,
                            el
                          );
                        }
                      }
                    }}
                    className="w-full h-full object-cover"
                    autoPlay
                    playsInline
                    muted={false}
                  />
                  <div className="absolute bottom-3 left-3 bg-gray-900 bg-opacity-80 px-3 py-1 rounded text-white text-sm font-medium">
                    {attendees.get(attendeeId)?.name || "Unknown"}
                    {attendees.get(attendeeId)?.muted && (
                      <span className="ml-2">🔇</span>
                    )}
                  </div>
                </div>
              );
            })}
            {videoTiles.size === 0 && (
              <div className="flex flex-col items-center justify-center text-gray-500">
                <div className="text-6xl mb-4">📹</div>
                <p className="text-lg">No video streams</p>
                <p className="text-sm mt-2">Turn on your camera to start</p>
              </div>
            )}
          </div>
        </div>

        {isScreenSharing && (
          <div className="absolute inset-0 bg-gray-900 z-10 p-4">
            <video
              ref={(el) => {
                if (el) {
                  contentShareRef.current = el;
                }
              }}
              className="w-full h-full object-contain"
              autoPlay
              playsInline
            />
            <button
              onClick={toggleScreenShare}
              className="absolute top-4 right-4 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm font-medium shadow-lg"
            >
              Stop Sharing
            </button>
          </div>
        )}

        {showChat && (
          <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="font-semibold text-gray-900">Chat</h3>
              <button
                onClick={() => setShowChat(false)}
                className="text-gray-500 hover:text-gray-700 text-xl"
              >
                ×
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {chatMessages.map((msg, i) => {
                const isOwnMessage = msg.senderId === currentUserId;
                return (
                  <div key={i} className="flex flex-col">
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="text-xs font-semibold text-gray-700">
                        {msg.senderName}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(msg.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <div
                      className={`inline-block px-3 py-2 rounded text-sm max-w-[80%] ${
                        isOwnMessage
                          ? "bg-blue-50 text-gray-900 border border-blue-200"
                          : "bg-gray-100 text-gray-900"
                      }`}
                    >
                      {msg.message}
                    </div>
                  </div>
                );
              })}
              <div ref={chatEndRef} />
            </div>
            <div className="p-4 border-t border-gray-200">
              <div className="flex gap-2">
                <input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && sendChatMessage()}
                  placeholder="Type a message..."
                  className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                />
                <button
                  onClick={sendChatMessage}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium"
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        )}

        {showRoster && (
          <div className="w-64 bg-white border-l border-gray-200 flex flex-col">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="font-semibold text-gray-900">
                Participants ({attendees.size})
              </h3>
              <button
                onClick={() => setShowRoster(false)}
                className="text-gray-500 hover:text-gray-700 text-xl"
              >
                ×
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {Array.from(attendees.values()).map((attendee) => (
                <div
                  key={attendee.attendeeId}
                  className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded"
                >
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
                    {attendee.name[0]?.toUpperCase()}
                  </div>
                  <span className="flex-1 text-sm text-gray-900">
                    {attendee.name}
                  </span>
                  {attendee.muted && <span className="text-gray-400">🔇</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {showSettings && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-20">
            <div className="bg-white rounded-lg w-96 max-h-[80vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">
                  Settings
                </h3>
                <button
                  onClick={() => setShowSettings(false)}
                  className="text-gray-500 hover:text-gray-700 text-xl"
                >
                  ×
                </button>
              </div>
              <div className="p-6 space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Microphone
                  </label>
                  <select
                    value={selectedAudioInput}
                    onChange={(e) => changeAudioInput(e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                  >
                    {audioDevices.map((device) => (
                      <option key={device.deviceId} value={device.deviceId}>
                        {device.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Camera
                  </label>
                  <select
                    value={selectedVideoInput}
                    onChange={(e) => changeVideoInput(e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                  >
                    {videoDevices.map((device) => (
                      <option key={device.deviceId} value={device.deviceId}>
                        {device.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Speaker
                  </label>
                  <select
                    value={selectedAudioOutput}
                    onChange={(e) => changeAudioOutput(e.target.value)}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                  >
                    {audioOutputDevices.map((device) => (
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

      <audio ref={audioElementRef} autoPlay style={{ display: "none" }} />

      <div className="bg-white border-t border-gray-200 p-4 shadow-lg">
        <div className="max-w-4xl mx-auto flex items-center justify-center gap-2">
          <button
            onClick={toggleAudio}
            className={`${
              isAudioMuted
                ? "bg-red-600 hover:bg-red-700"
                : "bg-gray-100 hover:bg-gray-200 text-gray-700"
            } ${
              isAudioMuted ? "text-white" : ""
            } w-12 h-12 rounded flex items-center justify-center text-xl transition border border-gray-300`}
            title={isAudioMuted ? "Unmute" : "Mute"}
          >
            {isAudioMuted ? "🔇" : "🎤"}
          </button>
          <button
            onClick={toggleVideo}
            className={`${
              isVideoEnabled
                ? "bg-blue-600 hover:bg-blue-700 text-white"
                : "bg-gray-100 hover:bg-gray-200 text-gray-700"
            } w-12 h-12 rounded flex items-center justify-center text-xl transition border border-gray-300`}
            title={isVideoEnabled ? "Stop Video" : "Start Video"}
          >
            {isVideoEnabled ? "📹" : "📷"}
          </button>
          <button
            onClick={toggleScreenShare}
            className={`${
              isScreenSharing
                ? "bg-green-600 hover:bg-green-700 text-white"
                : "bg-gray-100 hover:bg-gray-200 text-gray-700"
            } w-12 h-12 rounded flex items-center justify-center text-xl transition border border-gray-300`}
            title="Share Screen"
          >
            🖥️
          </button>
          <button
            onClick={() => setShowChat(!showChat)}
            className={`${
              showChat ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700"
            } hover:bg-opacity-90 w-12 h-12 rounded flex items-center justify-center text-xl transition border border-gray-300`}
            title="Chat"
          >
            💬
          </button>
          <button
            onClick={() => setShowRoster(!showRoster)}
            className={`${
              showRoster
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700"
            } hover:bg-opacity-90 w-12 h-12 rounded flex items-center justify-center text-xl transition border border-gray-300`}
            title="Participants"
          >
            👥
          </button>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 w-12 h-12 rounded flex items-center justify-center text-xl transition border border-gray-300"
            title="Settings"
          >
            ⚙️
          </button>
          <div className="w-px h-8 bg-gray-300 mx-2"></div>
          <button
            onClick={leaveMeeting}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded font-medium text-sm transition"
          >
            Leave
          </button>
        </div>
      </div>
    </div>
  );
}
