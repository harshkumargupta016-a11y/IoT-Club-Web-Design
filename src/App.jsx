import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./lib/AuthContext";
import LoadingPage from "./pages/LoadingPage";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";

const PORTAL_BYPASS_SPLASH_PREFIXES = ["/login", "/register", "/admin", "/dashboard"];

function shouldBypassSplashOnEntry() {
  if (typeof window === "undefined") return false;
  const path = window.location.pathname;
  return PORTAL_BYPASS_SPLASH_PREFIXES.some((prefix) => path.startsWith(prefix));
}

export default function App() {
  // Loading page with PRESS START shows only when opening/refreshing the public portal
  const [hasStarted, setHasStarted] = useState(shouldBypassSplashOnEntry);

  return (
    <AuthProvider>
      <BrowserRouter>
        {!hasStarted ? (
          <LoadingPage onStart={() => setHasStarted(true)} />
        ) : (
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/home" element={<Navigate to="/" replace />} />
            <Route path="/about" element={<HomePage initialSection="about" />} />
            <Route path="/projects" element={<HomePage initialSection="projects" />} />
            <Route path="/events" element={<HomePage initialSection="events" />} />
            <Route path="/people" element={<HomePage initialSection="people" />} />
            <Route path="/contacts" element={<HomePage initialSection="contacts" />} />
            <Route path="/join" element={<HomePage initialSection="join" />} />
            <Route path="/login" element={<LoginPage initialMode="login" />} />
            <Route path="/register" element={<LoginPage initialMode="register" />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/dashboard" element={<AdminDashboardPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}
      </BrowserRouter>
    </AuthProvider>
  );
}
