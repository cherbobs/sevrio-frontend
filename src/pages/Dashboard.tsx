// src/pages/Dashboard.tsx
import React from "react";
import { Card } from "../components/Card";
import Stats from "../components/Stats";
import CardNotif from "../components/CardNotif";
import "../styles/Dashboard.scss";
import { useRealtimeNotifications } from "../realtime/useRealtimeNotifications";

const notificationConfigs = [
  {
    title: "Température",
    types: ["threshold_exceeded:temperature"],
  },
  {
    title: "Humidité",
    types: ["threshold_exceeded:humidity"],
  },
  {
    title: "Pression",
    types: ["threshold_exceeded:atmospheric_pressure"],
  },
  {
    title: "Mouvement",
    types: ["threshold_exceeded:state"],
  },
];

const ALL_NOTIFICATION_TYPES = [
  // "threshold_exceeded:temperature",
  // "threshold_exceeded:humidity",
  // "threshold_exceeded:atmospheric_pressure",
  // "motion_detected",
  "offline",
  "online",
];

const Dashboard: React.FC = () => {
  const { items: realtimeItems } = useRealtimeNotifications();

  return (
    <div className="dashboard">
      <h1 className="title">Locaux HETIC</h1>

      <div className="all">
        <div className="cards-grid">
          {notificationConfigs.map(({ title, types }) => (
            <Card
              key={title}
              title={title}
              types={types}
              limit={3}
              realtimeItems={realtimeItems}
            />
          ))}
        </div>

        <div className="notif-stat">
          <React.Suspense fallback={<p>Chargement des notifications…</p>}>
            <CardNotif
              title="Notifications"
              types={ALL_NOTIFICATION_TYPES}
              limit={5}
            />
          </React.Suspense>
          <Stats />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
