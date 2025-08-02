import React from "react";
import "../styles/Stats.scss";

interface Stat {
  label: string;
  value: number;
  status: string;
  color: string;
}

const stats: Stat[] = [
  { label: "Température", value: 78, status: "Satisfaisant", color: "#FFA500" }, // orange
  { label: "Humidité", value: 88, status: "Très bien", color: "#00BFFF" }, // blue
  { label: "Pression", value: 96, status: "Excellent", color: "#28a745" }, // green
];

const average = Math.round(stats.reduce((acc, s) => acc + s.value, 0) / stats.length);

const Stats: React.FC = () => {
  return (
    <div className="statistics-card">
      <div className="stats-left">
        <h3>Statistiques</h3>
        {stats.map((stat, index) => (
          <div className="stat-item" key={index}>
            <div
              className="stat-circle"
              style={{ borderColor: stat.color }}
            >
              <span>{stat.value}%</span>
            </div>
            <div className="stat-info">
              <p className="stat-label">{stat.label}</p>
              <p className="stat-status">{stat.status}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="average-circle">
        <svg width="100" height="100">
          <circle
            cx="50"
            cy="50"
            r="45"
            stroke="#e6e6e6"
            strokeWidth="10"
            fill="none"
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            stroke="#7C4DFF"
            strokeWidth="10"
            fill="none"
            strokeDasharray={`${2 * Math.PI * 45}`}
            strokeDashoffset={`${
              2 * Math.PI * 45 * (1 - average / 100)
            }`}
            strokeLinecap="round"
            transform="rotate(-90 50 50)"
          />
          <text x="50%" y="50%" textAnchor="middle" dy=".3em" fontSize="18" fill="#7C4DFF">
            {average}%
          </text>
        </svg>
        <p className="average-label">Moyenne<br />globale</p>
      </div>
    </div>
  );
};

export default Stats;