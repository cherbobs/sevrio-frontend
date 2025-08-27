// src/realtime/socketEvents.ts
import { getSocket } from "./socket";
import {type NotificationDTO } from "./socket";

type NotificationCallback = (n: NotificationDTO) => void;

export function subscribeToNotifications(cb: NotificationCallback) {
  const socket = getSocket();
  socket?.on("notification:new", cb);

  return () => {
    socket?.off("notification:new", cb);
  };
}
