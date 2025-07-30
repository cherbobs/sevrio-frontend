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

         <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)} >
           {collapsed ? ">" : "<"}
         </button>
        </div>

        <ul className="main-menu">
          <li>
            <img src={dashboardIcon} alt="Dashboard" />
            <Link to="/dashboard">
              <span>Tableau de bord</span>
            </Link>
          </li>
          <li>
            <img src={graphIcon} alt="Graphe" />
            <Link to="/graphe">
              <span>Graphe</span>
            </Link>
          </li>
          <li>
            <img src={planIcon} alt="Plans" />
            <Link to="/plans">
              <span>Plans</span>
            </Link>
          </li>
          <li>
            <img src={loisIcon} alt="Lois RSE" />
            <Link to="/lois_rse">
              <span>Lois RSE</span>
            </Link>
          </li>
        </ul>

        <div className="menu-separator"></div>

        <ul className="bottom-menu">
          <li>
            <img src={notifIcon} alt="Notifications" />
            <Link to="/notifications">
              <span>Notifications</span>
            </Link>
          </li>
          <li>
            <img src={paramIcon} alt="Paramètres" />
            <Link to="/parametres">
              <span>Paramètres</span>
            </Link>
          </li>
          <li>
            <img src={aideIcon} alt="Aide" />
            <Link to="/aide">
              <span>Aide</span>
            </Link>
          </li>
        </ul>
      </div>

      <div className="user-section">
        <img src={userAvatar} alt="Utilisateur" />
        <div>
          <p className="hello"> Coucou,</p>
          <p className="username"> Johnathan</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
