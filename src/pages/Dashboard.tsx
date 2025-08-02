import React from "react";
import Card from "../components/Card";
import Stats from "../components/Stats";
import Notif from "../components/Notif";
import "../styles/Dashboard.scss";

const Dashboard: React.FC = () => {
  return (
    <div className="dashboard">
      <h1 className="title">Locaux HETIC</h1>

      <div className="all">
        <div className="cards-grid">
          <Card title="Température" />
          <Card title="Humidité" />
          <Card title="Pression" />
          <Card title="Mouvement" />
        </div>

        <div className="notif-stat">
          
          <Notif />
          <Stats />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;