import { createServer } from "http";
import { Server } from "socket.io";
import type { CallRequest, CallResponse, SignalData, User } from "./types";

const PORT = 3001;
const httpServer = createServer();

const io = new Server(httpServer, {
  cors: {
    origin: "*", // Allow all origins on local network
    methods: ["GET", "POST"],
  },
});

// Track connected users: socketId -> User
const users = new Map<string, User>();

io.on("connection", (socket) => {
  console.log(`[+] Socket connected: ${socket.id}`);

  // Step 1: User registers with a display name
  socket.on("register", (name: string) => {
    const user: User = { id: socket.id, name, socketId: socket.id };
    users.set(socket.id, user);
    console.log(`[register] ${name} (${socket.id})`);

    // Send the new user their own info
    socket.emit("registered", user);

    // Broadcast updated user list to everyone
    io.emit("users", Array.from(users.values()));
  });

  // Step 2: Caller sends a call request to callee
  socket.on("call-request", (data: CallRequest) => {
    console.log(`[call-request] ${data.from.name} -> ${data.to}`);
    io.to(data.to).emit("incoming-call", data);
  });

  // Step 3: Callee responds (accept or reject)
  socket.on("call-response", (data: CallResponse) => {
    console.log(`[call-response] accepted=${data.accepted} -> ${data.from}`);
    io.to(data.from).emit("call-response", data);
  });

  // Step 4: WebRTC signaling relay (offer / answer / ICE candidates)
  socket.on("signal", (data: SignalData) => {
    io.to(data.to).emit("signal", data);
  });

  // Step 5: Hang up
  socket.on("hang-up", ({ to, roomId }: { to: string; roomId: string }) => {
    io.to(to).emit("hang-up", { from: socket.id, roomId });
  });

  // Cleanup on disconnect
  socket.on("disconnect", () => {
    const user = users.get(socket.id);
    if (user) {
      console.log(`[-] Disconnected: ${user.name}`);
      users.delete(socket.id);
      io.emit("users", Array.from(users.values()));
      // Notify any active call partner
      io.emit("peer-disconnected", { socketId: socket.id });
    }
  });
});

httpServer.listen(PORT, "0.0.0.0", () => {
  console.log(`Signaling server running on http://0.0.0.0:${PORT}`);
});
