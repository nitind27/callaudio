"use client";
import type { User } from "@/types";

interface Props {
  users: User[];
  currentUser: User | null;
  onCall: (user: User) => void;
  callStatus: string;
}

export default function UserList({ users, currentUser, onCall, callStatus }: Props) {
  const others = users.filter((u) => u.id !== currentUser?.id);

  return (
    <div className="bg-gray-800 rounded-2xl p-4 w-full max-w-sm">
      <h2 className="text-white font-semibold text-lg mb-3 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />
        Online ({others.length})
      </h2>

      {others.length === 0 ? (
        <p className="text-gray-400 text-sm text-center py-6">
          No other users online yet.<br />Open this app on another device on the same WiFi.
        </p>
      ) : (
        <ul className="space-y-2">
          {others.map((user) => (
            <li
              key={user.id}
              className="flex items-center justify-between bg-gray-700 rounded-xl px-4 py-3"
            >
              <div className="flex items-center gap-3">
                {/* Avatar */}
                <div className="w-9 h-9 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold text-sm">
                  {user.name[0].toUpperCase()}
                </div>
                <span className="text-white text-sm font-medium">{user.name}</span>
              </div>

              <button
                onClick={() => onCall(user)}
                disabled={callStatus !== "idle"}
                className="bg-green-500 hover:bg-green-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition"
              >
                📞 Call
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
