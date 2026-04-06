"use client";
import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { getSocket } from "@/lib/socket";
import { useMediaStream } from "@/hooks/useMediaStream";
import { useWebRTC } from "@/hooks/useWebRTC";
import VideoGrid from "@/components/VideoGrid";
import CallControls from "@/components/CallControls";
import type { User } from "@/types";

export default function CallPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const roomId = params.roomId as string;
  const remoteId = searchParams.get("remoteId") ?? "";
  const remoteName = searchParams.get("remoteName") ?? "Remote";
  const localName = searchParams.get("localName") ?? "You";
  const localId = searchParams.get("localId") ?? "";
  const isInitiator = searchParams.get("initiator") === "true";

  const socket = getSocket();

  const {
    stream: localStream,
    audioEnabled,
    videoEnabled,
    error: mediaError,
    startStream,
    stopStream,
    toggleAudio,
    toggleVideo,
    startScreenShare,
  } = useMediaStream({ video: true, audio: true });

  const [ready, setReady] = useState(false);

  // Start local media first, then signal WebRTC
  useEffect(() => {
    startStream().then((s) => {
      if (s) setReady(true);
    });
    return () => stopStream();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { remoteStream, connectionState, closeConnection } = useWebRTC({
    socket,
    localStream: ready ? localStream : null,
    roomId,
    currentUserId: localId,
    remoteUserId: remoteId,
    isInitiator,
  });

  // Handle remote hang-up
  useEffect(() => {
    const onHangUp = ({ from }: { from: string; roomId: string }) => {
      if (from === remoteId) handleHangUp(false);
    };
    const onPeerDisconnected = ({ socketId }: { socketId: string }) => {
      if (socketId === remoteId) handleHangUp(false);
    };

    socket.on("hang-up", onHangUp);
    socket.on("peer-disconnected", onPeerDisconnected);
    return () => {
      socket.off("hang-up", onHangUp);
      socket.off("peer-disconnected", onPeerDisconnected);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remoteId]);

  const handleHangUp = useCallback(
    (sendSignal = true) => {
      if (sendSignal) {
        socket.emit("hang-up", { to: remoteId, roomId });
      }
      closeConnection();
      stopStream();
      router.push("/");
    },
    [socket, remoteId, roomId, closeConnection, stopStream, router]
  );

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-between p-4 gap-4">
      {/* Header */}
      <div className="w-full max-w-3xl flex items-center justify-between">
        <h1 className="text-white font-semibold text-lg">
          Call with <span className="text-indigo-400">{remoteName}</span>
        </h1>
        <span className="text-gray-400 text-xs">Room: {roomId.slice(0, 8)}…</span>
      </div>

      {/* Media error */}
      {mediaError && (
        <div className="bg-red-900/50 border border-red-500 text-red-300 rounded-xl px-4 py-2 text-sm">
          Camera/mic error: {mediaError}
        </div>
      )}

      {/* Video area */}
      <div className="w-full max-w-3xl flex-1">
        <VideoGrid
          localStream={localStream}
          remoteStream={remoteStream}
          localUserName={localName}
          remoteUserName={remoteName}
        />
      </div>

      {/* Controls */}
      <div className="w-full max-w-3xl flex justify-center pb-4">
        <CallControls
          audioEnabled={audioEnabled}
          videoEnabled={videoEnabled}
          onToggleAudio={toggleAudio}
          onToggleVideo={toggleVideo}
          onHangUp={() => handleHangUp(true)}
          onScreenShare={startScreenShare}
          connectionState={connectionState}
        />
      </div>
    </div>
  );
}
