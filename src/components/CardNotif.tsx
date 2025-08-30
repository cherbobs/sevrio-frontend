import { FiAlertTriangle } from "react-icons/fi";
import "../styles/Notif.scss";
import { useRealtimeNotifications } from "../realtime/useRealtimeNotifications";
import { formatAgo } from "../utils/dateUtils";
import { useBackendNotifications } from "../hooks/useBackendNotifications";
import { mergeAndSortNotifications } from "../utils/notificationUtils";


interface CardNotifProps {
  title?: string;
  types?: string[];
  limit?: number;
}

const CardNotif: React.FC<CardNotifProps> = ({
  title = "Notifications",
  types,
  limit = 5,
}) => {
  const { items: realtimeItems } = useRealtimeNotifications();

  const {
    items: backendItems,
    error,
    loading,
  } = useBackendNotifications({ types, limit });


  const filteredRealtime = types
    ? realtimeItems.filter((notif) => notif.type && types.includes(notif.type))
    : realtimeItems;


  const allNotifications = mergeAndSortNotifications(
    filteredRealtime,
    backendItems
  );

  return (
    <div className="notifications-card">
      <div className="header">
        <h3>{title}</h3>
        <div className="dots">⋯</div>
      </div>

      <ul className="notification-list">
        {loading && (
          <li className="notification-item">
            <span className="message">Chargement…</span>
          </li>
        )}

        {!loading && error && (
          <li className="notification-item">
            <span className="message" style={{ color: "red" }}>
              {error}
            </span>
          </li>
        )}

        {!loading &&
          !error &&
          allNotifications.slice(0, limit).map((notif) => (
            <li
              key={`${notif.id ?? "no-id"}-${notif.created_at}`}
              className="notification-item"
            >
              <div className="icon">
                <FiAlertTriangle size={20} />
              </div>
              <span className="message">{notif.message}</span>
              <span className="time">{formatAgo(notif.created_at)}</span>
            </li>
          ))}

        {!loading && !error && allNotifications.length === 0 && (
          <li className="notification-item">
            <span className="message">Aucune notification</span>
          </li>
        )}
      </ul>

      <div className="footer">
        <a href="/dashboard/notifications">Voir toutes les notifications</a>
      </div>
    </div>
  );
};

export default CardNotif;