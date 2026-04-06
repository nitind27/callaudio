export interface User {
  id: string;
  name: string;
  socketId: string;
}

export type CallStatus =
  | "idle"
  | "ringing"
  | "receiving"
  | "connected"
  | "disconnected"
  | "error";

export interface CallState {
  status: CallStatus;
  remoteUser: User | null;
  roomId: string | null;
}

export interface SignalData {
  type: "offer" | "answer" | "ice-candidate";
  payload: RTCSessionDescriptionInit | RTCIceCandidateInit;
  from: string;
  to: string;
  roomId: string;
}

export interface CallRequest {
  from: User;
  to: string;
  roomId: string;
}

export interface CallResponse {
  accepted: boolean;
  from: string;
  to: string;
  roomId: string;
}
