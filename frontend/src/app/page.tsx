"use client";
import React, { useState, useEffect, useRef } from "react";
import {
  DefaultMeetingSession,
  MeetingSessionConfiguration,
  ConsoleLogger,
  LogLevel,
  DefaultDeviceController,
  VideoTileState,
  AudioVideoObserver,
  ClientMetricReport,
  DataMessage,
  VideoTransformDevice,
  DefaultVideoTransformDevice,
  BackgroundBlurVideoFrameProcessor,
  DefaultActiveSpeakerPolicy,
} from "amazon-chime-sdk-js";
import styled from "styled-components";

interface JoinInfo {
  meeting: any;
  attendee: any;
}

const FormContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 400px;
  margin: 50px auto;
  padding: 20px;
  border: 1px solid #ccc;
  border-radius: 8px;
`;

const Input = styled.input`
  padding: 10px;
  border-radius: 4px;
  border: 1px solid #ccc;
`;

const Button = styled.button`
  padding: 10px 15px;
  border: none;
  background-color: #007bff;
  color: white;
  border-radius: 4px;
  cursor: pointer;
  &:hover {
    background-color: #0056b3;
  }
`;

const ErrorMessage = styled.p`
  color: red;
`;

const MeetingContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100vw;
`;

const VideoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1rem;
  flex-grow: 1;
  padding: 1rem;
`;

const StyledVideoTile = styled.div`
  position: relative;
  background: #2c2c2c;
  border-radius: 8px;
  overflow: hidden;

  video {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  p {
    position: absolute;
    bottom: 10px;
    left: 10px;
    color: white;
    background: rgba(0, 0, 0, 0.5);
    padding: 5px;
    border-radius: 4px;
  }
`;

const ControlsContainer = styled.div`
  display: flex;
  justify-content: center;
  gap: 1rem;
  padding: 1rem;
  background: #f0f0f0;
  flex-wrap: wrap;
`;

const SidePanel = styled.div`
  width: 300px;
  background: #fff;
  border-left: 1px solid #ccc;
  overflow-y: auto;
  padding: 1rem;
`;

const MainContent = styled.div`
  display: flex;
  flex: 1;
  overflow: hidden;
`;

const RosterItem = styled.div`
  padding: 8px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const DeviceSelector = styled.select`
  padding: 8px;
  border-radius: 4px;
  border: 1px solid #ccc;
  margin: 5px 0;
  width: 100%;
`;

const TabContainer = styled.div`
  display: flex;
  border-bottom: 1px solid #ccc;
  margin-bottom: 1rem;
`;

const Tab = styled.button<{ active: boolean }>`
  padding: 10px 20px;
  border: none;
  background: ${(props) => (props.active ? "#007bff" : "transparent")};
  color: ${(props) => (props.active ? "white" : "#333")};
  cursor: pointer;
  border-bottom: 2px solid
    ${(props) => (props.active ? "#007bff" : "transparent")};
`;

const ChatContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`;

const ChatMessages = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 10px;
  background: #f9f9f9;
`;

const ChatMessage = styled.div`
  margin-bottom: 10px;
  padding: 8px;
  background: white;
  border-radius: 4px;
`;

const ChatInput = styled.input`
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
`;

const MetricsDisplay = styled.div`
  font-size: 12px;
  color: #666;
  padding: 5px;
`;

const RecordingIndicator = styled.div`
  position: absolute;
  top: 10px;
  right: 10px;
  background: red;
  color: white;
  padding: 5px 10px;
  border-radius: 4px;
  font-size: 12px;
`;

const API_BASE_URL = "http://localhost:5013"; // IMPORTANT: Use your actual backend URL

interface VideoTileProps {
  tileState: VideoTileState;
  meetingSession: DefaultMeetingSession | null;
}

const VideoTile: React.FC<VideoTileProps> = ({ tileState, meetingSession }) => {
  const videoEl = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!meetingSession || !videoEl.current) return;
    meetingSession.audioVideo.bindVideoElement(
      tileState.tileId!,
      videoEl.current
    );
    return () => {
      meetingSession.audioVideo.unbindVideoElement(tileState.tileId!);
    };
  }, [meetingSession, tileState.tileId]);

  return (
    <StyledVideoTile>
      <video ref={videoEl} />
      <p>{tileState.boundExternalUserId}</p>
    </StyledVideoTile>
  );
};

interface Attendee {
  attendeeId: string;
  externalUserId: string;
  muted: boolean;
  signalStrength: number;
  speaking: boolean;
}

interface ChatMsg {
  sender: string;
  message: string;
  timestamp: number;
}

interface InMeetingViewProps {
  meetingSession: DefaultMeetingSession;
  onLeave: () => void;
}

const InMeetingView: React.FC<InMeetingViewProps> = ({
  meetingSession,
  onLeave,
}) => {
  const [tiles, setTiles] = useState<VideoTileState[]>([]);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState<boolean>(false);
  const [isScreenSharing, setIsScreenSharing] = useState<boolean>(false);
  const [roster, setRoster] = useState<Map<string, Attendee>>(new Map());
  const [audioInputDevices, setAudioInputDevices] = useState<MediaDeviceInfo[]>(
    []
  );
  const [audioOutputDevices, setAudioOutputDevices] = useState<
    MediaDeviceInfo[]
  >([]);
  const [videoInputDevices, setVideoInputDevices] = useState<MediaDeviceInfo[]>(
    []
  );
  const [selectedAudioInput, setSelectedAudioInput] = useState<string>("");
  const [selectedAudioOutput, setSelectedAudioOutput] = useState<string>("");
  const [selectedVideoInput, setSelectedVideoInput] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"roster" | "chat" | "devices">(
    "roster"
  );
  const [chatMessages, setChatMessages] = useState<ChatMsg[]>([]);
  const [chatInput, setChatInput] = useState<string>("");
  const [networkQuality, setNetworkQuality] = useState<string>("Good");
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [activeSpeakerId, setActiveSpeakerId] = useState<string | null>(null);
  const [backgroundBlurEnabled, setBackgroundBlurEnabled] =
    useState<boolean>(false);
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const videoTransformDeviceRef = useRef<VideoTransformDevice | null>(null);

  useEffect(() => {
    const observer: AudioVideoObserver = {
      videoTileDidUpdate: (tileState: VideoTileState) => {
        setTiles((prev) => {
          const existing = prev.find((t) => t.tileId === tileState.tileId);
          if (existing) {
            return prev.map((t) =>
              t.tileId === tileState.tileId ? tileState : t
            );
          }
          return [...prev, tileState];
        });
      },
      videoTileWasRemoved: (tileId: number) => {
        setTiles((prev) => prev.filter((t) => t.tileId !== tileId));
      },
      audioVideoDidStart: () => {
        console.log("Meeting started");
      },
      audioVideoDidStop: () => {
        console.log("Meeting stopped");
      },
      metricsDidReceive: (clientMetricReport: ClientMetricReport) => {
        const metrics = clientMetricReport.getObservableMetrics();
        if (
          metrics.availableIncomingBitrate &&
          metrics.availableIncomingBitrate < 500
        ) {
          setNetworkQuality("Poor");
        } else if (
          metrics.availableIncomingBitrate &&
          metrics.availableIncomingBitrate < 1000
        ) {
          setNetworkQuality("Fair");
        } else {
          setNetworkQuality("Good");
        }
      },
    };

    meetingSession.audioVideo.addObserver(observer);

    // Roster updates
    meetingSession.audioVideo.realtimeSubscribeToAttendeeIdPresence(
      (attendeeId: string, present: boolean) => {
        setRoster((prev) => {
          const newRoster = new Map(prev);
          if (present) {
            newRoster.set(attendeeId, {
              attendeeId,
              externalUserId: attendeeId,
              muted: false,
              signalStrength: 1,
              speaking: false,
            });
          } else {
            newRoster.delete(attendeeId);
          }
          return newRoster;
        });
      }
    );

    // Mute status
    meetingSession.audioVideo.realtimeSubscribeToVolumeIndicator(
      (
        attendeeId: string,
        volume: number | null,
        muted: boolean | null,
        signalStrength: number | null
      ) => {
        setRoster((prev) => {
          const newRoster = new Map(prev);
          const attendee = newRoster.get(attendeeId);
          if (attendee) {
            attendee.muted = muted ?? false;
            attendee.signalStrength = signalStrength ?? 1;
            attendee.speaking = (volume ?? 0) > 0.2;
            newRoster.set(attendeeId, attendee);
          }
          return newRoster;
        });

        // Track local audio level
        if (
          attendeeId === meetingSession.configuration.credentials?.attendeeId
        ) {
          setAudioLevel(volume ?? 0);
        }
      }
    );

    // Active speaker detection
    meetingSession.audioVideo.subscribeToActiveSpeakerDetector(
      new DefaultActiveSpeakerPolicy(),
      (activeSpeakers: string[]) => {
        setActiveSpeakerId(activeSpeakers[0] || null);
      }
    );

    // Data messages (chat)
    meetingSession.audioVideo.realtimeSubscribeToReceiveDataMessage(
      "chat",
      (dataMessage: DataMessage) => {
        const msg = JSON.parse(dataMessage.text());
        setChatMessages((prev) => [...prev, msg]);
      }
    );

    return () => {
      meetingSession.audioVideo.removeObserver(observer);
    };
  }, [meetingSession]);

  // Load devices
  useEffect(() => {
    const loadDevices = async () => {
      const audioInputs =
        await meetingSession.audioVideo.listAudioInputDevices();
      const audioOutputs =
        await meetingSession.audioVideo.listAudioOutputDevices();
      const videoInputs =
        await meetingSession.audioVideo.listVideoInputDevices();

      setAudioInputDevices(audioInputs);
      setAudioOutputDevices(audioOutputs);
      setVideoInputDevices(videoInputs);

      if (audioInputs.length > 0)
        setSelectedAudioInput(audioInputs[0].deviceId);
      if (audioOutputs.length > 0)
        setSelectedAudioOutput(audioOutputs[0].deviceId);
      if (videoInputs.length > 0)
        setSelectedVideoInput(videoInputs[0].deviceId);
    };

    loadDevices();

    meetingSession.audioVideo.addDeviceChangeObserver({
      audioInputsChanged: (devices: MediaDeviceInfo[]) =>
        setAudioInputDevices(devices),
      audioOutputsChanged: (devices: MediaDeviceInfo[]) =>
        setAudioOutputDevices(devices),
      videoInputsChanged: (devices: MediaDeviceInfo[]) =>
        setVideoInputDevices(devices),
    });
  }, [meetingSession]);

  const handleMute = (): void => {
    if (isMuted) {
      meetingSession.audioVideo.realtimeUnmuteLocalAudio();
    } else {
      meetingSession.audioVideo.realtimeMuteLocalAudio();
    }
    setIsMuted(!isMuted);
  };

  const handleVideo = async (): Promise<void> => {
    if (isVideoEnabled) {
      meetingSession.audioVideo.stopVideoInput();
      meetingSession.audioVideo.stopLocalVideoTile();
      setIsVideoEnabled(false);
    } else {
      const devices = await meetingSession.audioVideo.listVideoInputDevices();
      if (devices && devices.length > 0) {
        await meetingSession.audioVideo.startVideoInput(devices[0].deviceId);
        meetingSession.audioVideo.startLocalVideoTile();
        setIsVideoEnabled(true);
      }
    }
  };

  const handleScreenShare = async (): Promise<void> => {
    if (isScreenSharing) {
      meetingSession.audioVideo.stopContentShare();
      setIsScreenSharing(false);
    } else {
      try {
        await meetingSession.audioVideo.startContentShareFromScreenCapture();
        setIsScreenSharing(true);
      } catch (error) {
        console.error("Screen share failed:", error);
      }
    }
  };

  const handleAudioInputChange = async (deviceId: string): Promise<void> => {
    setSelectedAudioInput(deviceId);
    await meetingSession.audioVideo.startAudioInput(deviceId);
  };

  const handleAudioOutputChange = async (deviceId: string): Promise<void> => {
    setSelectedAudioOutput(deviceId);
    await meetingSession.audioVideo.chooseAudioOutput(deviceId);
  };

  const handleVideoInputChange = async (deviceId: string): Promise<void> => {
    setSelectedVideoInput(deviceId);
    if (isVideoEnabled) {
      await meetingSession.audioVideo.startVideoInput(deviceId);
    }
  };

  const sendChatMessage = (): void => {
    if (chatInput.trim()) {
      const msg: ChatMsg = {
        sender:
          meetingSession.configuration.credentials?.attendeeId || "Unknown",
        message: chatInput,
        timestamp: Date.now(),
      };
      meetingSession.audioVideo.realtimeSendDataMessage(
        "chat",
        JSON.stringify(msg),
        1000
      );
      setChatMessages((prev) => [...prev, msg]);
      setChatInput("");
    }
  };

  const toggleBackgroundBlur = async (): Promise<void> => {
    if (backgroundBlurEnabled) {
      if (videoTransformDeviceRef.current) {
        await meetingSession.audioVideo.stopVideoInput();
        const devices = await meetingSession.audioVideo.listVideoInputDevices();
        if (devices.length > 0) {
          await meetingSession.audioVideo.startVideoInput(devices[0].deviceId);
        }
        videoTransformDeviceRef.current = null;
      }
      setBackgroundBlurEnabled(false);
    } else {
      try {
        const devices = await meetingSession.audioVideo.listVideoInputDevices();
        if (devices.length > 0) {
          const processor = await BackgroundBlurVideoFrameProcessor.create();
          const transformDevice = new DefaultVideoTransformDevice(
            meetingSession.audioVideo.getLogger(),
            devices[0].deviceId,
            [processor]
          );
          await meetingSession.audioVideo.startVideoInput(transformDevice);
          videoTransformDeviceRef.current = transformDevice;
          setBackgroundBlurEnabled(true);
        }
      } catch (error) {
        console.error("Background blur failed:", error);
      }
    }
  };

  const toggleRecording = (): void => {
    setIsRecording(!isRecording);
    // Note: Actual recording requires backend integration with Amazon Chime SDK Media Pipelines
  };

  return (
    <MeetingContainer>
      {isRecording && <RecordingIndicator>● Recording</RecordingIndicator>}
      <MainContent>
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <VideoGrid>
            {tiles.map((tileState) => (
              <VideoTile
                key={tileState.tileId}
                tileState={tileState}
                meetingSession={meetingSession}
              />
            ))}
          </VideoGrid>
          <ControlsContainer>
            <Button onClick={handleMute}>
              {isMuted ? "🔇 Unmute" : "🔊 Mute"}
            </Button>
            <Button onClick={handleVideo}>
              {isVideoEnabled ? "📹 Stop Video" : "📷 Start Video"}
            </Button>
            <Button onClick={handleScreenShare}>
              {isScreenSharing ? "⬜ Stop Share" : "🖥️ Share Screen"}
            </Button>
            <Button onClick={toggleBackgroundBlur}>
              {backgroundBlurEnabled ? "🚫 Disable Blur" : "✨ Background Blur"}
            </Button>
            <Button onClick={toggleRecording}>
              {isRecording ? "⏹️ Stop Recording" : "⏺️ Record"}
            </Button>
            <Button onClick={() => setShowSettings(!showSettings)}>
              ⚙️ Settings
            </Button>
            <Button onClick={onLeave} style={{ backgroundColor: "#dc3545" }}>
              📞 Leave
            </Button>
          </ControlsContainer>
          <MetricsDisplay>
            Network: {networkQuality} | Audio Level:{" "}
            {Math.round(audioLevel * 100)}% | Attendees: {roster.size}
          </MetricsDisplay>
        </div>
        <SidePanel>
          <TabContainer>
            <Tab
              active={activeTab === "roster"}
              onClick={() => setActiveTab("roster")}
            >
              Roster
            </Tab>
            <Tab
              active={activeTab === "chat"}
              onClick={() => setActiveTab("chat")}
            >
              Chat
            </Tab>
            <Tab
              active={activeTab === "devices"}
              onClick={() => setActiveTab("devices")}
            >
              Devices
            </Tab>
          </TabContainer>

          {activeTab === "roster" && (
            <div>
              <h3>Participants ({roster.size})</h3>
              {Array.from(roster.values()).map((attendee) => (
                <RosterItem key={attendee.attendeeId}>
                  <span>
                    {attendee.speaking && "🔊 "}
                    {attendee.externalUserId}
                    {activeSpeakerId === attendee.attendeeId && " (Speaking)"}
                  </span>
                  <span>
                    {attendee.muted ? "🔇" : "🔊"}{" "}
                    {"📶".repeat(Math.ceil(attendee.signalStrength * 3))}
                  </span>
                </RosterItem>
              ))}
            </div>
          )}

          {activeTab === "chat" && (
            <ChatContainer>
              <h3>Chat</h3>
              <ChatMessages>
                {chatMessages.map((msg, idx) => (
                  <ChatMessage key={idx}>
                    <strong>{msg.sender}:</strong> {msg.message}
                    <div style={{ fontSize: "10px", color: "#999" }}>
                      {new Date(msg.timestamp).toLocaleTimeString()}
                    </div>
                  </ChatMessage>
                ))}
              </ChatMessages>
              <div style={{ display: "flex", gap: "5px", marginTop: "10px" }}>
                <ChatInput
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && sendChatMessage()}
                  placeholder="Type a message..."
                />
                <Button onClick={sendChatMessage}>Send</Button>
              </div>
            </ChatContainer>
          )}

          {activeTab === "devices" && (
            <div>
              <h3>Audio Input</h3>
              <DeviceSelector
                value={selectedAudioInput}
                onChange={(e) => handleAudioInputChange(e.target.value)}
              >
                {audioInputDevices.map((device) => (
                  <option key={device.deviceId} value={device.deviceId}>
                    {device.label ||
                      `Microphone ${device.deviceId.slice(0, 5)}`}
                  </option>
                ))}
              </DeviceSelector>

              <h3>Audio Output</h3>
              <DeviceSelector
                value={selectedAudioOutput}
                onChange={(e) => handleAudioOutputChange(e.target.value)}
              >
                {audioOutputDevices.map((device) => (
                  <option key={device.deviceId} value={device.deviceId}>
                    {device.label || `Speaker ${device.deviceId.slice(0, 5)}`}
                  </option>
                ))}
              </DeviceSelector>

              <h3>Video Input</h3>
              <DeviceSelector
                value={selectedVideoInput}
                onChange={(e) => handleVideoInputChange(e.target.value)}
              >
                {videoInputDevices.map((device) => (
                  <option key={device.deviceId} value={device.deviceId}>
                    {device.label || `Camera ${device.deviceId.slice(0, 5)}`}
                  </option>
                ))}
              </DeviceSelector>
            </div>
          )}
        </SidePanel>
      </MainContent>
    </MeetingContainer>
  );
};

export const Meeting: React.FC = () => {
  const [meetingSession, setMeetingSession] =
    useState<DefaultMeetingSession | null>(null);
  const [joinInfo, setJoinInfo] = useState<JoinInfo | null>(null);
  const [meetingName, setMeetingName] = useState<string>("");
  const [attendeeName, setAttendeeName] = useState<string>("");
  const [error, setError] = useState<string>("");

  const handleJoin = async (
    e: React.FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/api/meetings/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ meetingName, attendeeName }),
      });

      if (!response.ok) {
        throw new Error(
          `Failed to join meeting: ${response.status} ${response.statusText}`
        );
      }

      const data = (await response.json()) as JoinInfo;
      setJoinInfo(data);
    } catch (err: any) {
      setError(err.message);
      console.error(err);
    }
  };

  const handleLeave = async (): Promise<void> => {
    if (joinInfo && meetingSession) {
      await fetch(
        `${API_BASE_URL}/api/meetings/${joinInfo.meeting.ExternalMeetingId}`,
        {
          method: "DELETE",
        }
      );
      meetingSession.audioVideo.stop();
    }
    setJoinInfo(null);
    setMeetingSession(null);
  };

  useEffect(() => {
    if (joinInfo && !meetingSession) {
      const logger = new ConsoleLogger("SDK", LogLevel.INFO);
      const deviceController = new DefaultDeviceController(logger);
      const configuration = new MeetingSessionConfiguration(
        joinInfo.meeting,
        joinInfo.attendee
      );
      const session = new DefaultMeetingSession(
        configuration,
        logger,
        deviceController
      );

      setMeetingSession(session);
      session.audioVideo.start();
    }
  }, [joinInfo, meetingSession]);

  if (!joinInfo || !meetingSession) {
    return (
      <FormContainer>
        <h2>Join Meeting</h2>
        <form onSubmit={handleJoin}>
          <Input
            type="text"
            placeholder="Meeting Name"
            value={meetingName}
            onChange={(e) => setMeetingName(e.target.value)}
            required
          />
          <Input
            type="text"
            placeholder="Your Name"
            value={attendeeName}
            onChange={(e) => setAttendeeName(e.target.value)}
            required
          />
          <Button type="submit">Join</Button>
          {error && <ErrorMessage>{error}</ErrorMessage>}
        </form>
      </FormContainer>
    );
  }

  return (
    <InMeetingView meetingSession={meetingSession} onLeave={handleLeave} />
  );
};

export default Meeting;
