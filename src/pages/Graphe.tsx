import '../styles/Graphe.scss';
import React, { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

type Metric = 'Température' | 'Humidité' | 'Pression';
type Scale = 'Jour' | 'Semaine' | 'Mois';

interface Measurement {
  time: string;
  max: number;
}

interface SensorData {
  temperature: {
    today_hourly: Measurement[];
    last_week_daily: Measurement[];
    last_month_daily: Measurement[];
  };
  humidity: {
    today_hourly: Measurement[];
    last_week_daily: Measurement[];
    last_month_daily: Measurement[];
  };
  atmospheric_pressure: {
    today_hourly: Measurement[];
    last_week_daily: Measurement[];
    last_month_daily: Measurement[];
  };
}

const GraphePage: React.FC = () => {
  const [tab, setTab] = useState<Metric>('Température');
  const [scale, setScale] = useState<Scale>('Jour');
  const [month, setMonth] = useState<string>('Août');
  const [dataByMetric, setDataByMetric] = useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);

  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
  const monthMap: Record<string, number> = { Mars: 3, Avril: 4, Mai: 5, Juin:6, Juillet:7, Août:8 };

  const fetchStats = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/measurements/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json: Record<string, SensorData> = await res.json();
      const allSensorIds = Object.keys(json);

      const combineData = (metric: keyof SensorData) => {
        const points: { [time: string]: number[] } = {};

        allSensorIds.forEach((id) => {
          let arr: Measurement[] = [];
          if (scale === 'Jour') arr = json[id][metric].today_hourly;
          else if (scale === 'Semaine') arr = json[id][metric].last_week_daily;
          else arr = json[id][metric].last_month_daily;

          arr.forEach((m: Measurement) => {
            const time = new Date(m.time);
            if (scale === 'Mois' && time.getMonth() + 1 !== monthMap[month]) return;
            const name = scale === 'Jour' ? `${time.getHours()}:00` : time.toLocaleDateString();
            if (!points[name]) points[name] = [];
            points[name].push(Number(m.max));
          });
        });

        return Object.entries(points)
          .map(([name, values]) => ({
            name,
            value: Number((values.reduce((a, b) => a + b, 0) / values.length).toFixed(2)),
          }))
          .sort((a, b) => new Date(a.name).getTime() - new Date(b.name).getTime());
      };

      const dataKey = tab === 'Température' ? 'temperature' : tab === 'Humidité' ? 'humidity' : 'atmospheric_pressure';
      setDataByMetric(combineData(dataKey));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [tab, scale, month, API_BASE_URL]);

  return (
    <div className="graph-container">
      <div className="graph-card">
        <div className="graph-header">
          <h3>Details</h3>
          <div className="graph-filters">
            <select className="month-select" value={month} onChange={(e) => setMonth(e.target.value)}>
              <option>Juillet</option>
              <option>Août</option>
            </select>

            <select className="scale-select" value={scale} onChange={(e) => setScale(e.target.value as Scale)}>
              <option>Semaine</option>
              <option>Jour</option>
              <option>Mois</option>
            </select>

          </div>
        </div>

        <div className="graph-tabs">
          {(['Température', 'Humidité', 'Pression'] as Metric[]).map((label) => (
            <span
              key={label}
              className={tab === label ? 'metric-tab active' : 'metric-tab'}
              onClick={() => setTab(label)}
            >
              {label}
            </span>
          ))}
        </div>

        <div className="graph-chart">
          {loading ? (
            <p>Chargement des données...</p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={dataByMetric}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#6D6DEB"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
};

export default GraphePage;