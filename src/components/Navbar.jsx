import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import headerPill from "../assets/figma/header_pill.png";
import buttonYellow from "../assets/figma/button_y1.png";
import "../styles/Navbar.css";

const NAV_LINKS = [
  { id: "home", label: "Home", anchor: "home" },
  { id: "projects", label: "Projects", to: "/projects" },
  { id: "events", label: "Events", to: "/events" },
  { id: "hackathons", label: "Hackathons", to: "/hackathons" },
  { id: "people", label: "People", anchor: "people" },
];

export default function Navbar() {
  const [activeId, setActiveId] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);

  // Track visible section via IntersectionObserver for cross-browser scrollspy & aria-current
  useEffect(() => {
    const sections = NAV_LINKS.map(({ anchor }) =>
      anchor ? document.getElementById(anchor) : null
    ).filter(Boolean);
    if (sections.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const handleLinkClick = useCallback((e, targetId) => {
    setMenuOpen(false);
    const el = document.getElementById(targetId);
    if (el) {
      e.preventDefault();
      setActiveId(targetId);
      const prefersReduced =
        window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", `#${targetId}`);
      }
      el.focus({ preventScroll: true });
    }
  }, []);

  return (
    <header className="site-header">
      <nav className="navbar" aria-label="Primary">
        {/* Spacer keeps center pill balanced at top without overlapping the static logo */}
        <div className="navbar__logo-spacer" aria-hidden="true" />

        <div className="navbar__pill-wrap">
          <img
            src={headerPill}
            alt=""
            className="navbar__pill-bg"
            aria-hidden="true"
            draggable={false}
          />
          <ul className="navbar__pill-links" role="list">
            {NAV_LINKS.map((item) => {
              const isCurrent = activeId === item.id;
              return (
                <li key={item.id}>
                  {item.to ? (
                    <Link
                      to={item.to}
                      className="navbar__link"
                      onClick={() => setMenuOpen(false)}
                    >
                      <span>{item.label}</span>
                      <span className="navbar__indicator" aria-hidden="true" />
                    </Link>
                  ) : (
                    <a
                      href={`#${item.anchor}`}
                      className={`navbar__link ${isCurrent ? "target-current" : ""}`}
                      aria-current={isCurrent ? "true" : "false"}
                      onClick={(e) => handleLinkClick(e, item.anchor)}
                    >
                      <span>{item.label}</span>
                      <span className="navbar__indicator" aria-hidden="true" />
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="navbar__actions">
          <Link
            to="/join"
            className="navbar__join-btn"
            onClick={() => setMenuOpen(false)}
          >
            <img
              src={buttonYellow}
              alt=""
              className="navbar__join-bg"
              aria-hidden="true"
              draggable={false}
            />
            <span className="navbar__join-label">Join</span>
          </Link>

          <button
            type="button"
            className="navbar__menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span className="navbar__menu-bars" aria-hidden="true">
              {menuOpen ? "✕" : "☰"}
            </span>
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div id="mobile-nav-drawer" className="navbar__mobile-drawer">
          <ul className="navbar__mobile-list" role="list">
            {NAV_LINKS.map((item) => {
              const isCurrent = activeId === item.id;
              return (
                <li key={item.id}>
                  {item.to ? (
                    <Link
                      to={item.to}
                      className="navbar__mobile-link"
                      onClick={() => setMenuOpen(false)}
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <a
                      href={`#${item.anchor}`}
                      className={`navbar__mobile-link ${isCurrent ? "is-active" : ""}`}
                      aria-current={isCurrent ? "true" : "false"}
                      onClick={(e) => handleLinkClick(e, item.anchor)}
                    >
                      {item.label}
                    </a>
                  )}
                </li>
              );
            })}
            <li>
              <Link
                to="/join"
                className="navbar__mobile-link"
                onClick={() => setMenuOpen(false)}
              >
                Join Club
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
