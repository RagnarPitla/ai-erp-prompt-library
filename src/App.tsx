import { HashRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { SettingsProvider } from "./context/SettingsContext";
import { HomePage } from "./pages/HomePage";
import { RoleDetailPage } from "./pages/RoleDetailPage";
import { PromptManagement } from "./pages/PromptManagement";
import { AdminPanel } from "./pages/AdminPanel";
import { ConfigurationPage } from "./pages/ConfigurationPage";
import { LoginPage } from "./pages/LoginPage";
import { TodoPage } from "./pages/TodoPage";
import WorkoutPage from "./pages/WorkoutPage";
import { useEffect } from "react";

function LocationLogger() {
  const location = useLocation();

  useEffect(() => {
    console.log('[App] Current location:', location.pathname, location.hash);
  }, [location]);

  return null;
}

function App() {
  useEffect(() => {
    console.log('[App] App mounted');
    console.log('[App] Running in Power Apps:', (window as any).__IS_POWER_APPS__);
    console.log('[App] Current URL:', window.location.href);
  }, []);

  return (
    <SettingsProvider>
      <AuthProvider>
        <Router>
          <LocationLogger />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/todo" element={<TodoPage />} />
          <Route path="/configuration" element={<ConfigurationPage />} />
          <Route path="/settings" element={<ConfigurationPage />} />
          <Route path="/workout" element={<WorkoutPage />} />
          <Route path="/role/:roleId" element={<RoleDetailPage />} />
          <Route path="/admin/prompts" element={<PromptManagement />} />
          <Route path="/admin" element={<AdminPanel />} />
        </Routes>
        </Router>
      </AuthProvider>
    </SettingsProvider>
  );
}

export default App;
