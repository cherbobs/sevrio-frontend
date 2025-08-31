import { useEffect, useState, type FormEvent } from "react";
import axios, { type AxiosRequestConfig } from "axios";
import "../styles/FloorsTab.scss";

interface Room {
  id: number;
  name: string;
  floor_id: number;
  sensors?: unknown[]; 
}

interface Floor {
  id: number;
  name: string;
  rooms?: Room[];
}

interface FloorsTabProps {
  axiosConfig?: AxiosRequestConfig;
  setErrorMsg: (msg: string) => void;
  setSuccessMsg: (msg: string) => void;
}
 const API_BASE_URL =
   import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export default function FloorsTab({ axiosConfig, setErrorMsg, setSuccessMsg }: FloorsTabProps) {
  const [floors, setFloors] = useState<Floor[]>([]);
  const [loading, setLoading] = useState(true);
  const [newFloorName, setNewFloorName] = useState("");
  const [loadingActions, setLoadingActions] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchFloors();
    
  }, []);

  const fetchFloors = async () => {
    try {
      setLoading(true);
      const res = await axios.get<{ floors?: Floor[] }>(
        `${API_BASE_URL}/backoffice/floors`,
        axiosConfig
      );
      setFloors(res.data.floors || []);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setErrorMsg(err.response?.data?.message || "Erreur récupération des étages");
      } else {
        setErrorMsg("Erreur récupération des étages");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFloor = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!newFloorName.trim()) {
      setErrorMsg("Le nom de l'étage est requis");
      return;
    }

    try {
      await axios.post(
        `${API_BASE_URL}/backoffice/floors`,
        { name: newFloorName.trim() },
        axiosConfig
      );

      setSuccessMsg("Étage créé avec succès");
      setNewFloorName("");
      await fetchFloors();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setErrorMsg(err.response?.data?.message || "Erreur création étage");
      } else {
        setErrorMsg("Erreur création étage");
      }
    }
  };

  const handleDeleteFloor = async (id: number, name: string) => {
    try {
      const confirmDelete = window.confirm(
        ` Supprimer l'étage "${name}" ?\n\nATTENTION: Tous les salles de cet étage seront également supprimées !`
      );
      if (!confirmDelete) return;

      setLoadingActions(prev => ({ ...prev, [`floor-${id}`]: 'delete' }));

      await axios.delete(
        `${API_BASE_URL}/backoffice/floors/${id}`,
        axiosConfig
      );

      setSuccessMsg(`Étage "${name}" supprimé `);
      await fetchFloors();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setErrorMsg(err.response?.data?.message || "Erreur suppression étage");
      } else {
        setErrorMsg("Erreur suppression étage");
      }
    } finally {
      setLoadingActions(prev => {
        const newState = { ...prev };
        delete newState[`floor-${id}`];
        return newState;
      });
    }
  };

  return (
    <div className="tab-content">
      <h2> Gestion des étages</h2>

      {loading ? (
        <div className="loading"><p>Chargement...</p></div>
      ) : (
        <>
          <div className="floors-grid">
            {floors.map((floor) => (
              <div key={floor.id} className="floor-card">
                <div className="floor-header">
                  <h4>{floor.name}</h4>
                  <button
                    onClick={() => handleDeleteFloor(floor.id, floor.name)}
                    className="btn-delete-small"
                    disabled={loadingActions[`floor-${floor.id}`] === 'delete'}
                    title="Supprimer l'étage"
                  >
                    {loadingActions[`floor-${floor.id}`] === 'delete' } Supprimer
                  </button>
                </div>
                <div className="floor-stats">
                  <p>{floor.rooms?.length || 0} salle(s)</p>
                  <p>{floor.rooms?.reduce((acc, room) => acc + (room.sensors?.length || 0), 0) || 0} capteur(s)</p>
                </div>
              </div>
            ))}
          </div>

          <div className="create-section">
            <h3> Créer un étage</h3>
            <form className="create-form" onSubmit={handleCreateFloor}>
              <div className="form-group">
                <input
                  type="text"
                  placeholder="Nom de l'étage (ex: Rez-de-chaussée, 1er étage...)"
                  value={newFloorName}
                  onChange={(e) => setNewFloorName(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn-create">
                Créer l'étage
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}