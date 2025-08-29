import { useEffect, useState } from "react";
import axios from "axios";
import type { AxiosRequestConfig } from "axios";

interface Floor {
  id: number;
  name: string;
}

interface Room {
  id: number;
  name: string;
  floor_id: number;
  floor?: Floor;
}

type SensorStatus = 'online' | 'warning' | 'offline' | undefined;

interface Sensor {
  source_adress: string;
  room_id?: number | null;
  room?: Room;
  status?: SensorStatus;
  lastSeen?: string;
}

interface SensorPagination {
  currentPage: number;
  totalPages: number;
  totalSensors: number;
  hasNext: boolean;
  hasPrev: boolean;
}

interface StatusCounts {
  online: number;
  warning: number;
  offline: number;
}

interface SensorsTabProps {
  axiosConfig?: AxiosRequestConfig;
  setErrorMsg: (msg: string) => void;
  setSuccessMsg: (msg: string) => void;
}

export default function SensorsTab({ axiosConfig, setErrorMsg, setSuccessMsg }: SensorsTabProps) {
  const [floors, setFloors] = useState<Floor[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [sensors, setSensors] = useState<Sensor[]>([]);
  const [sensorPagination, setSensorPagination] = useState<SensorPagination>({
    currentPage: 1,
    totalPages: 1,
    totalSensors: 0,
    hasNext: false,
    hasPrev: false,
  });
  const [statusCounts, setStatusCounts] = useState<StatusCounts>({
    online: 0,
    warning: 0,
    offline: 0,
  });

  const [loading, setLoading] = useState(true);
  const [loadingActions, setLoadingActions] = useState<Record<string, string>>({});

  const [sensorPage, setSensorPage] = useState(1);
  const [sensorSearch, setSensorSearch] = useState("");
  const [filterFloor, setFilterFloor] = useState<string>("");
  const [filterRoom, setFilterRoom] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");

  const [newSensorAddress, setNewSensorAddress] = useState("");
  const [newSensorRoom, setNewSensorRoom] = useState<string>("");

  useEffect(() => {
    fetchSensors();
    fetchFloors();
    fetchRooms();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchSensors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sensorPage, sensorSearch, filterFloor, filterRoom, filterStatus]);

  const fetchFloors = async () => {
    try {
      const res = await axios.get<{ floors?: Floor[] }>("http://localhost:3000/api/backoffice/floors", axiosConfig);
      setFloors(res.data.floors || []);
    } catch (err: unknown) {
      console.error("Error fetching floors:", err);
    }
  };

  const fetchRooms = async () => {
    try {
      const params = { limit: 50 };
      const res = await axios.get<{ rooms?: Room[] }>("http://localhost:3000/api/backoffice/rooms", {
        ...axiosConfig,
        params
      });
      setRooms(res.data.rooms || []);
    } catch (err: unknown) {
      console.error("Error fetching rooms:", err);
    }
  };

  const fetchSensors = async () => {
    try {
      setLoading(true);
      const params: Record<string, string> = {
        page: sensorPage.toString(),
        limit: "10"
      };

      if (sensorSearch.trim()) params.search = sensorSearch.trim();
      if (filterFloor) params.floor_id = filterFloor;
      if (filterRoom) params.room_id = filterRoom;
      if (filterStatus) params.status = filterStatus;

      const res = await axios.get<{
        sensors?: Sensor[];
        pagination?: SensorPagination;
        statusCounts?: StatusCounts;
      }>("http://localhost:3000/api/backoffice/sensors", {
        ...axiosConfig,
        params
      });

      setSensors(res.data.sensors || []);
      if (res.data.pagination) {
        setSensorPagination(res.data.pagination);
      }
      if (res.data.statusCounts) {
        setStatusCounts(res.data.statusCounts);
      }
    } catch (err: unknown) {
      console.error("Error fetching sensors:", err);
      if (axios.isAxiosError(err)) {
        setErrorMsg(err.response?.data?.message || "Erreur récupération des capteurs");
      } else {
        setErrorMsg("Erreur récupération des capteurs");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSensor = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!newSensorAddress.trim()) {
      setErrorMsg("L'adresse source du capteur est requise");
      return;
    }

    try {
      await axios.post(
        "http://localhost:3000/api/backoffice/sensors",
        {
          source_adress: newSensorAddress.trim(),
          room_id: newSensorRoom || null
        },
        axiosConfig
      );

      setSuccessMsg("Capteur créé avec succès ✅");
      setNewSensorAddress("");
      setNewSensorRoom("");
      await fetchSensors();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setErrorMsg(err.response?.data?.message || "Erreur création capteur");
      } else {
        setErrorMsg("Erreur création capteur");
      }
    }
  };

  const handleChangeSensorRoom = async (sensorAddress: string, roomId: string) => {
    try {
      setLoadingActions(prev => ({ ...prev, [`sensor-${sensorAddress}`]: 'room' }));

      await axios.put(
        `http://localhost:3000/api/backoffice/sensors/${sensorAddress}/room`,
        { room_id: roomId || null },
        axiosConfig
      );

      setSuccessMsg("Salle du capteur mise à jour ✅");
      await fetchSensors();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setErrorMsg(err.response?.data?.message || "Erreur changement salle capteur");
      } else {
        setErrorMsg("Erreur changement salle capteur");
      }
    } finally {
      setLoadingActions(prev => {
        const newState = { ...prev };
        delete newState[`sensor-${sensorAddress}`];
        return newState;
      });
    }
  };

  const handleDeleteSensor = async (address: string) => {
    try {
      const confirmDelete = window.confirm(
        `⚠️ Supprimer le capteur "${address}" ?\n\nATTENTION: Toutes les mesures historiques seront également supprimées !`
      );
      if (!confirmDelete) return;

      setLoadingActions(prev => ({ ...prev, [`sensor-${address}`]: 'delete' }));

      await axios.delete(`http://localhost:3000/api/backoffice/sensors/${address}`, axiosConfig);

      setSuccessMsg(`Capteur "${address}" supprimé ✅`);
      await fetchSensors();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setErrorMsg(err.response?.data?.message || "Erreur suppression capteur");
      } else {
        setErrorMsg("Erreur suppression capteur");
      }
    } finally {
      setLoadingActions(prev => {
        const newState = { ...prev };
        delete newState[`sensor-${address}`];
        return newState;
      });
    }
  };

  const getStatusColor = (status?: SensorStatus) => {
    switch (status) {
      case 'online': return '#28a745';
      case 'warning': return '#ffc107';
      case 'offline': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const getStatusLabel = (status?: SensorStatus) => {
    switch (status) {
      case 'online': return 'En ligne';
      case 'warning': return 'Attention';
      case 'offline': return 'Hors ligne';
      default: return 'Inconnu';
    }
  };

  const handleSensorPreviousPage = () => {
    if (sensorPagination.hasPrev) {
      setSensorPage(prev => Math.max(1, prev - 1));
    }
  };

  const handleSensorNextPage = () => {
    if (sensorPagination.hasNext) {
      setSensorPage(prev => prev + 1);
    }
  };

  return (
    <div className="tab-content">
      <h2>📡 Gestion des capteurs</h2>

      {/* Statistiques des capteurs */}
      <div className="sensors-stats">
        <div className="stat-card">
          <div className="stat-value">{statusCounts.online}</div>
          <div className="stat-label" style={{color: getStatusColor('online')}}>En ligne</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{statusCounts.warning}</div>
          <div className="stat-label" style={{color: getStatusColor('warning')}}>Attention</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{statusCounts.offline}</div>
          <div className="stat-label" style={{color: getStatusColor('offline')}}>Hors ligne</div>
        </div>
      </div>

      {/* Filtres capteurs */}
      <div className="filters">
        <input
          type="text"
          placeholder="Rechercher par adresse..."
          value={sensorSearch}
          onChange={(e) => {
            setSensorSearch(e.target.value);
            setSensorPage(1);
          }}
        />
        <select
          value={filterFloor}
          onChange={(e) => {
            setFilterFloor(e.target.value);
            setFilterRoom("");
            setSensorPage(1);
          }}
        >
          <option value="">Tous les étages</option>
          {floors.map((floor) => (
            <option key={floor.id} value={floor.id}>
              {floor.name}
            </option>
          ))}
        </select>
        <select
          value={filterRoom}
          onChange={(e) => {
            setFilterRoom(e.target.value);
            setSensorPage(1);
          }}
        >
          <option value="">Toutes les salles</option>
          {rooms
            .filter(room => !filterFloor || room.floor_id.toString() === filterFloor)
            .map((room) => (
              <option key={room.id} value={room.id}>
                {room.name} ({room.floor?.name})
              </option>
            ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => {
            setFilterStatus(e.target.value);
            setSensorPage(1);
          }}
        >
          <option value="">Tous les statuts</option>
          <option value="online">En ligne</option>
          <option value="warning">Attention</option>
          <option value="offline">Hors ligne</option>
        </select>
      </div>

      {/* Statistiques capteurs */}
      {sensorPagination.totalSensors > 0 && (
        <div className="stats">
          <p>Total: {sensorPagination.totalSensors} capteurs | Page {sensorPagination.currentPage} sur {sensorPagination.totalPages}</p>
        </div>
      )}

      {/* Tableau des capteurs */}
      {loading ? (
        <div className="loading"><p>Chargement...</p></div>
      ) : (
        <table className="sensors-table">
          <thead>
            <tr>
              <th>Adresse</th>
              <th>Statut</th>
              <th>Salle</th>
              <th>Étage</th>
              <th>Dernière activité</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {sensors.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  {sensorSearch || filterFloor || filterRoom || filterStatus
                    ? "Aucun capteur ne correspond aux critères de recherche"
                    : "Aucun capteur trouvé"}
                </td>
              </tr>
            ) : (
              sensors.map((sensor) => (
                <tr key={sensor.source_adress}>
                  <td className="sensor-address">{sensor.source_adress}</td>
                  <td>
                    <span
                      className="status-badge"
                      style={{
                        backgroundColor: getStatusColor(sensor.status),
                        color: 'white',
                        padding: '4px 8px',
                        borderRadius: '12px',
                        fontSize: '12px'
                      }}
                    >
                      {getStatusLabel(sensor.status)}
                    </span>
                  </td>
                  <td>
                    <select
                      value={sensor.room_id ?? ''}
                      onChange={(e) => handleChangeSensorRoom(sensor.source_adress, e.target.value)}
                      className="room-select"
                      disabled={loadingActions[`sensor-${sensor.source_adress}`] === 'room'}
                    >
                      <option value="">Non assigné</option>
                      {rooms.map((room) => (
                        <option key={room.id} value={room.id}>
                          {room.name} ({room.floor?.name})
                        </option>
                      ))}
                    </select>
                    {loadingActions[`sensor-${sensor.source_adress}`] === 'room' &&
                      <span className="loading-indicator">⏳</span>}
                  </td>
                  <td>{sensor.room?.floor?.name || '-'}</td>
                  <td>
                    {sensor.lastSeen
                      ? new Date(sensor.lastSeen).toLocaleString('fr-FR')
                      : 'Jamais'
                    }
                  </td>
                  <td className="actions-cell">
                    <button
                      onClick={() => handleDeleteSensor(sensor.source_adress)}
                      className="btn-delete"
                      title="Supprimer le capteur"
                      disabled={loadingActions[`sensor-${sensor.source_adress}`] === 'delete'}
                    >
                      {loadingActions[`sensor-${sensor.source_adress}`] === 'delete' ? '⏳' : '🗑️'} Supprimer
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}

      {/* Pagination capteurs */}
      {sensorPagination.totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={handleSensorPreviousPage}
            disabled={!sensorPagination.hasPrev}
            className={!sensorPagination.hasPrev ? 'disabled' : ''}
          >
            ⬅️ Précédent
          </button>
          <span className="page-info">
            Page {sensorPagination.currentPage} sur {sensorPagination.totalPages}
          </span>
          <button
            onClick={handleSensorNextPage}
            disabled={!sensorPagination.hasNext}
            className={!sensorPagination.hasNext ? 'disabled' : ''}
          >
            Suivant ➡️
          </button>
        </div>
      )}

      {/* Formulaire création capteur */}
      <div className="create-section">
        <h3>➕ Créer un capteur</h3>
        <form className="create-form" onSubmit={handleCreateSensor}>
          <div className="form-group">
            <input
              type="text"
              placeholder="Adresse source du capteur (ex: SENSOR_001)"
              value={newSensorAddress}
              onChange={(e) => setNewSensorAddress(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <select
              value={newSensorRoom}
              onChange={(e) => setNewSensorRoom(e.target.value)}
            >
              <option value="">Non assigné à une salle</option>
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name} ({room.floor?.name})
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-create">
            Créer le capteur
          </button>
        </form>
      </div>
    </div>
  );
}