"use client";
import { useEffect, useRef } from "react";

interface Props {
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  remoteUserName: string;
  localUserName: string;
}

function VideoTile({
  stream,
  label,
  muted = false,
  large = false,
}: {
  stream: MediaStream | null;
  label: string;
  muted?: boolean;
  large?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div
      className={`relative rounded-2xl overflow-hidden bg-gray-900 flex items-center justify-center ${
        large ? "w-full h-full" : "w-40 h-28 md:w-52 md:h-36"
      }`}
    >
      {stream ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={muted}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="flex flex-col items-center gap-2 text-gray-500">
          <span className="text-4xl">👤</span>
          <span className="text-xs">{label}</span>
        </div>
      )}
      <span className="absolute bottom-2 left-2 bg-black/50 text-white text-xs px-2 py-0.5 rounded-full">
        {label}
      </span>
    </div>
  );
}

export default function VideoGrid({ localStream, remoteStream, remoteUserName, localUserName }: Props) {
  return (
    <div className="relative w-full h-full min-h-[400px] bg-gray-950 rounded-2xl overflow-hidden">
      {/* Remote video — full size */}
      <VideoTile stream={remoteStream} label={remoteUserName} large />

      {/* Local video — picture-in-picture */}
      <div className="absolute bottom-4 right-4 shadow-xl rounded-2xl overflow-hidden border-2 border-gray-700">
        <VideoTile stream={localStream} label={`${localUserName} (you)`} muted />
      </div>
    </div>
  );
}
