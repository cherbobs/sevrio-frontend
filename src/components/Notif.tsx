import React from "react";
import "../styles/Notif.scss";
import { FiAlertTriangle } from "react-icons/fi"; // warning icon

interface Notification {
  message: string;
  time: string;
}

const notifications: Notification[] = [
  { message: "Capteur 2 étage 6 OFF", time: "14 min" },
  { message: "Capteur 8 étage 2 OFF", time: "1h" },
  { message: "Capteur 4 étage 1 OFF", time: "10 juin" },
];

const Notif: React.FC = () => {
  return (
    <div className="notifications-card">
      <div className="header">
        <h3>Notifications</h3>
        <div className="dots">⋯</div>
      </div>

      <ul className="notification-list">
        {notifications.map((notif, index) => (
          <li key={index} className="notification-item">
            <div className="icon">
              <FiAlertTriangle size={20} />
            </div>
            <span className="message">{notif.message}</span>
            <span className="time">{notif.time}</span>
          </li>
        ))}
      </ul>

      <div className="footer">
        <a href="#">View all notifications</a>
      </div>
    </div>
  );
};

export default Notif;