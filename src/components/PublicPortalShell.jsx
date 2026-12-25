import { useState } from "react";
import { Link } from "react-router-dom";
import headerPill from "../assets/figma/header_pill.png";
import iotLogo from "../assets/figma/iot_club_logo.png";
import { SocialChannelRow } from "./MembershipInfo";
import { useAuth } from "../lib/authStore";
import "../styles/PortalSubpages.css";

const CURRENT_YEAR = new Date().getFullYear();

const SUBPAGE_LINKS = [
  { id: "projects", label: "Projects", to: "/projects" },
  { id: "events", label: "Events", to: "/events" },
  { id: "hackathons", label: "Hackathons", to: "/hackathons" },
];

export default function PublicPortalShell({
  activeRoute,
  eyebrow,
  title,
  subtitle,
  heroTone = "blue",
  heroAction = null,
  children,
}) {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const rightCta = user
    ? { label: "DASHBOARD", to: "/dashboard" }
    : activeRoute === "join"
      ? { label: "SIGN IN", to: "/login" }
      : { label: "JOIN", to: "/join" };

  return (
    <div className="portal-subpage">
      <a href="#public-main" className="skip-link visually-hidden">
        Skip to main content
      </a>

      {/* Shared Subpage Header matching iot-club-delta.vercel.app */}
      <header className="subpage-header">
        <nav className="subpage-nav" aria-label="Subpage navigation">
          <Link to="/" className="subpage-nav__logo-link" aria-label="IoT Club Home">
            <div className="subpage-nav__logo-box">
              <img src={iotLogo} alt="IoT Club" className="subpage-nav__logo-img" />
            </div>
          </Link>

          <div className="subpage-nav__pill-wrap">
            <img
              src={headerPill}
              alt=""
              className="subpage-nav__pill-bg"
              aria-hidden="true"
            />
            <ul className="subpage-nav__pill-links" role="list">
              {SUBPAGE_LINKS.map((item) => {
                const isActive = activeRoute === item.id;
                return (
                  <li key={item.id}>
                    <Link
                      to={item.to}
                      className={`subpage-nav__link ${isActive ? "is-current" : ""}`}
                      aria-current={isActive ? "page" : undefined}
                    >
                      <span>{item.label}</span>
                      <span className="subpage-nav__indicator" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="subpage-nav__actions">
            <Link to={rightCta.to} className="subpage-nav__cta">
              {rightCta.label}
            </Link>
            <button
              type="button"
              className="subpage-nav__menu-btn"
              aria-label="Toggle Menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? "✕" : "☰"}
            </button>
          </div>
        </nav>

        {menuOpen && (
          <div className="subpage-mobile-drawer">
            <Link to="/" onClick={() => setMenuOpen(false)}>
              Home
            </Link>
            <Link to="/projects" onClick={() => setMenuOpen(false)}>
              Projects
            </Link>
            <Link to="/events" onClick={() => setMenuOpen(false)}>
              Events
            </Link>
            <Link to="/hackathons" onClick={() => setMenuOpen(false)}>
              Hackathons
            </Link>
            <Link to="/join" onClick={() => setMenuOpen(false)}>
              Join
            </Link>
            <Link to={user ? "/dashboard" : "/login"} onClick={() => setMenuOpen(false)}>
              {user ? "Dashboard" : "Sign In"}
            </Link>
          </div>
        )}
      </header>

      {/* Hero Band (optional on /join when direct form focus is desired) */}
      {title ? (
        <section className={`subpage-hero subpage-hero--${heroTone}`}>
          <div className="subpage-container">
            {eyebrow && <span className="subpage-hero__eyebrow">{eyebrow}</span>}
            <div className="subpage-hero__row">
              <div>
                <h1 className="subpage-hero__title">{title}</h1>
                {subtitle && <p className="subpage-hero__subtitle">{subtitle}</p>}
              </div>
              {heroAction && <div className="subpage-hero__action">{heroAction}</div>}
            </div>
          </div>
        </section>
      ) : (
        <div className="subpage-top-spacer" />
      )}

      {/* Main Content */}
      <main id="public-main" tabIndex={-1} className="subpage-main">
        <div className="subpage-container">{children}</div>
      </main>

      {/* Subpage Dark Footer matching Images 3, 4, 5 */}
      <footer className="subpage-footer">
        <div className="subpage-footer__inner">
          <div>
            <p className="subpage-footer__logo">IOT CLUB</p>
            <p className="subpage-footer__tagline">IoT Club - School Of Instrumentation</p>
          </div>

          <nav className="subpage-footer__links" aria-label="Footer navigation">
            <Link to="/">Home</Link>
            <Link to="/projects">Projects</Link>
            <Link to="/events">Events</Link>
            <Link to="/hackathons">Hackathons</Link>
            <Link to="/#people">People</Link>
            <Link to="/join">Join</Link>
            <Link to={user ? "/dashboard" : "/login"}>{user ? "Dashboard" : "Sign In"}</Link>
          </nav>
        </div>

        <div className="subpage-footer__channels">
          <span className="subpage-footer__channels-label">CLUB CHANNELS</span>
          <SocialChannelRow
            rowClassName="subpage-footer__channels-row"
            btnClassName="subpage-footer__channel-btn"
          />
        </div>

        <div className="subpage-footer__bottom">
          © {CURRENT_YEAR} IoT Club - School Of Instrumentation
        </div>
      </footer>
    </div>
  );
}
