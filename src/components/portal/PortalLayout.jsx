import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import PortalIcon from "./PortalIcon";
import "../../styles/MemberDashboard.css";

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "IC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Shared accessible dark portal chrome (sticky header, account dropdown, collapsible sidebar, and notices).
 */
export default function PortalLayout({
  brandTitle,
  brandTo = "/",
  brandIcon = "chip",
  user,
  navGroups,
  activeNav,
  onSelectNav,
  menuActions = [],
  onLogout,
  notice,
  errorMsg,
  mainHeadingId,
  sidebarLabel,
  children,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const accountWrapRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const onPointerDown = (e) => {
      if (accountWrapRef.current && !accountWrapRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menuOpen]);

  const handleNavClick = (id) => {
    onSelectNav(id);
    setDrawerOpen(false);
  };

  return (
    <div className="mp-shell">
      <a href={`#${mainHeadingId}`} className="mp-skip-link">
        Skip to content
      </a>

      <header className="mp-topbar">
        <div className="mp-topbar__left">
          <button
            type="button"
            className="mp-hamburger"
            aria-label={`Toggle ${sidebarLabel.toLowerCase()}`}
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen((prev) => !prev)}
          >
            ☰
          </button>

          <Link to={brandTo} className="mp-brand">
            <span className="mp-brand__badge" aria-hidden="true">
              <PortalIcon name={brandIcon} />
            </span>
            <span>{brandTitle}</span>
          </Link>
        </div>

        <div className="mp-account-wrap" ref={accountWrapRef}>
          <button
            type="button"
            className="mp-account-trigger"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span className="mp-avatar" aria-hidden="true">
              {getInitials(user.fullName)}
            </span>
            <span className="mp-account-name">{user.fullName}</span>
            <span className="mp-role-pill">{user.role}</span>
            <span aria-hidden="true" style={{ fontSize: 11, color: "#94a3b8" }}>
              ▾
            </span>
          </button>

          {menuOpen && (
            <div className="mp-account-menu" role="menu">
              <div className="mp-account-menu__header">
                <strong>{user.fullName}</strong>
                <span>{user.email}</span>
              </div>

              {menuActions.map((action) =>
                action.to ? (
                  <Link
                    key={action.label}
                    to={action.to}
                    role="menuitem"
                    className="mp-menu-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    {action.label}
                  </Link>
                ) : (
                  <button
                    key={action.label}
                    type="button"
                    role="menuitem"
                    className="mp-menu-item"
                    onClick={() => {
                      action.onClick?.();
                      setMenuOpen(false);
                    }}
                  >
                    {action.label}
                  </button>
                )
              )}

              <button
                type="button"
                role="menuitem"
                className="mp-menu-item mp-menu-item--danger"
                onClick={onLogout}
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="mp-body">
        <div
          className={`mp-mobile-backdrop ${drawerOpen ? "is-open" : ""}`}
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />

        <aside className={`mp-sidebar ${drawerOpen ? "is-open" : ""}`} aria-label={sidebarLabel}>
          <nav aria-label={sidebarLabel}>
            {navGroups.map((group) => {
              if (!group.items.length) return null;
              return (
                <div key={group.label} style={{ marginBottom: 22 }}>
                  <p className="mp-nav-group__label">{group.label}</p>
                  <ul className="mp-nav-list">
                    {group.items.map((item) => {
                      const active = activeNav === item.id;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            className={`mp-nav-btn ${active ? "is-active" : ""}`}
                            aria-current={active ? "page" : undefined}
                            onClick={() => handleNavClick(item.id)}
                          >
                            <PortalIcon name={item.icon} />
                            <span>{item.label}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </nav>
        </aside>

        <main className="mp-main">
          {notice && (
            <p className="mp-notice" role="status" aria-live="polite">
              {notice}
            </p>
          )}
          {errorMsg && (
            <p className="mp-notice mp-notice--error" role="alert">
              {errorMsg}
            </p>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
