"use client";
import { useEffect, useRef, useState } from "react";
import { getSocket } from "@/lib/socket";
import type { Socket } from "socket.io-client";
import type { User } from "@/types";

export function useSocket(userName: string | null) {
  const socketRef = useRef<Socket | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [connected, setConnected] = useState(false);
  const [socketError, setSocketError] = useState<string | null>(null);

  useEffect(() => {
    if (!userName) return;

    const socket = getSocket();
    socketRef.current = socket;

    const register = () => {
      setConnected(true);
      setSocketError(null);
      socket.emit("register", userName);
    };

    socket.on("connect", register);

    socket.on("connect_error", (err) => {
      setConnected(false);
      setSocketError(`Cannot reach signaling server: ${err.message}`);
    });

    socket.on("registered", (user: User) => {
      setCurrentUser(user);
    });

    socket.on("users", (userList: User[]) => {
      setUsers(userList);
    });

    socket.on("disconnect", () => {
      setConnected(false);
    });

    // Already connected (e.g. hot reload) — register immediately
    if (socket.connected) {
      register();
    }

    return () => {
      socket.off("connect", register);
      socket.off("connect_error");
      socket.off("registered");
      socket.off("users");
      socket.off("disconnect");
    };
  }, [userName]);

  return { socket: socketRef.current, users, currentUser, connected, socketError };
}
