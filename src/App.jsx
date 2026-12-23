import { Suspense, lazy, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./lib/AuthContext";
import { useAuth } from "./lib/authStore";
import LoadingPage from "./pages/LoadingPage";
import HomePage from "./pages/HomePage";

const JoinPage = lazy(() => import("./pages/JoinPage"));
const PublicProjectsPage = lazy(() => import("./pages/PublicProjectsPage"));
const PublicProjectDetailPage = lazy(() => import("./pages/PublicProjectDetailPage"));
const PublicEventsPage = lazy(() => import("./pages/PublicEventsPage"));
const PublicEventDetailPage = lazy(() => import("./pages/PublicEventDetailPage"));
const PublicHackathonsPage = lazy(() => import("./pages/PublicHackathonsPage"));
const PublicHackathonDetailPage = lazy(() => import("./pages/PublicHackathonDetailPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const AdminDashboardPage = lazy(() => import("./pages/AdminDashboardPage"));
const MemberDashboardPage = lazy(() => import("./pages/MemberDashboardPage"));

const BYPASS_SPLASH_PREFIXES = [
  "/join",
  "/projects",
  "/events",
  "/hackathons",
  "/login",
  "/register",
  "/admin",
  "/portal",
  "/dashboard",
];

function DashboardRedirect() {
  const { user, isBootstrapping } = useAuth();
  if (isBootstrapping) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "admin" || user.role === "core") {
    return <Navigate to="/admin" replace />;
  }
  return <Navigate to="/portal" replace />;
}

function shouldBypassSplashOnEntry() {
  if (typeof window === "undefined") return false;
  const path = window.location.pathname;
  return BYPASS_SPLASH_PREFIXES.some((prefix) => path.startsWith(prefix));
}

export default function App() {
  // Loading page with PRESS START shows only when opening/refreshing `/`
  const [hasStarted, setHasStarted] = useState(shouldBypassSplashOnEntry);

  return (
    <AuthProvider>
      <BrowserRouter>
        {!hasStarted ? (
          <LoadingPage onStart={() => setHasStarted(true)} />
        ) : (
          <Suspense fallback={null}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/home" element={<Navigate to="/" replace />} />
              <Route path="/about" element={<HomePage initialSection="about" />} />
              <Route path="/people" element={<HomePage initialSection="people" />} />
              <Route path="/contacts" element={<HomePage initialSection="contacts" />} />
              <Route path="/join" element={<JoinPage />} />
              <Route path="/projects" element={<PublicProjectsPage />} />
              <Route path="/projects/:id" element={<PublicProjectDetailPage />} />
              <Route path="/events" element={<PublicEventsPage />} />
              <Route path="/events/:id" element={<PublicEventDetailPage />} />
              <Route path="/hackathons" element={<PublicHackathonsPage />} />
              <Route path="/hackathons/:id" element={<PublicHackathonDetailPage />} />
              <Route path="/login" element={<LoginPage initialMode="login" />} />
              <Route path="/register" element={<LoginPage initialMode="register" />} />
              <Route path="/portal" element={<MemberDashboardPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/dashboard" element={<DashboardRedirect />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        )}
      </BrowserRouter>
    </AuthProvider>
  );
}
