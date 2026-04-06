import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

// Returns a singleton socket instance connected to the signaling server
export function getSocket(): Socket {
  if (!socket) {
    const url =
      typeof window !== "undefined"
        ? `http://${window.location.hostname}:3001`
        : "http://localhost:3001";

    socket = io(url, {
      transports: ["websocket"],
      autoConnect: true,
    });
  }
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
