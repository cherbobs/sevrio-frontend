import { useEffect, useState } from "react";
import "../styles/Notif.scss";
import { FiAlertTriangle } from "react-icons/fi";
import { useRealtimeNotifications } from "../realtime/useRealtimeNotifications";
import type { NotificationDTO } from "../realtime/socket";

function formatAgo(iso: string = "") {
  const d = new Date(iso || Date.now());
  const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diffSec < 60) return "À l'instant";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH} h`;
  const diffD = Math.floor(diffH / 24);
  return `${diffD} j`;
}

const Notif: React.FC = () => {
  const [backendItems, setBackendItems] = useState<NotificationDTO[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const { items: realtimeItems } = useRealtimeNotifications();
  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("Pas connecté — veuillez vous reconnecter");
          setLoading(false);
          return;
        }

        const res = await fetch(`${API_BASE_URL}/notifications`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) {
          if (res.status === 401) {
            setError("Non autorisé — reconnectez-vous");
          } else {
            setError(`Erreur HTTP ${res.status}`);
          }
          setBackendItems([]);
          setLoading(false);
          return;
        }

        const { data } = await res.json();
        setBackendItems(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Erreur lors du chargement des notifications", err);
        setError("Impossible de charger les notifications");
        setBackendItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [API_BASE_URL]);

  const allNotifications = [...realtimeItems, ...(backendItems || [])].sort(
    (a, b) => {
      const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
      const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
      return dateB - dateA;
    }
  );

  return (
    <div className="notifications-card">
      <div className="header">
        <h3>Notifications</h3>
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

        {!loading && !error && allNotifications.length === 0 && (
          <li className="notification-item">
            <span className="message">Aucunes notifications</span>
          </li>
        )}

        {!loading &&
          !error &&
          allNotifications.map((notif) => (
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