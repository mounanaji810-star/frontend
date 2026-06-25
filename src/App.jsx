import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import useAuthStore from "./store/authStore";

import AgentGuide from "./pages/agent/guide/AgentGuide";

// Auth
import Login from "./pages/auth/Login";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import ActivatePage from "./pages/auth/ActivatePage";
import ChangePassword from "./pages/auth/ChangePassword";
import RequestReset from "./pages/auth/RequestReset";


// Layouts
import AdminLayout from "./layouts/AdminLayout";
import AgentLayout from "./layouts/AgentLayout";
import TechnicienLayout from "./layouts/TechnicienLayout";

import AdminProfile from "./pages/admin/profile/AdminProfile";

// Admin Pages
import AdminDashboard from "./pages/admin/dashboard/AdminDashboard";
import AdminUsers from "./pages/admin/users/AdminUsers";
import AdminUserDetail from "./pages/admin/users/AdminUserDetail";
import AdminReclamations from "./pages/admin/reclamations/AdminReclamations";
import AdminCategories from "./pages/admin/categories/AdminCategories";
import AdminSLA from "./pages/admin/categories/AdminSLA";
import AdminWorkflow from "./pages/admin/workflow/AdminWorkflow";
import AdminNotifications from "./pages/admin/notifications/AdminNotifications";
import AdminReclamationDetail from "./pages/admin/reclamations/AdminReclamationDetail";

// Admin Assets
import AdminLogiciels     from "./pages/admin/assets/AdminLogiciels";
import AdminDepartements  from "./pages/admin/assets/AdminDepartements";
import AdminLocalisations from "./pages/admin/assets/AdminLocalisations";
import AdminMateriels from "./pages/admin/assets/AdminMateriels";
import AdminMaterielDetail from "./pages/admin/assets/AdminMaterielDetail";

// Agent Pages
import AgentDashboard from "./pages/agent/dashboard/AgentDashboard";
import AgentReclamations from "./pages/agent/reclamations/AgentReclamations";
import NewReclamation from "./pages/agent/reclamations/NewReclamation";
import ReclamationDetail from "./pages/agent/reclamations/ReclamationDetail";
import AgentMateriels     from "./pages/agent/assets/AgentMateriels";
import AgentLogiciels     from "./pages/agent/assets/AgentLogiciels";
import AgentDepartements  from "./pages/agent/assets/AgentDepartements";
import AgentLocalisations from "./pages/agent/assets/AgentLocalisations";
import AgentNotifications from "./pages/agent/notifications/AgentNotifications";
import AgentProfile from "./pages/agent/profile/AgentProfile";

// Technicien Pages
import TechnicienDashboard from "./pages/technicien/dashboard/TechnicienDashboard";
import TechnicienReclamations from "./pages/technicien/reclamations/TechnicienReclamations";
import TechnicienReclamationDetail from "./pages/technicien/reclamations/TechnicienReclamationDetail";
import TechnicienInterventions from "./pages/technicien/interventions/TechnicienInterventions";
import TechnicienProfile from "./pages/technicien/profile/TechnicienProfile";

// Errors
import NotFound from "./pages/errors/NotFound";
import Unauthorized from "./pages/errors/Unauthorized";
import ServerError from "./pages/errors/ServerError";

// ── Route Guards ──────────────────────────────────────────────
const ProtectedRoute = ({ children, roles }) => {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && user && !roles.includes(user.role))
    return <Navigate to="/unauthorized" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuthStore();
  if (isAuthenticated && user) {
    if (user.role === "ADMIN")      return <Navigate to="/admin/dashboard" replace />;
    if (user.role === "AGENT")      return <Navigate to="/agent/dashboard" replace />;
    if (user.role === "TECHNICIEN") return <Navigate to="/technicien/dashboard" replace />;
  }
  return children;
};

// ── App ───────────────────────────────────────────────────────
function App() {
  const { isAuthenticated, fetchUser } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated) fetchUser();
  }, []);

  return (
    <BrowserRouter>
      <Routes>

        {/* ── Auth ─────────────────────────── */}
        <Route path="/login"           element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
        <Route path="/reset-password"  element={<PublicRoute><ResetPassword /></PublicRoute>} />
        <Route path="/request-reset"   element={<PublicRoute><RequestReset /></PublicRoute>} />
        <Route path="/activate"        element={<ActivatePage />} />
        <Route path="/change-password" element={<ChangePassword />} />

        {/* ── Agent ────────────────────────── */}
        <Route path="/agent" element={<ProtectedRoute roles={['AGENT']}><AgentLayout /></ProtectedRoute>}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard"             element={<AgentDashboard />} />
          <Route path="reclamations"          element={<AgentReclamations />} />
          <Route path="reclamations/new"      element={<NewReclamation />} />
          <Route path="reclamations/:id/edit" element={<NewReclamation editMode />} />
          <Route path="reclamations/:id"      element={<ReclamationDetail />} />

          {/* ── Assets ── */}
          <Route path="assets"                   element={<Navigate to="assets/materiels" replace />} />
          <Route path="assets/materiels"         element={<AgentMateriels />} />
          <Route path="assets/logiciels"         element={<AgentLogiciels />} />
          <Route path="assets/departements"      element={<AgentDepartements />} />
          <Route path="assets/localisations"     element={<AgentLocalisations />} />

          <Route path="notifications"         element={<AgentNotifications />} />
          <Route path="profile"               element={<AgentProfile />} />
          <Route path="guide"                 element={<AgentGuide />} />
          <Route path="*"                     element={<Navigate to="dashboard" replace />} />
        </Route>

        {/* ── Technicien ───────────────────── */}
        <Route path="/technicien" element={<ProtectedRoute roles={['TECHNICIEN']}><TechnicienLayout /></ProtectedRoute>}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard"        element={<TechnicienDashboard />} />
          <Route path="reclamations"     element={<TechnicienReclamations />} />
          <Route path="reclamations/:id" element={<TechnicienReclamationDetail />} />
          <Route path="interventions"    element={<TechnicienInterventions />} />
          <Route path="notifications"    element={<AgentNotifications />} />
          <Route path="profile"          element={<TechnicienProfile />} />
          <Route path="*"                element={<Navigate to="dashboard" replace />} />
        </Route>

        {/* ── Admin ────────────────────────── */}
        <Route path="/admin" element={<ProtectedRoute roles={['ADMIN']}><AdminLayout /></ProtectedRoute>}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard"        element={<AdminDashboard />} />
          <Route path="users"            element={<AdminUsers />} />
          <Route path="users/:id"        element={<AdminUserDetail />} />
          <Route path="reclamations"     element={<AdminReclamations />} />
          <Route path="reclamations/:id" element={<AdminReclamationDetail />} />
          <Route path="categories"       element={<AdminCategories />} />
          <Route path="sla"              element={<AdminSLA />} />
          <Route path="workflow/*"       element={<AdminWorkflow />} />
          <Route path="profile" element={<AdminProfile />} />
          <Route path="notifications"    element={<AdminNotifications />} />
          <Route path="assets/materiels"     element={<AdminMateriels />} />
          <Route path="assets/materiels/:id" element={<AdminMaterielDetail />} />
          <Route path="assets/logiciels"     element={<AdminLogiciels />} />
          <Route path="assets/departements"  element={<AdminDepartements />} />
          <Route path="assets/localisations" element={<AdminLocalisations />} />
          <Route path="assets" element={<Navigate to="assets/materiels" replace />} />
          <Route path="*" element={<Navigate to="dashboard" replace />} />
        </Route>

        {/* ── Errors ───────────────────────── */}
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="/500"          element={<ServerError />} />

        {/* ── Default ──────────────────────── */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<NotFound />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;