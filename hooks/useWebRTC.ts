"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Socket } from "socket.io-client";
import type { SignalData } from "@/types";

// ICE servers — using Google STUN for local network (usually not needed but good fallback)
const ICE_SERVERS: RTCConfiguration = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

interface UseWebRTCOptions {
  socket: Socket | null;
  localStream: MediaStream | null;
  roomId: string | null;
  currentUserId: string | null;
  remoteUserId: string | null;
  isInitiator: boolean; // true = caller, false = callee
}

export function useWebRTC({
  socket,
  localStream,
  roomId,
  currentUserId,
  remoteUserId,
  isInitiator,
}: UseWebRTCOptions) {
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [connectionState, setConnectionState] = useState<RTCPeerConnectionState>("new");
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const pendingCandidates = useRef<RTCIceCandidateInit[]>([]);

  // Create and configure the RTCPeerConnection
  const createPeerConnection = useCallback(() => {
    const pc = new RTCPeerConnection(ICE_SERVERS);
    pcRef.current = pc;

    // Add local tracks to the connection
    localStream?.getTracks().forEach((track) => {
      pc.addTrack(track, localStream);
    });

    // When we receive remote tracks, expose them as remoteStream
    const remoteMedia = new MediaStream();
    pc.ontrack = (event) => {
      event.streams[0]?.getTracks().forEach((track) => remoteMedia.addTrack(track));
      setRemoteStream(new MediaStream(remoteMedia.getTracks()));
    };

    // Send ICE candidates to the remote peer via signaling server
    pc.onicecandidate = (event) => {
      if (event.candidate && socket && remoteUserId && roomId && currentUserId) {
        const signal: SignalData = {
          type: "ice-candidate",
          payload: event.candidate.toJSON(),
          from: currentUserId,
          to: remoteUserId,
          roomId,
        };
        socket.emit("signal", signal);
      }
    };

    pc.onconnectionstatechange = () => {
      setConnectionState(pc.connectionState);
    };

    return pc;
  }, [localStream, socket, remoteUserId, roomId, currentUserId]);

  // Caller: create offer and send it
  const startCall = useCallback(async () => {
    if (!socket || !remoteUserId || !roomId || !currentUserId) return;
    const pc = createPeerConnection();

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    const signal: SignalData = {
      type: "offer",
      payload: offer,
      from: currentUserId,
      to: remoteUserId,
      roomId,
    };
    socket.emit("signal", signal);
  }, [createPeerConnection, socket, remoteUserId, roomId, currentUserId]);

  // Callee: receive offer, create answer
  const handleOffer = useCallback(
    async (signal: SignalData) => {
      if (!socket || !currentUserId) return;
      const pc = createPeerConnection();

      await pc.setRemoteDescription(new RTCSessionDescription(signal.payload as RTCSessionDescriptionInit));

      // Flush any ICE candidates that arrived before the offer
      for (const c of pendingCandidates.current) {
        await pc.addIceCandidate(new RTCIceCandidate(c));
      }
      pendingCandidates.current = [];

      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      const response: SignalData = {
        type: "answer",
        payload: answer,
        from: currentUserId,
        to: signal.from,
        roomId: signal.roomId,
      };
      socket.emit("signal", response);
    },
    [createPeerConnection, socket, currentUserId]
  );

  // Caller: receive answer
  const handleAnswer = useCallback(async (signal: SignalData) => {
    const pc = pcRef.current;
    if (!pc) return;
    await pc.setRemoteDescription(new RTCSessionDescription(signal.payload as RTCSessionDescriptionInit));
  }, []);

  // Both: receive ICE candidate
  const handleIceCandidate = useCallback(async (signal: SignalData) => {
    const pc = pcRef.current;
    const candidate = signal.payload as RTCIceCandidateInit;
    if (pc && pc.remoteDescription) {
      await pc.addIceCandidate(new RTCIceCandidate(candidate));
    } else {
      // Queue candidates until remote description is set
      pendingCandidates.current.push(candidate);
    }
  }, []);

  // Close the peer connection
  const closeConnection = useCallback(() => {
    pcRef.current?.close();
    pcRef.current = null;
    setRemoteStream(null);
    setConnectionState("closed");
    pendingCandidates.current = [];
  }, []);

  // Listen for incoming signals
  useEffect(() => {
    if (!socket) return;

    const onSignal = async (data: SignalData) => {
      if (data.type === "offer") await handleOffer(data);
      else if (data.type === "answer") await handleAnswer(data);
      else if (data.type === "ice-candidate") await handleIceCandidate(data);
    };

    socket.on("signal", onSignal);
    return () => { socket.off("signal", onSignal); };
  }, [socket, handleOffer, handleAnswer, handleIceCandidate]);

  // Caller initiates the offer once the hook is ready
  useEffect(() => {
    if (isInitiator && localStream && socket && remoteUserId && roomId && currentUserId) {
      startCall();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInitiator, localStream]);

  return { remoteStream, connectionState, closeConnection };
}
