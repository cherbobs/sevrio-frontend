import { useEffect, useState } from "react";
import axios from "axios";
import type { AxiosRequestConfig } from "axios";
import "../styles/RoomsTab.scss";

interface Floor {
  id: number;
  name: string;
}

interface Room {
  id: number;
  name: string;
  floor_id: number;
  floor?: Floor;
  sensors?: unknown[];
}

interface RoomsTabProps {
  axiosConfig?: AxiosRequestConfig;
  setErrorMsg: (msg: string) => void;
  setSuccessMsg: (msg: string) => void;
}
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export default function RoomsTab({ axiosConfig, setErrorMsg, setSuccessMsg }: RoomsTabProps) {
  const [floors, setFloors] = useState<Floor[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [newRoomName, setNewRoomName] = useState("");
  const [newRoomFloor, setNewRoomFloor] = useState<string>("");
  const [loadingActions, setLoadingActions] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchRooms();
    fetchFloors();
  }, []);

  const fetchFloors = async () => {
    try {
      const res = await axios.get<{ floors?: Floor[] }>(
        `${API_BASE_URL}/api/backoffice/floors`,
        axiosConfig
      );
      setFloors(res.data.floors || []);
    } catch (err: unknown) {
      console.error("Error fetching floors:", err);
      if (axios.isAxiosError(err)) {
        setErrorMsg(err.response?.data?.message || "Erreur récupération des étages");
      } else {
        setErrorMsg("Erreur récupération des étages");
      }
    }
  };

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const params = { limit: 50 };

      const res = await axios.get<{ rooms?: Room[] }>(
        `${API_BASE_URL}/backoffice/rooms`,
        {
          ...axiosConfig,
          params,
        }
      );
      setRooms(res.data.rooms || []);
    } catch (err: unknown) {
      console.error("Error fetching rooms:", err);
      if (axios.isAxiosError(err)) {
        setErrorMsg(err.response?.data?.message || "Erreur récupération des salles");
      } else {
        setErrorMsg("Erreur récupération des salles");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!newRoomName.trim() || !newRoomFloor) {
      setErrorMsg("Le nom de la salle et l'étage sont requis");
      return;
    }

    try {
      await axios.post(
        `${API_BASE_URL}/backoffice/rooms`,
        {
          name: newRoomName.trim(),
          floor_id: parseInt(newRoomFloor, 10),
        },
        axiosConfig
      );

      setSuccessMsg("Salle créée avec succès");
      setNewRoomName("");
      setNewRoomFloor("");
      await fetchRooms();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setErrorMsg(err.response?.data?.message || "Erreur création salle");
      } else {
        setErrorMsg("Erreur création salle");
      }
    }
  };

  const handleDeleteRoom = async (id: number, name: string) => {
    try {
      const confirmDelete = window.confirm(
        `Supprimer la salle "${name}" ?\n\nATTENTION: Tous les capteurs de cette salle seront désassignés !`
      );
      if (!confirmDelete) return;

      setLoadingActions(prev => ({ ...prev, [`room-${id}`]: 'delete' }));

      await axios.delete(`${API_BASE_URL}/backoffice/rooms/${id}`, axiosConfig);

      setSuccessMsg(`Salle "${name}" supprimée`);
      await fetchRooms();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setErrorMsg(err.response?.data?.message || "Erreur suppression salle");
      } else {
        setErrorMsg("Erreur suppression salle");
      }
    } finally {
      setLoadingActions(prev => {
        const newState = { ...prev };
        delete newState[`room-${id}`];
        return newState;
      });
    }
  };

  return (
    <div className="tab-content">
      <h2>Gestion des salles</h2>

      {loading ? (
        <div className="loading"><p>Chargement...</p></div>
      ) : (
        <>
          <div className="rooms-list">
            {floors.map((floor) => (
              <div key={floor.id} className="floor-section">
                <h3 className="floor-title">{floor.name}</h3>
                <div className="rooms-grid">
                  {rooms
                    .filter(room => room.floor_id === floor.id)
                    .map((room) => (
                      <div key={room.id} className="room-card">
                        <div className="room-header">
                          <h4>{room.name}</h4>
                          <button
                            onClick={() => handleDeleteRoom(room.id, room.name)}
                            className="btn-delete-small"
                            disabled={loadingActions[`room-${room.id}`] === 'delete'}
                            title="Supprimer la salle"
                          >
                            {loadingActions[`room-${room.id}`] === 'delete'} Supprimer
                          </button>
                        </div>
                        <div className="room-stats">
                          <p>{room.sensors?.length || 0} capteur(s)</p>
                        </div>
                      </div>
                    ))}
                </div>
                {rooms.filter(room => room.floor_id === floor.id).length === 0 && (
                  <p className="no-items">Aucune salle sur cet étage</p>
                )}
              </div>
            ))}
          </div>

          <div className="create-section">
            <h3>Créer une salle</h3>
            <form className="create-form" onSubmit={handleCreateRoom}>
              <div className="form-group">
                <input
                  type="text"
                  placeholder="Nom de la salle (ex: Salle de réunion A, Bureau 101...)"
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <select
                  value={newRoomFloor}
                  onChange={(e) => setNewRoomFloor(e.target.value)}
                  required
                >
                  <option value="">Sélectionner un étage</option>
                  {floors.map((floor) => (
                    <option key={floor.id} value={floor.id}>
                      {floor.name}
                    </option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn-create">
                Créer la salle
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}