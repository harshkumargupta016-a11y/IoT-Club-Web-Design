import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { apiRequest } from "../lib/apiClient";
import { BUNDLED_IMAGE_MAP, resolvePortalImage } from "../lib/assetMap";
import { useAuth } from "../lib/authStore";
import { INTEREST_CATEGORIES } from "../constants";
import "../styles/MemberDashboard.css";

const NAV_GROUPS = [
  {
    label: "ACTIVITIES",
    items: [
      { id: "events", label: "Events", icon: "calendar" },
      { id: "registrations", label: "My Registrations", icon: "layers" },
      { id: "attendance", label: "My Attendance", icon: "check" },
      { id: "hackathons", label: "Hackathons", icon: "terminal" },
    ],
  },
  {
    label: "CLUB & GROWTH",
    items: [
      { id: "projects", label: "Projects", icon: "cube" },
      { id: "leaderboard", label: "Points & Leaderboard", icon: "award" },
      { id: "skills", label: "Skills", icon: "sparkles" },
      { id: "inbox", label: "Announcements & Inbox", icon: "megaphone" },
    ],
  },
];

const SUGGESTED_SKILLS = [
  "ESP32 & FreeRTOS",
  "Embedded C / C++",
  "KiCad PCB Layout",
  "MQTT & Telemetry",
  "TinyML / Edge Impulse",
  "Arduino & Sensors",
  "ROS2 / Robotics",
  "Oscilloscope & DAQ",
];

function NavIcon({ name }) {
  const props = {
    width: 16,
    height: 16,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };
  switch (name) {
    case "calendar":
      return (
        <svg {...props}>
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      );
    case "layers":
      return (
        <svg {...props}>
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 17 12 22 22 17" />
          <polyline points="2 12 12 17 22 12" />
        </svg>
      );
    case "check":
      return (
        <svg {...props}>
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case "terminal":
      return (
        <svg {...props}>
          <polyline points="4 17 10 11 4 5" />
          <line x1="12" y1="19" x2="20" y2="19" />
        </svg>
      );
    case "cube":
      return (
        <svg {...props}>
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        </svg>
      );
    case "award":
      return (
        <svg {...props}>
          <circle cx="12" cy="8" r="6" />
          <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
        </svg>
      );
    case "sparkles":
      return (
        <svg {...props}>
          <path d="M12 3l1.9 5.8L20 10.5l-6.1 1.7L12 18l-1.9-5.8L4 10.5l6.1-1.7L12 3z" />
        </svg>
      );
    case "megaphone":
      return (
        <svg {...props}>
          <path d="M3 11v2a2 2 0 0 0 2 2h2l5 4V5L7 9H5a2 2 0 0 0-2 2z" />
          <path d="M16 9a5 5 0 0 1 0 6" />
        </svg>
      );
    case "pin":
      return (
        <svg {...props} width="14" height="14">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      );
    case "users":
      return (
        <svg {...props} width="14" height="14">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    default:
      return null;
  }
}

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatEventMonth(month) {
  const map = {
    JAN: "Jan",
    FEB: "Feb",
    MAR: "Mar",
    APR: "Apr",
    MAY: "May",
    JUN: "Jun",
    JUL: "Jul",
    AUG: "Aug",
    SEP: "Sep",
    OCT: "Oct",
    NOV: "Nov",
    DEC: "Dec",
  };
  return map[String(month || "").toUpperCase()] || month || "Oct";
}

function formatModeLabel(mode) {
  if (mode === "online") return "Online";
  if (mode === "hybrid") return "Hybrid";
  return "In Person";
}

export default function MemberDashboardPage() {
  const { user, isBootstrapping, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [activeNav, setActiveNav] = useState("events");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const accountWrapRef = useRef(null);
  const detailDialogRef = useRef(null);

  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [hackathons, setHackathons] = useState([]);
  const [projects, setProjects] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [inboxData, setInboxData] = useState({ announcements: [], messages: [] });

  const [searchEvents, setSearchEvents] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchProjects, setSearchProjects] = useState("");

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [notice, setNotice] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [busyAction, setBusyAction] = useState(false);

  // Project submission form
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [newProject, setNewProject] = useState({
    title: "",
    category: "EMBEDDED & IOT",
    summary: "",
    level: "ENTRY-LEVEL",
    guideUrl: "",
  });

  // Skills & profile form (null means derive directly from current user profile)
  const [skillInput, setSkillInput] = useState("");
  const [skillsDraft, setSkillsDraft] = useState(null);
  const [trackDraft, setTrackDraft] = useState(null);
  const [bioDraft, setBioDraft] = useState(null);

  const skillsList = skillsDraft ?? (Array.isArray(user?.skills) ? user.skills : []);
  const trackInput = trackDraft ?? (user?.track || INTEREST_CATEGORIES[0]);
  const bioInput = bioDraft ?? (user?.bio || "");

  const applyPortalSnapshot = useCallback(([evRes, regRes, hkRes, prRes, lbRes, inboxRes]) => {
    setEvents(evRes.data || []);
    setRegistrations(regRes.data || []);
    setHackathons(hkRes.data || []);
    setProjects(prRes.data || []);
    setLeaderboard(lbRes.data || []);
    setInboxData(inboxRes.data || { announcements: [], messages: [] });
  }, []);

  const loadPortalData = useCallback(async () => {
    try {
      const results = await Promise.all([
        apiRequest("/events"),
        apiRequest("/events/my/registrations"),
        apiRequest("/hackathons"),
        apiRequest("/projects"),
        apiRequest("/users/leaderboard"),
        apiRequest("/membership/inbox"),
      ]);
      applyPortalSnapshot(results);
    } catch (err) {
      setErrorMsg(err?.message || "Failed to load portal data.");
    }
  }, [applyPortalSnapshot]);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    Promise.all([
      apiRequest("/events"),
      apiRequest("/events/my/registrations"),
      apiRequest("/hackathons"),
      apiRequest("/projects"),
      apiRequest("/users/leaderboard"),
      apiRequest("/membership/inbox"),
    ])
      .then((results) => {
        if (active) applyPortalSnapshot(results);
      })
      .catch((err) => {
        if (active) setErrorMsg(err?.message || "Failed to load portal data.");
      });
    return () => {
      active = false;
    };
  }, [user, applyPortalSnapshot]);

  // Close account dropdown on outside click or Escape
  useEffect(() => {
    if (!menuOpen) return;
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

  // Manage native <dialog> visibility
  useEffect(() => {
    const dialog = detailDialogRef.current;
    if (!dialog) return;
    if (selectedEvent && !dialog.open) {
      dialog.showModal();
    } else if (!selectedEvent && dialog.open) {
      dialog.close();
    }
  }, [selectedEvent]);

  const registeredEventIds = useMemo(
    () => new Set(registrations.map((r) => r.eventId)),
    [registrations]
  );

  const filteredEvents = useMemo(() => {
    const query = searchEvents.trim().toLowerCase();
    return events.filter((ev) => {
      if (typeFilter !== "all" && ev.type !== typeFilter) return false;
      const isCompleted = ev.status === "completed" || ev.eventGroup === "past";
      if (statusFilter === "upcoming" && isCompleted) return false;
      if (statusFilter === "completed" && !isCompleted) return false;
      if (query) {
        const hay = `${ev.title} ${ev.description || ev.desc || ""} ${ev.venue || ""}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [events, searchEvents, typeFilter, statusFilter]);

  const filteredProjects = useMemo(() => {
    const query = searchProjects.trim().toLowerCase();
    return projects.filter((pr) => {
      if (!query) return true;
      return `${pr.title} ${pr.category} ${pr.summary}`.toLowerCase().includes(query);
    });
  }, [projects, searchProjects]);

  if (!isBootstrapping && !user) {
    return <Navigate to="/login" replace />;
  }
  if (isBootstrapping) {
    return (
      <div className="mp-shell" style={{ placeItems: "center" }}>
        <p className="mp-subtitle">Restoring IoT Club portal session...</p>
      </div>
    );
  }

  const handleRegisterEvent = async (ev) => {
    setNotice("");
    setErrorMsg("");
    setBusyAction(true);
    try {
      await apiRequest(`/events/${encodeURIComponent(ev.id)}/participate`, {
        method: "POST",
        body: { fullName: user.fullName, email: user.email },
      });
      await loadPortalData();
      setNotice(`Registered for ${ev.title}.`);
      setSelectedEvent(null);
    } catch (err) {
      setErrorMsg(err?.message || "Could not register for this event.");
    } finally {
      setBusyAction(false);
    }
  };

  const handleCancelEvent = async (eventId, title) => {
    setNotice("");
    setErrorMsg("");
    setBusyAction(true);
    try {
      await apiRequest(`/events/${encodeURIComponent(eventId)}/participate`, {
        method: "DELETE",
      });
      await loadPortalData();
      setNotice(`Cancelled registration for ${title || "event"}.`);
      setSelectedEvent(null);
    } catch (err) {
      setErrorMsg(err?.message || "Could not cancel registration.");
    } finally {
      setBusyAction(false);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setNotice("");
    setErrorMsg("");
    setBusyAction(true);
    try {
      await apiRequest("/projects", { method: "POST", body: newProject });
      setNewProject({
        title: "",
        category: "EMBEDDED & IOT",
        summary: "",
        level: "ENTRY-LEVEL",
        guideUrl: "",
      });
      setShowProjectForm(false);
      await loadPortalData();
      setNotice("Project submitted! Core team review updates it to active.");
    } catch (err) {
      setErrorMsg(err?.message || "Project submission failed.");
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveSkills = async (e) => {
    e.preventDefault();
    setNotice("");
    setErrorMsg("");
    setBusyAction(true);
    try {
      await updateProfile({
        track: trackInput,
        bio: bioInput,
        skills: skillsList,
      });
      setSkillsDraft(null);
      setTrackDraft(null);
      setBioDraft(null);
      setNotice("Skills and engineering profile saved.");
    } catch (err) {
      setErrorMsg(err?.message || "Could not save profile.");
    } finally {
      setBusyAction(false);
    }
  };

  const addSkillTag = (raw) => {
    const clean = raw.trim();
    if (!clean || skillsList.includes(clean)) return;
    setSkillsDraft([...skillsList, clean]);
    setSkillInput("");
  };

  const handleSelectNav = (id) => {
    setActiveNav(id);
    setDrawerOpen(false);
    setNotice("");
    setErrorMsg("");
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const attendedCount = registrations.filter((r) => r.attendanceStatus === "attended").length;
  const userRankEntry = leaderboard.find((entry) => entry.id === user.id);

  return (
    <div className="mp-shell">
      <a href="#mp-main-heading" className="mp-skip-link">
        Skip to content
      </a>

      {/* Top Navigation Chrome */}
      <header className="mp-topbar">
        <div className="mp-topbar__left">
          <button
            type="button"
            className="mp-hamburger"
            aria-label="Toggle navigation menu"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen((prev) => !prev)}
          >
            ☰
          </button>

          <Link to="/" className="mp-brand">
            <span className="mp-brand__badge" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="6" y="6" width="12" height="12" rx="2" />
                <path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3" />
              </svg>
            </span>
            <span>IoT Club</span>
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
              <button
                type="button"
                role="menuitem"
                className="mp-menu-item"
                onClick={() => {
                  setActiveNav("skills");
                  setMenuOpen(false);
                }}
              >
                Profile &amp; Skills
              </button>
              {(user.role === "admin" || user.role === "core") && (
                <Link
                  to="/admin"
                  role="menuitem"
                  className="mp-menu-item"
                  onClick={() => setMenuOpen(false)}
                >
                  Open Admin Console
                </Link>
              )}
              <Link
                to="/"
                role="menuitem"
                className="mp-menu-item"
                onClick={() => setMenuOpen(false)}
              >
                Public Club Site ↗
              </Link>
              <button
                type="button"
                role="menuitem"
                className="mp-menu-item mp-menu-item--danger"
                onClick={handleLogout}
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

        {/* Left Sidebar */}
        <aside className={`mp-sidebar ${drawerOpen ? "is-open" : ""}`} aria-label="Portal Navigation">
          <nav aria-label="Member Sections">
            {NAV_GROUPS.map((group) => (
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
                          onClick={() => handleSelectNav(item.id)}
                        >
                          <NavIcon name={item.icon} />
                          <span>{item.label}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </aside>

        {/* Main Workspace */}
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

          {/* 1. EVENTS & WORKSHOPS */}
          {activeNav === "events" && (
            <>
              <div className="mp-header">
                <div>
                  <h1 id="mp-main-heading" tabIndex={-1} className="mp-title">
                    Events &amp; Workshops
                  </h1>
                  <p className="mp-subtitle">
                    Browse upcoming sessions, technical workshops, and club competitions.
                  </p>
                </div>
              </div>

              <div className="mp-filter-card" role="search">
                <label className="mp-field">
                  <span className="mp-field__label">Search events</span>
                  <input
                    type="search"
                    className="mp-input"
                    placeholder="Title, venue, topic..."
                    value={searchEvents}
                    onChange={(e) => setSearchEvents(e.target.value)}
                  />
                </label>

                <label className="mp-field">
                  <span className="mp-field__label">Type</span>
                  <select
                    className="mp-select"
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                  >
                    <option value="all">All types</option>
                    <option value="workshop">Workshop</option>
                    <option value="seminar">Seminar</option>
                    <option value="session">Session</option>
                    <option value="competition">Competition</option>
                  </select>
                </label>

                <label className="mp-field">
                  <span className="mp-field__label">Status</span>
                  <select
                    className="mp-select"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All visible</option>
                    <option value="upcoming">Upcoming</option>
                    <option value="completed">Completed</option>
                  </select>
                </label>
              </div>

              {filteredEvents.length === 0 ? (
                <div className="mp-empty">
                  <h2>No matching events</h2>
                  <p>Adjust your search filters or check back for upcoming hardware sessions.</p>
                </div>
              ) : (
                <div className="mp-cards-grid">
                  {filteredEvents.map((ev) => {
                    const isCompleted = ev.status === "completed" || ev.eventGroup === "past";
                    const isRegistered = registeredEventIds.has(ev.id);
                    const imgSrc = resolvePortalImage(
                      ev.imageUrl,
                      ev.imageKey,
                      "event_photo_1" in BUNDLED_IMAGE_MAP ? "event_photo_1" : undefined
                    );
                    return (
                      <article key={ev.id} className="mp-card">
                        <div className="mp-card__media">
                          <img src={imgSrc} alt={ev.title} loading="lazy" />
                        </div>

                        <div className="mp-badges">
                          <span className={`mp-pill ${isRegistered ? "mp-pill--success" : ""}`}>
                            {isRegistered ? "Registered" : isCompleted ? "Completed" : "Upcoming"}
                          </span>
                          <span className="mp-pill">{ev.type || "workshop"}</span>
                          <span className="mp-pill">{formatModeLabel(ev.mode)}</span>
                        </div>

                        <h2 className="mp-card__title">{ev.title}</h2>
                        <p className="mp-card__desc">{ev.description || ev.desc}</p>

                        <hr className="mp-card__divider" />

                        <div className="mp-meta-list">
                          <div className="mp-meta-row">
                            <NavIcon name="calendar" />
                            <span>
                              {ev.day} {formatEventMonth(ev.month)} 2026, 4:00 pm
                            </span>
                          </div>
                          <div className="mp-meta-row">
                            <NavIcon name="pin" />
                            <span>{ev.venue || "B Block, SOI"}</span>
                          </div>
                        </div>

                        <div className="mp-card__footer">
                          <span className="mp-meta-row">
                            <NavIcon name="users" />
                            <span>{ev.registeredCount || 0} registered</span>
                          </span>
                          <button
                            type="button"
                            className="mp-link-btn"
                            onClick={() => setSelectedEvent(ev)}
                          >
                            View Details
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* 2. MY REGISTRATIONS */}
          {activeNav === "registrations" && (
            <>
              <div className="mp-header">
                <div>
                  <h1 id="mp-main-heading" tabIndex={-1} className="mp-title">
                    My Registrations
                  </h1>
                  <p className="mp-subtitle">
                    Events and technical workshops you have RSVP&apos;d to with {user.email}.
                  </p>
                </div>
              </div>

              {registrations.length === 0 ? (
                <div className="mp-empty">
                  <h2>No active event registrations yet</h2>
                  <p>Browse upcoming sessions in the Events tab to reserve your spot.</p>
                </div>
              ) : (
                <div className="mp-cards-grid">
                  {registrations.map((reg) => (
                    <article key={reg.id} className="mp-card">
                      <div className="mp-badges">
                        <span className="mp-pill mp-pill--success">{reg.status}</span>
                        {reg.event?.type && <span className="mp-pill">{reg.event.type}</span>}
                      </div>
                      <h2 className="mp-card__title">{reg.event?.title || reg.eventTitle}</h2>
                      <p className="mp-card__desc">
                        {reg.event?.description || "Confirmed workshop seat for your club account."}
                      </p>
                      <div className="mp-meta-list">
                        <div className="mp-meta-row">
                          <NavIcon name="pin" />
                          <span>{reg.event?.venue || "SOI IoT Workbench Lab"}</span>
                        </div>
                      </div>
                      <div className="mp-card__footer">
                        <span>Registered {new Date(reg.createdAt).toLocaleDateString()}</span>
                        <button
                          type="button"
                          className="mp-btn mp-btn--danger"
                          disabled={busyAction}
                          onClick={() =>
                            handleCancelEvent(reg.eventId, reg.event?.title || reg.eventTitle)
                          }
                        >
                          Cancel RSVP
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {/* 3. MY ATTENDANCE */}
          {activeNav === "attendance" && (
            <>
              <div className="mp-header">
                <div>
                  <h1 id="mp-main-heading" tabIndex={-1} className="mp-title">
                    My Attendance
                  </h1>
                  <p className="mp-subtitle">
                    Session check-ins and verified lab participation log.
                  </p>
                </div>
              </div>

              <div className="mp-stats-grid">
                <div className="mp-stat-card">
                  <span>Events Registered</span>
                  <strong>{registrations.length}</strong>
                </div>
                <div className="mp-stat-card">
                  <span>Sessions Attended</span>
                  <strong>{attendedCount}</strong>
                </div>
                <div className="mp-stat-card">
                  <span>Membership Role</span>
                  <strong style={{ textTransform: "capitalize" }}>{user.role}</strong>
                </div>
              </div>

              <div className="mp-panel">
                <h2>Session Attendance Log</h2>
                {registrations.length === 0 ? (
                  <p className="mp-subtitle">No session attendance records recorded yet.</p>
                ) : (
                  <div className="mp-table-wrap">
                    <table className="mp-table">
                      <thead>
                        <tr>
                          <th scope="col">Session</th>
                          <th scope="col">Venue</th>
                          <th scope="col">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {registrations.map((reg) => (
                          <tr key={reg.id}>
                            <td>{reg.event?.title || reg.eventTitle}</td>
                            <td>{reg.event?.venue || "SOI Lab"}</td>
                            <td>
                              <span
                                className={`mp-pill ${
                                  reg.attendanceStatus === "attended"
                                    ? "mp-pill--success"
                                    : "mp-pill--accent"
                                }`}
                              >
                                {reg.attendanceStatus}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {/* 4. HACKATHONS */}
          {activeNav === "hackathons" && (
            <>
              <div className="mp-header">
                <div>
                  <h1 id="mp-main-heading" tabIndex={-1} className="mp-title">
                    Hackathons &amp; Build Sprints
                  </h1>
                  <p className="mp-subtitle">
                    Hardware sprints, rapid prototyping competitions, and rubric challenges.
                  </p>
                </div>
              </div>

              {hackathons.length === 0 ? (
                <div className="mp-empty">
                  <h2>No hackathons scheduled yet</h2>
                  <p>Upcoming hardware build sprints and team rules will appear here when published.</p>
                </div>
              ) : (
                <div className="mp-cards-grid">
                  {hackathons.map((hk) => (
                    <article key={hk.id} className="mp-card">
                      <div className="mp-badges">
                        <span className="mp-pill mp-pill--accent">{hk.status}</span>
                        <span className="mp-pill">
                          Team {hk.minTeamSize || 1}–{hk.maxTeamSize || 4}
                        </span>
                      </div>
                      <h2 className="mp-card__title">{hk.title}</h2>
                      <p className="mp-card__desc">{hk.description}</p>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {/* 5. PROJECTS */}
          {activeNav === "projects" && (
            <>
              <div className="mp-header">
                <div>
                  <h1 id="mp-main-heading" tabIndex={-1} className="mp-title">
                    Club Projects &amp; Starter Builds
                  </h1>
                  <p className="mp-subtitle">
                    Explore hardware kits or propose a new embedded/IoT build for lab support.
                  </p>
                </div>
                {user.role !== "participant" && (
                  <button
                    type="button"
                    className="mp-btn mp-btn--primary"
                    onClick={() => setShowProjectForm((prev) => !prev)}
                  >
                    {showProjectForm ? "Close Form" : "+ Submit Project"}
                  </button>
                )}
              </div>

              {showProjectForm && (
                <form className="mp-panel" onSubmit={handleCreateProject}>
                  <h2>Propose a Club Build</h2>
                  <div className="mp-filter-card" style={{ border: 0, padding: 0, marginBottom: 14 }}>
                    <label className="mp-field">
                      <span className="mp-field__label">Project Title *</span>
                      <input
                        className="mp-input"
                        required
                        value={newProject.title}
                        onChange={(e) => setNewProject((p) => ({ ...p, title: e.target.value }))}
                        placeholder="LoRa Environmental Telemetry Node"
                      />
                    </label>
                    <label className="mp-field">
                      <span className="mp-field__label">Category *</span>
                      <input
                        className="mp-input"
                        required
                        value={newProject.category}
                        onChange={(e) => setNewProject((p) => ({ ...p, category: e.target.value }))}
                      />
                    </label>
                    <label className="mp-field">
                      <span className="mp-field__label">Level</span>
                      <select
                        className="mp-select"
                        value={newProject.level}
                        onChange={(e) => setNewProject((p) => ({ ...p, level: e.target.value }))}
                      >
                        <option value="ENTRY-LEVEL">ENTRY-LEVEL</option>
                        <option value="INTERMEDIATE">INTERMEDIATE</option>
                        <option value="ADVANCED">ADVANCED</option>
                      </select>
                    </label>
                  </div>
                  <label className="mp-field" style={{ marginBottom: 14 }}>
                    <span className="mp-field__label">Summary *</span>
                    <textarea
                      className="mp-textarea"
                      rows={3}
                      required
                      value={newProject.summary}
                      onChange={(e) => setNewProject((p) => ({ ...p, summary: e.target.value }))}
                      placeholder="Describe sensors, firmware architecture, and lab hardware needed..."
                    />
                  </label>
                  <button type="submit" className="mp-btn mp-btn--primary" disabled={busyAction}>
                    {busyAction ? "Submitting..." : "Submit Build Proposal"}
                  </button>
                </form>
              )}

              <div className="mp-filter-card" style={{ gridTemplateColumns: "1fr" }}>
                <label className="mp-field">
                  <span className="mp-field__label">Search builds</span>
                  <input
                    type="search"
                    className="mp-input"
                    placeholder="ESP32, DAQ, MQTT, sensors..."
                    value={searchProjects}
                    onChange={(e) => setSearchProjects(e.target.value)}
                  />
                </label>
              </div>

              <div className="mp-cards-grid">
                {filteredProjects.map((pr) => (
                  <article key={pr.id} className="mp-card">
                    <div className="mp-badges">
                      <span className="mp-pill mp-pill--accent">{pr.category}</span>
                      <span className="mp-pill">{pr.level}</span>
                      <span className="mp-pill">{pr.status}</span>
                    </div>
                    <h2 className="mp-card__title">{pr.title}</h2>
                    <p className="mp-card__desc">{pr.summary}</p>
                    <div className="mp-card__footer">
                      <span>{pr.code || "STARTER KIT"}</span>
                      {pr.guideUrl && (
                        <a
                          href={pr.guideUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mp-link-btn"
                        >
                          Open Guide ↗
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

          {/* 6. POINTS & LEADERBOARD */}
          {activeNav === "leaderboard" && (
            <>
              <div className="mp-header">
                <div>
                  <h1 id="mp-main-heading" tabIndex={-1} className="mp-title">
                    Points &amp; Leaderboard
                  </h1>
                  <p className="mp-subtitle">
                    Earned from event participation (25 pts) and club hardware builds (50 pts).
                  </p>
                </div>
              </div>

              <div className="mp-stats-grid">
                <div className="mp-stat-card">
                  <span>Your Points</span>
                  <strong>{userRankEntry?.points ?? (user.role !== "participant" ? 20 : 0)}</strong>
                </div>
                <div className="mp-stat-card">
                  <span>Events Registered</span>
                  <strong>{userRankEntry?.eventsCount ?? registrations.length}</strong>
                </div>
                <div className="mp-stat-card">
                  <span>Projects Contributed</span>
                  <strong>{userRankEntry?.projectsCount ?? 0}</strong>
                </div>
              </div>

              <div className="mp-panel">
                <h2>Club Standings</h2>
                {leaderboard.length === 0 ? (
                  <p className="mp-subtitle">Standings appear as club members register and build.</p>
                ) : (
                  <div className="mp-table-wrap">
                    <table className="mp-table">
                      <thead>
                        <tr>
                          <th scope="col">Rank</th>
                          <th scope="col">Member</th>
                          <th scope="col">Track</th>
                          <th scope="col">Events</th>
                          <th scope="col">Builds</th>
                          <th scope="col">Points</th>
                        </tr>
                      </thead>
                      <tbody>
                        {leaderboard.map((entry, idx) => (
                          <tr key={entry.id}>
                            <td>#{idx + 1}</td>
                            <td>
                              {entry.fullName}{" "}
                              {entry.id === user.id && <span className="mp-pill mp-pill--accent">You</span>}
                            </td>
                            <td>{entry.track}</td>
                            <td>{entry.eventsCount}</td>
                            <td>{entry.projectsCount}</td>
                            <td>
                              <strong>{entry.points}</strong>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {/* 7. SKILLS */}
          {activeNav === "skills" && (
            <>
              <div className="mp-header">
                <div>
                  <h1 id="mp-main-heading" tabIndex={-1} className="mp-title">
                    Skills &amp; Member Profile
                  </h1>
                  <p className="mp-subtitle">
                    Keep your primary engineering track and hardware/software skillset updated.
                  </p>
                </div>
              </div>

              <form className="mp-panel" onSubmit={handleSaveSkills}>
                <div className="mp-filter-card" style={{ border: 0, padding: 0, marginBottom: 16 }}>
                  <label className="mp-field">
                    <span className="mp-field__label">Primary Track</span>
                    <select
                      className="mp-select"
                      value={trackInput}
                      onChange={(e) => setTrackDraft(e.target.value)}
                    >
                      {INTEREST_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="mp-field" style={{ gridColumn: "span 2" }}>
                    <span className="mp-field__label">Add Technical Skill</span>
                    <div style={{ display: "flex", gap: 8 }}>
                      <input
                        className="mp-input"
                        placeholder="e.g. STM32 HAL, KiCad, MQTT..."
                        value={skillInput}
                        onChange={(e) => setSkillInput(e.target.value)}
                      />
                      <button
                        type="button"
                        className="mp-btn mp-btn--ghost"
                        onClick={() => addSkillTag(skillInput)}
                      >
                        Add
                      </button>
                    </div>
                  </label>
                </div>

                <div className="mp-badges" style={{ marginBottom: 16 }}>
                  {skillsList.length === 0 ? (
                    <span className="mp-subtitle">No skills added yet — pick a suggestion below.</span>
                  ) : (
                    skillsList.map((skill) => (
                      <span key={skill} className="mp-skill-chip">
                        {skill}
                        <button
                          type="button"
                          aria-label={`Remove ${skill}`}
                          onClick={() => setSkillsDraft(skillsList.filter((s) => s !== skill))}
                        >
                          ×
                        </button>
                      </span>
                    ))
                  )}
                </div>

                <div className="mp-badges" style={{ marginBottom: 18 }}>
                  {SUGGESTED_SKILLS.filter((s) => !skillsList.includes(s)).map((s) => (
                    <button
                      key={s}
                      type="button"
                      className="mp-pill"
                      style={{ cursor: "pointer" }}
                      onClick={() => addSkillTag(s)}
                    >
                      + {s}
                    </button>
                  ))}
                </div>

                <label className="mp-field" style={{ marginBottom: 16 }}>
                  <span className="mp-field__label">Lab Bio / Current Focus</span>
                  <textarea
                    className="mp-textarea"
                    rows={3}
                    value={bioInput}
                    onChange={(e) => setBioDraft(e.target.value)}
                    placeholder="What hardware or connected systems are you building this semester?"
                  />
                </label>

                <button type="submit" className="mp-btn mp-btn--primary" disabled={busyAction}>
                  {busyAction ? "Saving..." : "Save Skills & Profile"}
                </button>
              </form>
            </>
          )}

          {/* 8. ANNOUNCEMENTS & INBOX */}
          {activeNav === "inbox" && (
            <>
              <div className="mp-header">
                <div>
                  <h1 id="mp-main-heading" tabIndex={-1} className="mp-title">
                    Announcements &amp; Inbox
                  </h1>
                  <p className="mp-subtitle">
                    Official lab notices, membership updates, and workshop schedules.
                  </p>
                </div>
              </div>

              <div className="mp-cards-grid">
                {[...(inboxData.messages || []), ...(inboxData.announcements || [])].map((item) => (
                  <article key={item.id} className="mp-card">
                    <div className="mp-badges">
                      <span className="mp-pill mp-pill--accent">{item.category}</span>
                      {item.pinned && <span className="mp-pill mp-pill--success">Pinned</span>}
                    </div>
                    <h2 className="mp-card__title">{item.title}</h2>
                    <p className="mp-card__desc">{item.body}</p>
                    <div className="mp-card__footer">
                      <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </main>
      </div>

      {/* Native Accessible Event Details Dialog */}
      <dialog
        ref={detailDialogRef}
        className="mp-dialog"
        aria-labelledby="mp-dialog-title"
        onCancel={() => setSelectedEvent(null)}
        onClick={(e) => {
          if (e.target === detailDialogRef.current) setSelectedEvent(null);
        }}
      >
        {selectedEvent && (
          <div className="mp-dialog__body">
            <div className="mp-dialog__top">
              <h2 id="mp-dialog-title">{selectedEvent.title}</h2>
              <button
                type="button"
                className="mp-btn mp-btn--ghost"
                onClick={() => setSelectedEvent(null)}
              >
                Close
              </button>
            </div>

            <div className="mp-card__media">
              <img
                src={resolvePortalImage(selectedEvent.imageUrl, selectedEvent.imageKey)}
                alt={selectedEvent.title}
              />
            </div>

            <div className="mp-badges">
              <span className="mp-pill">{selectedEvent.type}</span>
              <span className="mp-pill">{formatModeLabel(selectedEvent.mode)}</span>
              <span className="mp-pill">
                {selectedEvent.day} {formatEventMonth(selectedEvent.month)} 2026
              </span>
            </div>

            <p className="mp-card__desc">{selectedEvent.description || selectedEvent.desc}</p>

            <div className="mp-meta-row" style={{ color: "#94a3b8", fontSize: 13 }}>
              <NavIcon name="pin" />
              <span>{selectedEvent.venue || "B Block, SOI"}</span>
            </div>

            <div className="mp-card__footer" style={{ paddingTop: 6 }}>
              {selectedEvent.status === "completed" || selectedEvent.eventGroup === "past" ? (
                <span className="mp-pill">Session Completed</span>
              ) : registeredEventIds.has(selectedEvent.id) ? (
                <button
                  type="button"
                  className="mp-btn mp-btn--danger"
                  disabled={busyAction}
                  onClick={() => handleCancelEvent(selectedEvent.id, selectedEvent.title)}
                >
                  Cancel Registration
                </button>
              ) : (
                <button
                  type="button"
                  className="mp-btn mp-btn--primary"
                  disabled={busyAction}
                  onClick={() => handleRegisterEvent(selectedEvent)}
                >
                  {busyAction ? "Submitting..." : "Register for Event"}
                </button>
              )}
              <Link to={`/events/${selectedEvent.id}`} className="mp-link-btn">
                Open Public Event Page ↗
              </Link>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
