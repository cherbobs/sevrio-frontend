// src/realtime/socket.ts (FRONTEND)
import { io, Socket } from "socket.io-client";

export type NotificationDTO = {
  id: number;
  message: string;
  type?: string | null;
  source_adress?: string | null;
  created_at?: string;
};

// On garde une seule connexion pour toute l'app
let socket: Socket | null = null;

// Typage propre de import.meta.env (évite `any`)
const env = import.meta.env as ImportMetaEnv;

// URL de ton backend : .env vite -> VITE_API_URL=https://... ou http://localhost:3000
const API_URL: string =
  env.VITE_API_URL ??
  (window.location.origin.includes("5173")
    ? "http://localhost:3000" // dev: front 5173, back 3000
    : window.location.origin);

socket = io(API_URL, {
  transports: ["websocket"],
  // quand on fera l’auth WS :
  // auth: { token: `Bearer ${localStorage.getItem("token")}` }
});

export function getSocket(): Socket | null {
  return socket;
}
