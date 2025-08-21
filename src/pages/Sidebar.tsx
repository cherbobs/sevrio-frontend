import { useState } from "react";
import { Link } from "react-router-dom";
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
          >
            {collapsed ? ">" : "<"}
          </button>
        </div>

        <ul className="main-menu">
          <li>
            <Link to="/dashboard">
              <img src={dashboardIcon} alt="Dashboard" />
              <span>Tableau de bord</span>
            </Link>
          </li>
          <li>
            <Link to="/graphe">
              <img src={graphIcon} alt="Graphe" />
              <span>Graphe</span>
            </Link>
          </li>
          <li>
            <Link to="/plans">
              <img src={planIcon} alt="Plans" />
              <span>Plans</span>
            </Link>
          </li>
          <li>
            <Link to="/lois_rse">
              <img src={loisIcon} alt="Lois RSE" />
              <span>Lois RSE</span>
            </Link>
          </li>
        </ul>

        <div className="menu-separator"></div>

        <ul className="bottom-menu">
          <li>
            <Link to="/notifications">
              <img src={notifIcon} alt="Notifications" />
              <span>Notifications</span>
            </Link>
          </li>
          <li>
            <Link to="/parametres">
              <img src={paramIcon} alt="Paramètres" />
              <span>Paramètres</span>
            </Link>
          </li>
          <li>
            <Link to="/aide">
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
      </div>
    </div>
  );
};

export default Sidebar;
