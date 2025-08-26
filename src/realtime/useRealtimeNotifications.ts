import { useEffect, useState } from "react";
import { getSocket, type NotificationDTO } from "./socket";

export function useRealtimeNotifications() {
  const [items, setItems] = useState<NotificationDTO[]>([]);

  useEffect(() => {
    const socket = getSocket();

    const onNew = (n: NotificationDTO) => {
      setItems((prev) => [n, ...prev]); // on empile en tête
    };

    socket.on("notification:new", onNew);

    return () => {
      socket.off("notification:new", onNew); // on nettoie juste l'écouteur
    };
  }, []);

  return { items, setItems };
}
