// src/hooks/useRealtimeNotifications.ts
import { useEffect, useState } from "react";
import { type NotificationDTO } from "../realtime/socket";
import { subscribeToNotifications } from "../realtime/socketEvents";

export function useRealtimeNotifications() {
  const [items, setItems] = useState<NotificationDTO[]>([]);

  useEffect(() => {
    const unsubscribe = subscribeToNotifications((notification) => {
      
      setItems((prev) => {
        if (prev.some((item) => item.id === notification.id)) return prev;
        return [notification, ...prev];
      });
    });

    return () => {
      unsubscribe(); // 👈 propre et réutilisable
    };
  }, []);

  return { items, setItems };
}
