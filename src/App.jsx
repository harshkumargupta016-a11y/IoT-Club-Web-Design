import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoadingPage from "./pages/LoadingPage";
import HomePage from "./pages/HomePage";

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
          <Route path="/about" element={<HomePage initialSection="about" />} />
          <Route path="/projects" element={<HomePage initialSection="projects" />} />
          <Route path="/events" element={<HomePage initialSection="events" />} />
          <Route path="/people" element={<HomePage initialSection="people" />} />
          <Route path="/contacts" element={<HomePage initialSection="contacts" />} />
          <Route path="/join" element={<HomePage initialSection="join" />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      )}
    </BrowserRouter>
  );
}
