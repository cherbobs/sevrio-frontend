import React from "react";
import Card from "../components/Card";
import "../styles/Dashboard.scss";

const Dashboard: React.FC = () => {
  return (
    <div className="dashboard">
  <h1 className="title">Locaux HETIC</h1>

  <div className="cards-grid">
    <Card title="Température" />
    <Card title="Humidité" />
    <Card title="Notifications" />
    <Card title="Pression" />
    <Card title="Mouvement" />
    <Card title="Statistiques" />
  </div>
</div>
  );
};

export default Dashboard;