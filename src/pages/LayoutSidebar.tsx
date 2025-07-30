import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import "../styles/LayoutSidebar.scss";

const LayoutSidebar = () => {
  return (
    <div className="Sidebar">
      <Sidebar />
      <div className="main-content">
        <Outlet />
      </div>
    </div>
  );
};

export default LayoutSidebar;
