import { NavLink } from "react-router-dom";
import iotLogo from "../assets/iot_logo.jpg";
import { JOIN_FORM_URL } from "../constants";
import "../styles/Navbar.css";

// Pages that are not yet implemented — clicking them does nothing
const DISABLED_LINKS = new Set(["/projects", "/contacts"]);

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/projects", label: "Projects" },
  { to: "/people", label: "People" },
  { to: "/join", label: "Join", isExternal: true, href: JOIN_FORM_URL },
  { to: "/contacts", label: "Contacts" },
];

export default function Navbar() {
  return (
    <nav className="navbar" aria-label="Main navigation">
      <NavLink to="/" className="navbar__logo-link" aria-label="IoT Club Home">
        <div className="navbar__logo-box">
          <img src={iotLogo} alt="IoT Club Logo" className="navbar__logo-img" />
        </div>
      </NavLink>
      <ul className="navbar__links" role="list">
        {NAV_LINKS.map(({ to, label, isExternal, href }) => {
          if (isExternal && href) {
            return (
              <li key={to}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="navbar__link"
                >
                  {label}
                </a>
              </li>
            );
          }

          const isDisabled = DISABLED_LINKS.has(to);
          if (isDisabled) {
            return (
              <li key={to}>
                <span className="navbar__link navbar__link--disabled" aria-disabled="true">
                  {label}
                </span>
              </li>
            );
          }
          return (
            <li key={to}>
              <NavLink
                to={to}
                end
                className={({ isActive }) =>
                  isActive ? "navbar__link navbar__link--active" : "navbar__link"
                }
              >
                {label}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
