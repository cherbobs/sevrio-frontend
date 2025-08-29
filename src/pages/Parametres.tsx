import { useEffect, useState } from "react";
import axios, { AxiosError } from "axios";
import FloorsTab from "./FloorsTab";
import RoomsTab from "./RoomsTab";
import SensorsTab from "./SensorsTab";
import "../styles/Parametres.scss";

// =========================
// TYPES
// =========================

// Types pour les utilisateurs
interface User {
  id: number;
  email: string;
  role: "user" | "admin";
  created_at: string;
}

interface Role {
  value: "user" | "admin";
  label: string;
}

interface Pagination {
  currentPage: number;
  totalPages: number;
  totalUsers: number;
  hasNext: boolean;
  hasPrev: boolean;
}

interface FetchUsersParams {
  page: number;
  limit: number;
  search?: string;
  role?: "user" | "admin";
}

type UserAction = "role" | "reset" | "delete";

// =========================
// COMPONENT
// =========================

export default function Parametres() {
  // États pour les utilisateurs
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    totalPages: 1,
    totalUsers: 0,
    hasNext: false,
    hasPrev: false,
  });

  // États communs
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [activeTab, setActiveTab] = useState<"users" | "floors" | "rooms" | "sensors">("users");

  // États pour les filtres utilisateurs
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("");

  // États pour les formulaires utilisateurs
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<"user" | "admin">("user");

  // États pour les actions en cours
  const [loadingActions, setLoadingActions] = useState<Record<number, UserAction>>({});

  const token = localStorage.getItem("token");

  // Debug du token
  useEffect(() => {
    console.log("🔑 Current token:", token ? `${token.substring(0, 20)}...` : "NO TOKEN");

    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        console.log("🎫 Token payload:", payload);
        console.log("⏰ Token expires:", new Date(payload.exp * 1000));

        if (payload.exp * 1000 < Date.now()) {
          console.log("❌ Token expired!");
          setErrorMsg("Session expirée, veuillez vous reconnecter");
          localStorage.removeItem("token");
          localStorage.removeItem("userData");
        }
      } catch {
        console.log("❌ Invalid token format");
        localStorage.removeItem("token");
        localStorage.removeItem("userData");
      }
    }
  }, []);

  // Configuration axios par défaut
  const axiosConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };

  // Chargement initial selon l'onglet actif
  useEffect(() => {
    if (activeTab === "users") {
      fetchUsers();
      fetchRoles();
    }
  }, [activeTab]);

  // Mise à jour lors des changements de filtres utilisateurs
  useEffect(() => {
    if (activeTab === "users") {
      fetchUsers();
    }
  }, [page, search, filterRole]);

  // ==========================================
  // FONCTIONS UTILISATEURS
  // ==========================================

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setErrorMsg("");

      const params: FetchUsersParams = {
        page: page,
        limit: 10,
      };

      if (search.trim()) {
        params.search = search.trim();
      }
      if (filterRole && ["user", "admin"].includes(filterRole)) {
        params.role = filterRole as "user" | "admin";
      }

      const res = await axios.get<{ users: User[]; pagination: Pagination }>(
        "http://localhost:3000/api/backoffice/users",
        {
          ...axiosConfig,
          params,
        }
      );

      setUsers(res.data.users || []);
      if (res.data.pagination) {
        setPagination(res.data.pagination);
      }
    } catch (err) {
      const error = err as AxiosError<{ message?: string }>;
      if (error.response?.status === 401) {
        setErrorMsg("Session expirée, veuillez vous reconnecter");
        localStorage.removeItem("token");
        window.location.href = "/login";
      } else {
        setErrorMsg(error.response?.data?.message || "Erreur récupération des utilisateurs");
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const res = await axios.get<{ roles: Role[] }>(
        "http://localhost:3000/api/backoffice/roles",
        axiosConfig
      );
      setRoles(res.data.roles || []);
    } catch (err) {
      const error = err as AxiosError;
      console.error("Erreur récupération rôles:", error);
      if (error.response?.status !== 401) {
        console.warn("Could not fetch roles, using default ones");
        setRoles([
          { value: "user", label: "Utilisateur" },
          { value: "admin", label: "Administrateur" },
        ]);
      }
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!newEmail.trim() || !newPassword.trim()) {
      setErrorMsg("Email et mot de passe requis");
      return;
    }

    if (newPassword.length < 6) {
      setErrorMsg("Le mot de passe doit faire au moins 6 caractères");
      return;
    }

    try {
      await axios.post(
        "http://localhost:3000/api/backoffice/users",
        {
          email: newEmail.trim(),
          password: newPassword,
          role: newRole,
        },
        axiosConfig
      );

      setSuccessMsg("Utilisateur créé avec succès ✅");
      setNewEmail("");
      setNewPassword("");
      setNewRole("user");

      await fetchUsers();
    } catch (err) {
      const error = err as AxiosError<{ message?: string }>;
      setErrorMsg(error.response?.data?.message || "Erreur création utilisateur");
    }
  };

  const handleChangeRole = async (id: number, role: "user" | "admin") => {
    try {
      setErrorMsg("");
      setSuccessMsg("");

      setLoadingActions((prev) => ({ ...prev, [id]: "role" }));

      await axios.put(
        `http://localhost:3000/api/backoffice/users/${id}/role`,
        { role },
        axiosConfig
      );

      setSuccessMsg("Rôle mis à jour ✅");
      await fetchUsers();
    } catch (err) {
      const error = err as AxiosError<{ message?: string }>;
      setErrorMsg(error.response?.data?.message || "Erreur mise à jour du rôle");
    } finally {
      setLoadingActions((prev) => {
        const newState = { ...prev };
        delete newState[id];
        return newState;
      });
    }
  };

  const handleResetPassword = async (id: number) => {
    try {
      setErrorMsg("");

      const confirmReset = window.confirm("Confirmer la réinitialisation du mot de passe ?");
      if (!confirmReset) return;

      setLoadingActions((prev) => ({ ...prev, [id]: "reset" }));

      const res = await axios.post<{ temporaryPassword: string; user: { email: string } }>(
        `http://localhost:3000/api/backoffice/users/${id}/reset-password`,
        {},
        axiosConfig
      );

      const tempPassword = res.data.temporaryPassword;
      const userEmail = res.data.user.email;

      try {
        await navigator.clipboard.writeText(tempPassword);
        alert(
          `Mot de passe temporaire pour ${userEmail}: ${tempPassword}\n\n(Copié dans le presse-papier)`
        );
      } catch {
        alert(`Mot de passe temporaire pour ${userEmail}: ${tempPassword}`);
      }

      setSuccessMsg("Mot de passe réinitialisé ✅");
    } catch (err) {
      const error = err as AxiosError<{ message?: string }>;
      setErrorMsg(error.response?.data?.message || "Erreur réinitialisation mot de passe");
    } finally {
      setLoadingActions((prev) => {
        const newState = { ...prev };
        delete newState[id];
        return newState;
      });
    }
  };

  const handleDeleteUser = async (id: number, email: string) => {
    try {
      setErrorMsg("");
      setSuccessMsg("");

      const confirmDelete = window.confirm(
        `⚠️ Êtes-vous sûr de vouloir supprimer définitivement l'utilisateur "${email}" ?\n\nCette action est irréversible !`
      );

      if (!confirmDelete) return;

      setLoadingActions((prev) => ({ ...prev, [id]: "delete" }));

      await axios.delete(`http://localhost:3000/api/backoffice/users/${id}`, axiosConfig);

      setSuccessMsg(`Utilisateur "${email}" supprimé avec succès ✅`);
      await fetchUsers();
    } catch (err) {
      const error = err as AxiosError<{ message?: string }>;
      setErrorMsg(error.response?.data?.message || "Erreur suppression utilisateur");
    } finally {
      setLoadingActions((prev) => {
        const newState = { ...prev };
        delete newState[id];
        return newState;
      });
    }
  };

  // Gestion des changements de page
  const handlePreviousPage = () => {
    if (pagination.hasPrev) {
      setPage(page - 1);
    }
  };

  const handleNextPage = () => {
    if (pagination.hasNext) {
      setPage(page + 1);
    }
  };

  // Auto-clear des messages
  useEffect(() => {
    if (successMsg) {
      const timer = setTimeout(() => setSuccessMsg(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [successMsg]);

  useEffect(() => {
    if (errorMsg) {
      const timer = setTimeout(() => setErrorMsg(""), 8000);
      return () => clearTimeout(timer);
    }
  }, [errorMsg]);

  // ==========================================
  // RENDU DU COMPOSANT
  // ==========================================

  return (
    <div className="parametres-container">
      <h1>⚙️ Paramètres du système</h1>

      {errorMsg && <div className="error">{errorMsg}</div>}
      {successMsg && <div className="success">{successMsg}</div>}

      {/* Navigation par onglets */}
      <div className="tabs-navigation">
        <button
          className={`tab-button ${activeTab === "users" ? "active" : ""}`}
          onClick={() => setActiveTab("users")}
        >
          👥 Utilisateurs
        </button>
        <button
          className={`tab-button ${activeTab === "floors" ? "active" : ""}`}
          onClick={() => setActiveTab("floors")}
        >
          🏢 Étages
        </button>
        <button
          className={`tab-button ${activeTab === "rooms" ? "active" : ""}`}
          onClick={() => setActiveTab("rooms")}
        >
          🚪 Salles
        </button>
        <button
          className={`tab-button ${activeTab === "sensors" ? "active" : ""}`}
          onClick={() => setActiveTab("sensors")}
        >
          📡 Capteurs
        </button>
      </div>

      {/* ONGLET UTILISATEURS */}
      {activeTab === "users" && (
        <div className="tab-content">
          <h2>👥 Gestion des utilisateurs</h2>

          {/* Filtres utilisateurs */}
          <div className="filters">
            <input
              type="text"
              placeholder="Rechercher par email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
            <select
              value={filterRole}
              onChange={(e) => {
                setFilterRole(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Tous les rôles</option>
              <option value="user">Utilisateur</option>
              <option value="admin">Administrateur</option>
            </select>
          </div>

          {/* Statistiques utilisateurs */}
          {pagination.totalUsers > 0 && (
            <div className="stats">
              <p>
                Total: {pagination.totalUsers} utilisateurs | Page {pagination.currentPage} sur{" "}
                {pagination.totalPages}
              </p>
            </div>
          )}

          {/* Tableau des utilisateurs */}
          {loading ? (
            <div className="loading">
              <p>Chargement...</p>
            </div>
          ) : (
            <table className="users-table">
              <thead>
                <tr>
                  <th>Email</th>
                  <th>Rôle</th>
                  <th>Date création</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={4}>
                      {search || filterRole
                        ? "Aucun utilisateur ne correspond aux critères de recherche"
                        : "Aucun utilisateur trouvé"}
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u.id}>
                      <td>{u.email}</td>
                      <td>
                        <select
                          value={u.role}
                          onChange={(e) => handleChangeRole(u.id, e.target.value as "user" | "admin")}
                          className={`role-select role-${u.role}`}
                          disabled={loadingActions[u.id] === "role"}
                        >
                          {roles.map((r) => (
                            <option key={r.value} value={r.value}>
                              {r.label}
                            </option>
                          ))}
                        </select>
                        {loadingActions[u.id] === "role" && (
                          <span className="loading-indicator">⏳</span>
                        )}
                      </td>
                      <td>{new Date(u.created_at).toLocaleDateString("fr-FR")}</td>
                      <td className="actions-cell">
                        <button
                          onClick={() => handleResetPassword(u.id)}
                          className="btn-reset"
                          title="Réinitialiser le mot de passe"
                          disabled={loadingActions[u.id] === "reset"}
                        >
                          {loadingActions[u.id] === "reset" ? "⏳" : "🔑"} Reset
                        </button>

                        <button
                          onClick={() => handleDeleteUser(u.id, u.email)}
                          className="btn-delete"
                          title="Supprimer l'utilisateur"
                          disabled={loadingActions[u.id] === "delete"}
                        >
                          {loadingActions[u.id] === "delete" ? "⏳" : "🗑️"} Supprimer
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {/* Pagination utilisateurs */}
          {pagination.totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={handlePreviousPage}
                disabled={!pagination.hasPrev}
                className={!pagination.hasPrev ? "disabled" : ""}
              >
                ⬅️ Précédent
              </button>
              <span className="page-info">
                Page {pagination.currentPage} sur {pagination.totalPages}
              </span>
              <button
                onClick={handleNextPage}
                disabled={!pagination.hasNext}
                className={!pagination.hasNext ? "disabled" : ""}
              >
                Suivant ➡️
              </button>
            </div>
          )}

          {/* Formulaire création utilisateur */}
          <div className="create-user-section">
            <h3>➕ Créer un utilisateur</h3>
            <form className="create-user-form" onSubmit={handleCreateUser}>
              <div className="form-group">
                <input
                  type="email"
                  placeholder="Email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <input
                  type="password"
                  placeholder="Mot de passe (min. 6 caractères)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={6}
                />
              </div>
              <div className="form-group">
                <select value={newRole} onChange={(e) => setNewRole(e.target.value as "user" | "admin")} required>
                  {roles.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn-create">
                Créer l'utilisateur
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ONGLETS IMPORTÉS */}
      {activeTab === "floors" && (
        <FloorsTab axiosConfig={axiosConfig} setErrorMsg={setErrorMsg} setSuccessMsg={setSuccessMsg} />
      )}

      {activeTab === "rooms" && (
        <RoomsTab axiosConfig={axiosConfig} setErrorMsg={setErrorMsg} setSuccessMsg={setSuccessMsg} />
      )}

      {activeTab === "sensors" && (
        <SensorsTab axiosConfig={axiosConfig} setErrorMsg={setErrorMsg} setSuccessMsg={setSuccessMsg} />
      )}
    </div>
  );
}
