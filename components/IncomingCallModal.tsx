"use client";
import type { CallRequest } from "@/types";

interface Props {
  callRequest: CallRequest | null;
  onAccept: () => void;
  onReject: () => void;
}

export default function IncomingCallModal({ callRequest, onAccept, onReject }: Props) {
  if (!callRequest) return null;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-2xl p-8 flex flex-col items-center gap-6 shadow-2xl w-80">
        {/* Animated ring */}
        <div className="relative">
          <div className="w-20 h-20 rounded-full bg-indigo-500 flex items-center justify-center text-3xl font-bold text-white animate-pulse">
            {callRequest.from.name[0].toUpperCase()}
          </div>
          <span className="absolute -bottom-1 -right-1 text-2xl">📞</span>
        </div>

        <div className="text-center">
          <p className="text-white font-semibold text-xl">{callRequest.from.name}</p>
          <p className="text-gray-400 text-sm mt-1">Incoming video call...</p>
        </div>

        <div className="flex gap-4 w-full">
          <button
            onClick={onReject}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold py-3 rounded-xl transition"
          >
            ❌ Reject
          </button>
          <button
            onClick={onAccept}
            className="flex-1 bg-green-500 hover:bg-green-600 text-white font-semibold py-3 rounded-xl transition"
          >
            ✅ Accept
          </button>
        </div>
      </div>
    </div>
  );
}
