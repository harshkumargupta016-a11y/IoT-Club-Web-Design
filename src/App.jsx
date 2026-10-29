import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoadingPage from "./pages/LoadingPage";
import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import PeoplePage from "./pages/PeoplePage";

export default function App() {
  // Loading page with PRESS START shows only when site is opened or refreshed
  const [hasStarted, setHasStarted] = useState(false);

  return (
    <BrowserRouter>
      {!hasStarted ? (
        <LoadingPage onStart={() => setHasStarted(true)} />
      ) : (
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/people" element={<PeoplePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      )}
    </BrowserRouter>
  );
}
