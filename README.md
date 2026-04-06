# 📡 LocalCall — P2P Video Calls on Local WiFi

Real-time audio/video calling between devices on the same WiFi network using WebRTC + Socket.io.

---

## How to Run

### 1. Install dependencies
```bash
npm install
```

### 2. Start both servers (signaling + Next.js)
```bash
npm run dev:all
```

This runs:
- Signaling server on port **3001** (Socket.io)
- Next.js app on port **3000** (accessible on your local network)

### 3. Find your local IP
```bash
# Windows
ipconfig

# Mac/Linux
ifconfig
```
Look for something like `192.168.1.x`

### 4. Open on devices
On every device connected to the same WiFi, open:
```
http://192.168.1.YOUR_IP:3000
```

---

## Architecture

```
Device A (Browser)          Signaling Server (port 3001)       Device B (Browser)
      |                              |                                |
      |-- register(name) ---------->|                                |
      |                             |<---------- register(name) -----|
      |<-- users list --------------|-- users list ----------------->|
      |                             |                                |
      |-- call-request(to B) ------>|-- incoming-call(from A) ------>|
      |                             |                                |
      |<-- call-response(accept) ---|<-- call-response(accept) ------|
      |                             |                                |
      |-- signal(offer) ----------->|-- signal(offer) -------------->|
      |<-- signal(answer) ----------|<-- signal(answer) -------------|
      |-- signal(ice) ------------>|-- signal(ice) ---------------->|
      |                             |                                |
      |<========= Direct P2P WebRTC stream (no server) ============>|
```

---

## Features

- Auto user discovery on the same network
- Video + audio calling (WebRTC P2P)
- Mute / unmute microphone
- Toggle camera on/off
- Screen sharing
- Incoming call popup (Accept / Reject)
- Call status indicator (connecting, connected, closed)
- Proper hang-up and disconnect handling

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev:all` | Start signaling server + Next.js dev server |
| `npm run server` | Start only the signaling server |
| `npm run dev` | Start only the Next.js dev server |
| `npm run build` | Production build |
