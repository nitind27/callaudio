"use client";

interface Props {
  audioEnabled: boolean;
  videoEnabled: boolean;
  onToggleAudio: () => void;
  onToggleVideo: () => void;
  onHangUp: () => void;
  onScreenShare: () => void;
  connectionState: RTCPeerConnectionState;
}

export default function CallControls({
  audioEnabled,
  videoEnabled,
  onToggleAudio,
  onToggleVideo,
  onHangUp,
  onScreenShare,
  connectionState,
}: Props) {
  const stateColor =
    connectionState === "connected"
      ? "text-green-400"
      : connectionState === "connecting" || connectionState === "new"
      ? "text-yellow-400"
      : "text-red-400";

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Connection status badge */}
      <span className={`text-xs font-medium uppercase tracking-wide ${stateColor}`}>
        ● {connectionState}
      </span>

      <div className="flex items-center gap-3">
        {/* Mute / Unmute */}
        <button
          onClick={onToggleAudio}
          title={audioEnabled ? "Mute" : "Unmute"}
          className={`w-12 h-12 rounded-full flex items-center justify-center text-xl transition ${
            audioEnabled ? "bg-gray-700 hover:bg-gray-600" : "bg-red-500 hover:bg-red-600"
          }`}
        >
          {audioEnabled ? "🎙️" : "🔇"}
        </button>

        {/* Toggle Video */}
        <button
          onClick={onToggleVideo}
          title={videoEnabled ? "Turn off camera" : "Turn on camera"}
          className={`w-12 h-12 rounded-full flex items-center justify-center text-xl transition ${
            videoEnabled ? "bg-gray-700 hover:bg-gray-600" : "bg-red-500 hover:bg-red-600"
          }`}
        >
          {videoEnabled ? "📹" : "🚫"}
        </button>

        {/* Screen Share */}
        <button
          onClick={onScreenShare}
          title="Share screen"
          className="w-12 h-12 rounded-full bg-gray-700 hover:bg-gray-600 flex items-center justify-center text-xl transition"
        >
          🖥️
        </button>

        {/* Hang Up */}
        <button
          onClick={onHangUp}
          title="End call"
          className="w-14 h-14 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center text-2xl transition shadow-lg"
        >
          📵
        </button>
      </div>
    </div>
  );
}
