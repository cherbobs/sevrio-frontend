import { Navigate } from "react-router-dom";
import type { ReactElement } from "react";

interface ProtectedRouteProps {
  children: ReactElement;
  allowedRoles: string[];
}

const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
  const role = localStorage.getItem("role");

  if (!role || !allowedRoles.includes(role)) {
    
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;