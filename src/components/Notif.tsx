import React from "react";
import "../styles/Notif.scss";
import { FiAlertTriangle } from "react-icons/fi";
import { useRealtimeNotifications } from "../realtime/useRealtimeNotifications";
import type { NotificationDTO } from "../realtime/socket";

function formatAgo(iso?: string) {
  const d = iso ? new Date(iso) : new Date();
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
  const { items } = useRealtimeNotifications();

  return (
    <div className="notifications-card">
      <div className="header">
        <h3>Notifications</h3>
        <div className="dots">⋯</div>
      </div>

      <ul className="notification-list">
        {items.length === 0 && (
          <li className="notification-item">
            <span className="message">Aucune notification (encore)</span>
          </li>
        )}
        {items.map((notif: NotificationDTO) => (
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
