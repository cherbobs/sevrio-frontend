import React, { useEffect, useState } from "react";
import "../styles/Notif.scss";
import { FiAlertTriangle } from "react-icons/fi";
import { useRealtimeNotifications } from "../realtime/useRealtimeNotifications";
import type { NotificationDTO } from "../realtime/socket";

function formatAgo(iso: string = "") {
  const d = new Date(iso || Date.now()); // Provide a fallback for empty strings
  const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diffSec < 60) return "à l’instant";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH} h`;
  const diffD = Math.floor(diffH / 24);
  return `${diffD} j`;
}

const Notif: React.FC = () => {
  const [backendItems, setBackendItems] = useState<NotificationDTO[]>([]);
  const { items: realtimeItems } = useRealtimeNotifications();

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch("http://localhost:3000/api/notifications");
        const { data } = await res.json();
        console.log("Backend notifications:", data); // ← log
        setBackendItems(data);
      } catch (err) {
        console.error("Erreur lors du chargement des notifications", err);
      }
    };

    fetchNotifications();
  }, []);

  // Fusion des notifications backend + realtime
  const allNotifications = [...realtimeItems, ...backendItems].sort((a, b) => {
    const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
    const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
    return dateB - dateA;
  });

  return (
    <div className="notifications-card">
      <div className="header">
        <h3>Notifications</h3>
        <div className="dots">⋯</div>
      </div>

      <ul className="notification-list">
        {allNotifications.length === 0 && (
          <li className="notification-item">
            <span className="message">Aucune notification (encore)</span>
          </li>
        )}
        {allNotifications.map((notif) => (
          <li key={notif.id} className="notification-item">
            <div className="icon">
              <FiAlertTriangle size={20} />
            </div>
            <span className="message">{notif.message}</span>
            <span className="time">{formatAgo(notif.created_at)}</span>
          </li>
        ))}
      </ul>

      <div className="footer">
        <a href="/dashboard/notifications">Voir toutes les notifications</a>
      </div>
    </div>
  );
};

export default Notif;
