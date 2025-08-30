// src/pages/Notifications.tsx
import React from "react";
import "../styles/CardNotif.scss";
import "../styles/Notifications.scss";
import { useRealtimeNotifications } from "../realtime/useRealtimeNotifications";
import { Card } from "../components/Card";

const ALL_NOTIFICATION_TYPES = [
  "threshold_exceeded:temperature",
  "threshold_exceeded:humidity",
  "threshold_exceeded:atmospheric_pressure",
  "motion_detected",
  "offline",
  "online",
];
const NotificationsPage: React.FC = () => {
  const { items: realtimeItems } = useRealtimeNotifications();

  return (
    <div className="notifications-page">
      <h1 className="title">Toutes les notifications</h1>
      <Card
        title="Historique complet"
        types={ALL_NOTIFICATION_TYPES}
        limit={20} // ou undefined si tu veux tout afficher
        realtimeItems={realtimeItems}
      />
    </div>
  );
};

export default NotificationsPage;
