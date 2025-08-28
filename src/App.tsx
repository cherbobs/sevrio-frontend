import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';
import ProtectedRoute from './components/PrivateRoute';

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
      {/* Pages publiques SANS sidebar */}
      <Route path="/" element={<Home />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />

      {/* Pages privées AVEC sidebar (après connexion) */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <LayoutSidebar />
        </ProtectedRoute>
      }>
        <Route index element={<Dashboard />} /> {/* Route par défaut sur /dashboard */}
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