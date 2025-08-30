// src/components/Card.tsx
import "../styles/Card.scss";
import type { NotificationDTO } from "../realtime/socket";
import { formatAgo } from "../utils/dateUtils";
import { useBackendNotifications } from "../hooks/useBackendNotifications";
import { mergeAndSortNotifications } from "../utils/notificationUtils";

interface CardProps {
  title: string;
  types?: string[];
  limit?: number;
  showIcon?: boolean;
  realtimeItems?: NotificationDTO[];
}

export const Card: React.FC<CardProps> = ({
  title,
  types,
  limit = 4,
  realtimeItems = [],
}) => {
  const {
    items: backendItems,
    error,
    loading,
  } = useBackendNotifications({ types, limit });

  const filteredRealtime = types
    ? realtimeItems.filter((notif) => notif.type && types.includes(notif.type))
    : realtimeItems;

    const filteredBackend = types
      ? backendItems.filter((notif) => notif.type && types.includes(notif.type))
      : backendItems;

    const allNotifications = mergeAndSortNotifications(
      filteredRealtime,
      filteredBackend
    );

  

  return (
    <div className="card-notif">
      <div className="header">
        <h3>{title}</h3>
        <div className="dots">⋯</div>
      </div>

      <ul className="notification-list">
        {loading && <li className="notification-item">Chargement…</li>}
        {!loading && error && (
          <li className="notification-item" style={{ color: "red" }}>
            {error}
          </li>
        )}
        {!loading && !error && allNotifications.length === 0 && (
          <li className="notification-item">Aucune notification</li>
        )}
        {!loading &&
          !error &&
          allNotifications.slice(0, limit).map((notif) => (
            <li
              key={`${notif.id ?? "no-id"}-${notif.created_at}`}
              className="notification-item"
            >
              <span className="message">{notif.message}</span>
              <span className="time">{formatAgo(notif.created_at)}</span>
            </li>
          ))}
      </ul>
    </div>
  );
};

export default Card;