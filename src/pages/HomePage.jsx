import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import HomeHero from "../components/HomeHero";
import AboutHero from "../components/AboutHero";
import JoinBanner from "../components/JoinBanner";
import EventsSection from "../components/EventsSection";
import PeopleGrid from "../components/PeopleGrid";
import JoinSection from "../components/JoinSection";
import { apiRequest } from "../lib/apiClient";
import "../styles/HomePage.css";

export default function HomePage({ initialSection = null }) {
  const location = useLocation();
  const [connectTarget, setConnectTarget] = useState("");
  const [portalData, setPortalData] = useState(null);

  useEffect(() => {
    let active = true;
    apiRequest("/home-config")
      .then((res) => {
        if (active && res?.data) {
          setPortalData(res.data);
        }
      })
      .catch(() => {
        // Fallback smoothly to bundled constants if backend/DB is offline
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const targetId = initialSection || (location.hash ? location.hash.slice(1) : "");
    if (!targetId) return;
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: "auto", block: "start" });
    }
  }, [initialSection, location.hash]);

  const config = portalData?.config;

  return (
    <div className="portal-page">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" tabIndex={-1} className="portal-main">
        <HomeHero hero={config?.hero} />
        <AboutHero about={config?.about} projects={portalData?.projects} />
        <JoinBanner />
        <EventsSection eventsSection={config?.eventsSection} events={portalData?.events} />
        <PeopleGrid peopleSection={config?.peopleSection} onSelectPerson={setConnectTarget} />
        <JoinSection
          connectTarget={connectTarget}
          joinSection={config?.joinSection}
          socialLinks={config?.socialLinks}
          footer={config?.footer}
        />
      </main>
    </div>
  );
}
