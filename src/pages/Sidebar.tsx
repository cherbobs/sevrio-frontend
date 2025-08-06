import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "../styles/Sidebar.scss";

import logoIcon from "../assets/serenity.svg";
import dashboardIcon from "../assets/icon_board.svg";
import graphIcon from "../assets/icon_graphe.svg";
import planIcon from "../assets/icon_plan.svg";
import loisIcon from "../assets/icon_lois.svg";
import notifIcon from "../assets/icon_notifs.svg";
import paramIcon from "../assets/icon_parametre.svg";
import aideIcon from "../assets/icon_aide.svg";
import userAvatar from "../assets/icon_avatar.svg";

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Fonction pour vérifier si un lien est actif
  interface IsActiveFn {
    (path: string): boolean;
  }

  const isActive: IsActiveFn = (path) => {
    if (path === "/dashboard") {
      return location.pathname === "/dashboard";
    }
    return location.pathname === path;
  };

  // Fonction de déconnexion
  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  return (
    <div className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="top-section">
        <div className="logo-container">
          <div className="logo">
            <img src={logoIcon} alt="Serenity Logo" />
            <span>Serenity</span>
          </div>

          <button 
            className="collapse-btn" 
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Développer la sidebar" : "Réduire la sidebar"}
          >
            {collapsed ? ">" : "<"}
          </button>
        </div>

        <ul className="main-menu">
          <li className={isActive("/dashboard") ? "active" : ""}>
            <Link to="/dashboard">
              <img src={dashboardIcon} alt="Dashboard" />
              <span>Tableau de bord</span>
            </Link>
          </li>
          <li className={isActive("/dashboard/graphe") ? "active" : ""}>
            <Link to="/dashboard/graphe">
              <img src={graphIcon} alt="Graphe" />
              <span>Graphe</span>
            </Link>
          </li>
          <li className={isActive("/dashboard/plans") ? "active" : ""}>
            <Link to="/dashboard/plans">
              <img src={planIcon} alt="Plans" />
              <span>Plans</span>
            </Link>
          </li>
          <li className={isActive("/dashboard/lois_rse") ? "active" : ""}>
            <Link to="/dashboard/lois_rse">
              <img src={loisIcon} alt="Lois RSE" />
              <span>Lois RSE</span>
            </Link>
          </li>
        </ul>

        <div className="menu-separator"></div>

        <ul className="bottom-menu">
          <li className={isActive("/dashboard/notifications") ? "active" : ""}>
            <Link to="/dashboard/notifications">
              <img src={notifIcon} alt="Notifications" />
              <span>Notifications</span>
            </Link>
          </li>
          <li className={isActive("/dashboard/parametres") ? "active" : ""}>
            <Link to="/dashboard/parametres">
              <img src={paramIcon} alt="Paramètres" />
              <span>Paramètres</span>
            </Link>
          </li>
          <li className={isActive("/dashboard/aide") ? "active" : ""}>
            <Link to="/dashboard/aide">
              <img src={aideIcon} alt="Aide" />
              <span>Aide</span>
            </Link>
          </li>
        </ul>
      </div>

      <div className="user-section">
        <img src={userAvatar} alt="Utilisateur" />
        <div>
          <p className="hello">Coucou,</p>
          <p className="username">Johnathan</p>
        </div>
        <button className="logout-btn" onClick={handleLogout}>
          Déconnexion
        </button>
      </div>
    </div>
  );
};

export default Sidebar;