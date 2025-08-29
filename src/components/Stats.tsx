import React, { useEffect, useState } from "react";
import "../styles/Stats.scss";

interface Stat {
  label: string;
  value: number;
  color: string;
  score: number;
  status: string;
}

function statusFromScore(score: number): string {
  if (score >= 80) return "Très bien";
  if (score >= 60) return "Satisfaisant";
  return "À surveiller";
}

const Stats: React.FC = () => {
  const [stats, setStats] = useState<Stat[]>([]);
  const [average, setAverage] = useState<number>(0);

  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

  useEffect(() => {
    const fetchAverages = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/measurements/averages`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        if (!res.ok) throw new Error("Erreur API");
        const data = await res.json();

        const temperature = parseFloat(data.temperature);
        const humidity = parseFloat(data.humidity);
        const pressure = parseFloat(data.pressure) / 100; // en hPa

        // Scores de conformité
        const tempScore = temperature >= 19 && temperature <= 25 ? 100 : Math.max(0, 100 - Math.abs(temperature - 22) * 5);
        const humScore = humidity >= 40 && humidity <= 60 ? 100 : Math.max(0, 100 - Math.abs(humidity - 50) * 2);
        const presScore = pressure >= 990 && pressure <= 1020 ? 100 : Math.max(0, 100 - Math.abs(pressure - 1010) * 0.5);

        const updatedStats: Stat[] = [
          {
            label: "Température",
            value: temperature,
            color: "#FFA500",
            score: tempScore,
            status: statusFromScore(tempScore),
          },
          {
            label: "Humidité",
            value: humidity,
            color: "#00BFFF",
            score: humScore,
            status: statusFromScore(humScore),
          },
          {
            label: "Pression",
            value: pressure,
            color: "#28a745",
            score: presScore,
            status: statusFromScore(presScore),
          },
        ];

        setStats(updatedStats);

        const avgValue = (tempScore + humScore + presScore) / 3;
        setAverage(Math.round(avgValue));
      } catch (err) {
        console.error(err);
      }
    };

    fetchAverages();
  }, [API_BASE_URL]);

  return (
    <div className="statistics-card">
      <div className="stats-left">
        <h3>Statistiques</h3>
        {stats.map((stat, i) => (
          <div className="stat-item" key={i}>
            <div className="stat-circle" style={{ borderColor: stat.color }}>
              {stat.label === "Pression" ? (
                <div className="stat-circle-content">
                  <span className="stat-value">{stat.value.toFixed(1)}</span>
                  <span className="stat-unit">hPa</span>
                </div>
              ) : (
                <span>
                  {stat.label === "Température"
                    ? `${stat.value.toFixed(1)}°C`
                    : `${stat.value.toFixed(1)}%`}
                </span>
              )}
            </div>
            <div className="stat-info">
              <p className="stat-label">{stat.label}</p>
              <p className="stat-status" style={{ color: stat.color }}>
                {stat.status} — {stat.score.toFixed(1)}%
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="average-circle">
        <svg width="100" height="100">
          <circle cx="50" cy="50" r="45" stroke="#e6e6e6" strokeWidth="10" fill="none" />
          <circle
            cx="50"
            cy="50"
            r="45"
            stroke="#7C4DFF"
            strokeWidth="10"
            fill="none"
            strokeDasharray={`${2 * Math.PI * 45}`}
            strokeDashoffset={`${2 * Math.PI * 45 * (1 - average / 100)}`}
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