// src/hooks/useBackendNotifications.ts
import { useEffect, useState } from "react";
import type { NotificationDTO } from "../realtime/socket";

interface UseBackendNotificationsOptions {
  types?: string[];
  limit?: number;
}

export function useBackendNotifications({
  types,
  limit = 5,
}: UseBackendNotificationsOptions) {
  const [items, setItems] = useState<NotificationDTO[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setError("Pas connecté — veuillez vous reconnecter");
          setLoading(false);
          return;
        }

        const query = new URLSearchParams({
          limit: limit.toString(),
          types: types?.join(",") || "",
        }).toString();

        const res = await fetch(
          `http://localhost:3000/api/notifications?${query}`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!res.ok) {
          setError(
            res.status === 401
              ? "Non autorisé — reconnectez-vous"
              : `Erreur HTTP ${res.status}`
          );
          setItems([]);
          setLoading(false);
          return;
        }

        const { data } = await res.json();
        setItems(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Erreur lors du chargement des notifications", err);
        setError("Impossible de charger les notifications");
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [types, limit]);

  return { items, error, loading };
}
