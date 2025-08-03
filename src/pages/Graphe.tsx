import '../styles/Graphe.scss';
import React, { useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

type Metric = 'Température' | 'Pression' | 'Humidité';

const generateFakeData = (min: number, max: number): { name: string; value: number }[] =>
  Array.from({ length: 65 }, (_, i) => ({
    name: `${i}`,
    value: parseFloat((Math.random() * (max - min) + min).toFixed(2)),
  }));

const temperatureData = generateFakeData(20, 28);
const pressionData = generateFakeData(980, 1020);
const humiditeData = generateFakeData(30, 90);

const dataByMetric: Record<Metric, { name: string; value: number }[]> = {
  Température: temperatureData,
  Pression: pressionData,
  Humidité: humiditeData,
};

const GraphePage: React.FC = () => {
  const [tab, setTab] = useState<Metric>('Température');

  return (
    <div className="graph-container">
      <div className="graph-toggle">
        <button className="tab-active">JSP</button>
        <button className="tab-inactive">JSp</button>
      </div>

      <div className="graph-card">
        <div className="graph-header">
          <h3>Details</h3>
          <div className="graph-filters">
            <select className="month-select">
              <option>Mars</option>
              <option>Avril</option>
              <option>Mai</option>
            </select>

            <select className="scale-select">
              <option>Semaine</option>
              <option>Jour</option>
            </select>

            <button className="swap-btn">↕</button>
            <button className="more-btn">...</button>
          </div>
        </div>

        <div className="graph-tabs">
          {(['Température', 'Pression', 'Humidité'] as Metric[]).map((label) => (
            <span
              key={label}
              className={tab === label ? 'metric-tab active' : 'metric-tab'}
              onClick={() => setTab(label)}>
              {label}
            </span>
          ))}
        </div>

        <div className="graph-chart">
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={dataByMetric[tab]}>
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
        </div>
      </div>
    </div>
  );
};

export default GraphePage;