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
    last_3_months_weekly: Measurement[];
  };
  humidity: {
    today_hourly: Measurement[];
    last_week_daily: Measurement[];
    last_month_daily: Measurement[];
    last_3_months_weekly: Measurement[];
  };
  atmospheric_pressure: {
    today_hourly: Measurement[];
    last_week_daily: Measurement[];
    last_month_daily: Measurement[];
    last_3_months_weekly: Measurement[];
  };
}

const GraphePage: React.FC = () => {
  const [tab, setTab] = useState<Metric>('Température');
  const [scale, setScale] = useState<Scale>('Jour');
  const [month, setMonth] = useState<string>('');
  const [availableMonths, setAvailableMonths] = useState<string[]>([]);
  const [dataByMetric, setDataByMetric] = useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = useState(true);

  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";


  const monthNamesDisplay = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];

  // 🔍 Fonction pour extraire les mois disponibles depuis les données
  const extractAvailableMonths = (data: Record<string, SensorData>): string[] => {
    const monthsSet = new Set<number>();
    const allSensorIds = Object.keys(data);

    allSensorIds.forEach((sensorId) => {
      // Utilise last_month_daily et last_3_months_weekly pour avoir plus de données
      const monthlyData = [
        ...data[sensorId].temperature.last_month_daily,
        ...data[sensorId].temperature.last_3_months_weekly,
        ...data[sensorId].humidity.last_month_daily,
        ...data[sensorId].humidity.last_3_months_weekly,
        ...data[sensorId].atmospheric_pressure.last_month_daily,
        ...data[sensorId].atmospheric_pressure.last_3_months_weekly,
      ];

      monthlyData.forEach((measurement) => {
        const date = new Date(measurement.time);
        if (!isNaN(date.getTime())) {
          monthsSet.add(date.getMonth());
        }
      });
    });

    // Convertit les numéros de mois en noms et trie par ordre chronologique
    const sortedMonths = Array.from(monthsSet)
      .sort((a, b) => a - b)
      .map(monthIndex => monthNamesDisplay[monthIndex]);

    return sortedMonths;
  };

  const fetchStats = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/measurements/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json: Record<string, SensorData> = await res.json();
      
      // 🎯 Extrait les mois disponibles depuis les données réelles
      const months = extractAvailableMonths(json);
      setAvailableMonths(months);
      
      // 📅 Définit le mois par défaut (le plus récent)
      if (months.length > 0 && !month) {
        setMonth(months[months.length - 1]);
      }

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
            
            // 🔍 Filtre par mois si l'échelle est "Mois"
            if (scale === 'Mois' && month) {
              const selectedMonthIndex = monthNamesDisplay.indexOf(month);
              if (selectedMonthIndex !== -1 && time.getMonth() !== selectedMonthIndex) {
                return; // Ignore cette mesure si elle n'est pas du bon mois
              }
            }
            
            const name = scale === 'Jour' 
              ? `${time.getHours().toString().padStart(2, '0')}:00`
              : scale === 'Mois'
                ? `${time.getDate()}/${time.getMonth() + 1}`
                : time.toLocaleDateString('fr-FR');
              
            if (!points[name]) points[name] = [];
            points[name].push(Number(m.max));
          });
        });

        return Object.entries(points)
          .map(([name, values]) => ({
            name,
            value: Number((values.reduce((a, b) => a + b, 0) / values.length).toFixed(2)),
          }))
          .sort((a, b) => {
            // Tri approprié selon l'échelle
            if (scale === 'Jour') {
              const timeA = parseInt(a.name.split(':')[0]);
              const timeB = parseInt(b.name.split(':')[0]);
              return timeA - timeB;
            }
            return new Date(a.name).getTime() - new Date(b.name).getTime();
          });
      };

      const dataKey = tab === 'Température' ? 'temperature' : tab === 'Humidité' ? 'humidity' : 'atmospheric_pressure';
      setDataByMetric(combineData(dataKey));
    } catch (err) {
      console.error('Erreur lors du chargement des données:', err);
    } finally {
      setLoading(false);
    }
  };

  // 🔄 Recharge les données quand les paramètres changent
  useEffect(() => {
    fetchStats();
  }, [tab, scale, month]);

  // 📅 Met à jour le mois par défaut quand les mois disponibles changent
  useEffect(() => {
    if (availableMonths.length > 0 && !month) {
      setMonth(availableMonths[availableMonths.length - 1]);
    }
  }, [availableMonths]);

  return (
    <div className="graph-container">
      <div className="graph-card">
        <div className="graph-header">
          <h3>Détails des mesures</h3>
          <div className="graph-filters">
            {/* 📅 Sélecteur de mois dynamique (affiché seulement si échelle = Mois) */}
            {scale === 'Mois' && (
              <select 
                className="month-select" 
                value={month} 
                onChange={(e) => setMonth(e.target.value)}
                disabled={availableMonths.length === 0}
              >
                {availableMonths.length === 0 ? (
                  <option>Aucun mois disponible</option>
                ) : (
                  availableMonths.map((monthName) => (
                    <option key={monthName} value={monthName}>
                      {monthName}
                    </option>
                  ))
                )}
              </select>
            )}

            <select className="scale-select" value={scale} onChange={(e) => setScale(e.target.value as Scale)}>
              <option value="Jour">Jour</option>
              <option value="Semaine">Semaine</option>
              <option value="Mois">Mois</option>
            </select>

            {/* Export CSV supprimé */}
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
          ) : dataByMetric.length === 0 ? (
            <p>Aucune donnée disponible pour cette période</p>
          ) : (
            <ResponsiveContainer width="100%" height={scale === 'Mois' ? 320 : 250}>
              <LineChart data={dataByMetric}>
                <XAxis 
                  dataKey="name" 
                  tick={{ fontSize: 12 }}
                  angle={scale === 'Mois' ? -45 : 0}
                  textAnchor={scale === 'Mois' ? 'end' : 'middle'}
                  height={scale === 'Mois' ? 60 : 30}
                  interval={scale === 'Mois' ? 'preserveStartEnd' : 0}
                />
                <YAxis />
                <Tooltip 
                  formatter={(value: number) => [
                    `${value}${tab === 'Température' ? '°C' : tab === 'Humidité' ? '%' : ' hPa'}`,
                    tab
                  ]}
                />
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

        {/* 📊 Informations supplémentaires */}
        <div className="graph-info">
          <small>
            {scale === 'Jour' && "Données agrégées par heure pour aujourd'hui"}
            {scale === 'Semaine' && "Données agrégées par jour pour les 7 derniers jours"}
            {scale === 'Mois' && month && `Données agrégées par jour pour ${month}`}
            {dataByMetric.length > 0 && ` • ${dataByMetric.length} points de données`}
          </small>
        </div>
      </div>
    </div>
  );
};

export default GraphePage;