import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import HomeHero from "../components/HomeHero";
import AboutHero from "../components/AboutHero";
import JoinBanner from "../components/JoinBanner";
import EventsSection from "../components/EventsSection";
import PeopleGrid from "../components/PeopleGrid";
import JoinSection from "../components/JoinSection";
import "../styles/HomePage.css";

export default function HomePage({ initialSection = null }) {
  const [connectTarget, setConnectTarget] = useState("");

  useEffect(() => {
    if (!initialSection) return;
    const el = document.getElementById(initialSection);
    if (el) {
      el.scrollIntoView({ behavior: "auto", block: "start" });
    }
  }, [initialSection]);

  return (
    <div className="portal-page">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" tabIndex={-1} className="portal-main">
        <HomeHero />
        <AboutHero />
        <JoinBanner />
        <EventsSection />
        <PeopleGrid onSelectPerson={setConnectTarget} />
        <JoinSection connectTarget={connectTarget} />
      </main>
    </div>
  );
}
