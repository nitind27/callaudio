"use client";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { v4 as uuidv4 } from "uuid";
import { useSocket } from "@/hooks/useSocket";
import UserList from "@/components/UserList";
import IncomingCallModal from "@/components/IncomingCallModal";
import type { CallRequest, CallResponse, User } from "@/types";

// ── Registration screen (no socket yet) ──────────────────────────────────────
function RegisterScreen({ onJoin }: { onJoin: (name: string) => void }) {
  const [inputName, setInputName] = useState("");

  const submit = () => {
    const name = inputName.trim();
    if (name) onJoin(name);
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="bg-gray-800 rounded-2xl p-8 w-full max-w-sm flex flex-col gap-5 shadow-2xl">
        <div className="text-center">
          <h1 className="text-white text-2xl font-bold">📡 LocalCall</h1>
          <p className="text-gray-400 text-sm mt-1">P2P calls on your local network</p>
        </div>

        <input
          type="text"
          placeholder="Enter your display name"
          value={inputName}
          onChange={(e) => setInputName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          className="bg-gray-700 text-white rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-400"
        />

        {/* Button is ONLY disabled when input is empty */}
        <button
          onClick={submit}
          disabled={!inputName.trim()}
          className="bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition"
        >
          Join Network
        </button>
      </div>
    </div>
  );
}

// ── Main lobby (socket active) ────────────────────────────────────────────────
function Lobby({ registeredName }: { registeredName: string }) {
  const router = useRouter();
  const [callStatus, setCallStatus] = useState<string>("idle");
  const [incomingCall, setIncomingCall] = useState<CallRequest | null>(null);

  const { socket, users, currentUser, connected, socketError } = useSocket(registeredName);

  // Listen for incoming call requests
  useEffect(() => {
    if (!socket) return;

    const onIncomingCall = (data: CallRequest) => {
      setIncomingCall(data);
      setCallStatus("receiving");
    };

    const onCallResponse = (data: CallResponse) => {
      if (data.accepted) {
        const remoteName = users.find((u) => u.id === data.from)?.name ?? "Remote";
        router.push(
          `/call/${data.roomId}?remoteId=${data.from}&remoteName=${encodeURIComponent(remoteName)}&localName=${encodeURIComponent(registeredName)}&localId=${currentUser?.id}&initiator=true`
        );
      } else {
        setCallStatus("idle");
        alert("Call was rejected.");
      }
    };

    socket.on("incoming-call", onIncomingCall);
    socket.on("call-response", onCallResponse);
    return () => {
      socket.off("incoming-call", onIncomingCall);
      socket.off("call-response", onCallResponse);
    };
  }, [socket, router, users, registeredName, currentUser]);

  const handleCall = useCallback(
    (user: User) => {
      if (!currentUser || !socket) return;
      const roomId = uuidv4();
      setCallStatus("ringing");
      socket.emit("call-request", { from: currentUser, to: user.socketId, roomId });
    },
    [socket, currentUser]
  );

  const handleAccept = useCallback(() => {
    if (!incomingCall || !currentUser || !socket) return;
    socket.emit("call-response", {
      accepted: true,
      from: currentUser.socketId,
      to: incomingCall.from.socketId,
      roomId: incomingCall.roomId,
    });
    router.push(
      `/call/${incomingCall.roomId}?remoteId=${incomingCall.from.socketId}&remoteName=${encodeURIComponent(incomingCall.from.name)}&localName=${encodeURIComponent(registeredName)}&localId=${currentUser.id}&initiator=false`
    );
    setIncomingCall(null);
    setCallStatus("idle");
  }, [incomingCall, currentUser, socket, router, registeredName]);

  const handleReject = useCallback(() => {
    if (!incomingCall || !currentUser || !socket) return;
    socket.emit("call-response", {
      accepted: false,
      from: currentUser.socketId,
      to: incomingCall.from.socketId,
      roomId: incomingCall.roomId,
    });
    setIncomingCall(null);
    setCallStatus("idle");
  }, [incomingCall, currentUser, socket]);

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center p-6 gap-6">
      {/* Header */}
      <div className="w-full max-w-sm flex items-center justify-between">
        <div>
          <h1 className="text-white text-xl font-bold">📡 LocalCall</h1>
          <p className="text-gray-400 text-xs">
            Signed in as <span className="text-indigo-400 font-medium">{registeredName}</span>
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${connected ? "bg-green-400" : "bg-yellow-400 animate-pulse"}`} />
          <span className="text-gray-400 text-xs">{connected ? "Connected" : "Connecting…"}</span>
        </div>
      </div>

      {/* Socket error */}
      {socketError && (
        <div className="bg-red-900/50 border border-red-500 text-red-300 rounded-xl px-4 py-3 text-sm w-full max-w-sm text-center">
          ⚠️ {socketError}
          <br />
          <span className="text-xs text-red-400">
            Firewall pe port 3001 allow karo, phir page refresh karo.
          </span>
        </div>
      )}

      {/* Ringing banner */}
      {callStatus === "ringing" && (
        <div className="bg-yellow-900/50 border border-yellow-500 text-yellow-300 rounded-xl px-4 py-2 text-sm w-full max-w-sm text-center">
          📞 Calling… waiting for answer
        </div>
      )}

      <UserList
        users={users}
        currentUser={currentUser}
        onCall={handleCall}
        callStatus={callStatus}
      />

      <IncomingCallModal
        callRequest={incomingCall}
        onAccept={handleAccept}
        onReject={handleReject}
      />
    </div>
  );
}

// ── Root page — shows register first, then lobby ──────────────────────────────
export default function Home() {
  const [registeredName, setRegisteredName] = useState<string | null>(null);

  if (!registeredName) {
    return <RegisterScreen onJoin={setRegisteredName} />;
  }

  return <Lobby registeredName={registeredName} />;
}
