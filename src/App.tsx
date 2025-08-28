import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';

import LayoutSidebar from './pages/LayoutSidebar';
import Dashboard from './pages/Dashboard';
import Graphe from './pages/Graphe';
import Plans from './pages/Plans';
import Lois_RSE from './pages/Lois_RSE';
import Notifications from './pages/Notifications';
import Parametres from './pages/Parametres';
import Aide from './pages/Aide';
import ProtectedRoute from './ProtectedRoute';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />

      {/* Toutes les pages avec la sidebar passent par LayoutSidebar */}
      <Route path="/" element={<LayoutSidebar />}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="graphe" element={<Graphe />} />
        <Route path="plans" element={<Plans />} />
        <Route path="lois_rse" element={<Lois_RSE />} />
        <Route path="aide" element={<Aide />} />
        {/* ✅ Notifications et Paramètres accessibles uniquement pour les admins */}
        <Route
          path="/notifications"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Notifications />
            </ProtectedRoute>
          }
        />
        <Route
          path="/parametres"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Parametres />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
}

export default App;
