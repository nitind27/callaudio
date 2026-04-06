"use client";
import { useCallback, useEffect, useRef, useState } from "react";

interface MediaOptions {
  video: boolean;
  audio: boolean;
}

export function useMediaStream(options: MediaOptions = { video: true, audio: true }) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Request camera/mic access
  const startStream = useCallback(async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: options.video,
        audio: options.audio,
      });
      streamRef.current = s;
      setStream(s);
      setError(null);
      return s;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Permission denied";
      setError(msg);
      return null;
    }
  }, [options.video, options.audio]);

  // Toggle microphone track
  const toggleAudio = useCallback(() => {
    if (!streamRef.current) return;
    streamRef.current.getAudioTracks().forEach((t) => {
      t.enabled = !t.enabled;
    });
    setAudioEnabled((prev) => !prev);
  }, []);

  // Toggle camera track
  const toggleVideo = useCallback(() => {
    if (!streamRef.current) return;
    streamRef.current.getVideoTracks().forEach((t) => {
      t.enabled = !t.enabled;
    });
    setVideoEnabled((prev) => !prev);
  }, []);

  // Stop all tracks and release devices
  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setStream(null);
  }, []);

  // Start screen sharing and replace video track in stream
  const startScreenShare = useCallback(async () => {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const screenTrack = screenStream.getVideoTracks()[0];

      if (streamRef.current) {
        const sender = streamRef.current.getVideoTracks()[0];
        if (sender) streamRef.current.removeTrack(sender);
        streamRef.current.addTrack(screenTrack);
        setStream(new MediaStream(streamRef.current.getTracks()));
      }

      // Revert to camera when screen share ends
      screenTrack.onended = () => startStream();
      return screenTrack;
    } catch {
      return null;
    }
  }, [startStream]);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  return {
    stream,
    audioEnabled,
    videoEnabled,
    error,
    startStream,
    stopStream,
    toggleAudio,
    toggleVideo,
    startScreenShare,
  };
}
