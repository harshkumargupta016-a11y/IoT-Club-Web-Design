import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { apiRequest } from "../lib/apiClient";
import { BUNDLED_IMAGE_MAP } from "../lib/assetMap";
import { useAuth } from "../lib/authStore";
import "../styles/MemberDashboard.css";

const ADMIN_NAV_GROUPS = [
  {
    label: "OPERATIONS",
    items: [
      { id: "overview", label: "Overview", icon: "grid", roles: ["core", "admin"] },
      { id: "applications", label: "Membership & Whitelist", icon: "users", roles: ["core", "admin"] },
      { id: "events", label: "Events & RSVPs", icon: "calendar", roles: ["core", "admin"] },
      { id: "projects", label: "Projects", icon: "cube", roles: ["core", "admin"] },
      { id: "hackathons", label: "Hackathons", icon: "terminal", roles: ["core", "admin"] },
    ],
  },
  {
    label: "ADMINISTRATION",
    items: [
      { id: "cms", label: "Home & People CMS", icon: "sliders", roles: ["admin"] },
      { id: "users", label: "Users & Roles", icon: "shield", roles: ["core", "admin"] },
      { id: "logs", label: "Audit Logs", icon: "file", roles: ["admin"] },
    ],
  },
];

function AdminIcon({ name }) {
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
    case "grid":
      return (
        <svg {...props}>
          <rect x="3" y="3" width="7" height="7" />
          <rect x="14" y="3" width="7" height="7" />
          <rect x="14" y="14" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" />
        </svg>
      );
    case "users":
      return (
        <svg {...props}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "calendar":
      return (
        <svg {...props}>
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      );
    case "cube":
      return (
        <svg {...props}>
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        </svg>
      );
    case "terminal":
      return (
        <svg {...props}>
          <polyline points="4 17 10 11 4 5" />
          <line x1="12" y1="19" x2="20" y2="19" />
        </svg>
      );
    case "sliders":
      return (
        <svg {...props}>
          <line x1="4" y1="21" x2="4" y2="14" />
          <line x1="4" y1="10" x2="4" y2="3" />
          <line x1="12" y1="21" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12" y2="3" />
          <line x1="20" y1="21" x2="20" y2="16" />
          <line x1="20" y1="12" x2="20" y2="3" />
          <line x1="1" y1="14" x2="7" y2="14" />
          <line x1="9" y1="8" x2="15" y2="8" />
          <line x1="17" y1="16" x2="23" y2="16" />
        </svg>
      );
    case "shield":
      return (
        <svg {...props}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      );
    case "file":
      return (
        <svg {...props}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
      );
    default:
      return null;
  }
}

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function AdminDashboardPage() {
  const { user, isBootstrapping, logout } = useAuth();
  const navigate = useNavigate();

  const isStaff = Boolean(user && (user.role === "core" || user.role === "admin"));
  const isAdmin = Boolean(user && user.role === "admin");

  const [activeNav, setActiveNav] = useState("overview");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const accountWrapRef = useRef(null);
  const rsvpDialogRef = useRef(null);

  const [notice, setNotice] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [busyAction, setBusyAction] = useState(false);

  // Domain state
  const [applications, setApplications] = useState([]);
  const [appStatusFilter, setAppStatusFilter] = useState("all");
  const [appSearch, setAppSearch] = useState("");
  const [whitelist, setWhitelist] = useState([]);
  const [events, setEvents] = useState([]);
  const [projects, setProjects] = useState([]);
  const [hackathons, setHackathons] = useState([]);
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [homeConfig, setHomeConfig] = useState(null);
  const [selectedRsvps, setSelectedRsvps] = useState(null);

  // Forms state
  const [whitelistEmail, setWhitelistEmail] = useState("");
  const [newEvent, setNewEvent] = useState({
    title: "",
    desc: "",
    type: "workshop",
    mode: "in_person",
    day: "15",
    month: "NOV",
    eventGroup: "upcoming",
    venue: "SOI IoT Workbench Lab",
    capacity: "60",
    imageKey: "event_photo_1",
    actionLabel: "Register",
    externalUrl: "",
  });
  const [newProject, setNewProject] = useState({
    code: "PRJ-01",
    category: "HARDWARE",
    title: "",
    summary: "",
    level: "ENTRY-LEVEL",
    guideUrl: "",
    featured: false,
  });
  const [newHackathon, setNewHackathon] = useState({
    title: "",
    description: "",
    status: "registration_open",
    minTeamSize: "2",
    maxTeamSize: "4",
  });
  const [newPerson, setNewPerson] = useState({
    group: "team",
    name: "",
    role: "",
    imageKey: "member_1",
  });

  const applySnapshot = useCallback(
    ([appsRes, usersRes, evRes, prRes, hkRes, wlRes, cmsRes, logsRes]) => {
      setApplications(appsRes.data || []);
      setUsers(usersRes.data || []);
      setEvents(evRes.data || []);
      setProjects(prRes.data || []);
      setHackathons(hkRes.data || []);
      if (wlRes) setWhitelist(wlRes.data || []);
      if (cmsRes) setHomeConfig(cmsRes.data?.config || null);
      if (logsRes) setAuditLogs(logsRes.data || []);
    },
    []
  );

  const loadAdminData = useCallback(async () => {
    if (!isStaff) return;
    try {
      const baseRequests = [
        apiRequest("/membership/applications"),
        apiRequest("/users"),
        apiRequest("/events"),
        apiRequest("/projects"),
        apiRequest("/hackathons"),
      ];
      const adminRequests = isAdmin
        ? [apiRequest("/membership/whitelist"), apiRequest("/home-config"), apiRequest("/audit-logs")]
        : [Promise.resolve(null), Promise.resolve(null), Promise.resolve(null)];

      const results = await Promise.all([...baseRequests, ...adminRequests]);
      applySnapshot(results);
    } catch (err) {
      setErrorMsg(err?.message || "Failed to load admin console data.");
    }
  }, [isStaff, isAdmin, applySnapshot]);

  useEffect(() => {
    if (!isStaff) return undefined;
    let active = true;
    const baseRequests = [
      apiRequest("/membership/applications"),
      apiRequest("/users"),
      apiRequest("/events"),
      apiRequest("/projects"),
      apiRequest("/hackathons"),
    ];
    const adminRequests = isAdmin
      ? [apiRequest("/membership/whitelist"), apiRequest("/home-config"), apiRequest("/audit-logs")]
      : [Promise.resolve(null), Promise.resolve(null), Promise.resolve(null)];

    Promise.all([...baseRequests, ...adminRequests])
      .then((results) => {
        if (active) applySnapshot(results);
      })
      .catch((err) => {
        if (active) setErrorMsg(err?.message || "Failed to load admin console data.");
      });

    return () => {
      active = false;
    };
  }, [isStaff, isAdmin, applySnapshot]);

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

  useEffect(() => {
    const dialog = rsvpDialogRef.current;
    if (!dialog) return;
    if (selectedRsvps && !dialog.open) {
      dialog.showModal();
    } else if (!selectedRsvps && dialog.open) {
      dialog.close();
    }
  }, [selectedRsvps]);

  const pendingApps = useMemo(
    () => applications.filter((a) => a.status === "pending"),
    [applications]
  );

  const filteredApplications = useMemo(() => {
    const query = appSearch.trim().toLowerCase();
    return applications.filter((app) => {
      if (appStatusFilter !== "all" && app.status !== appStatusFilter) return false;
      if (query) {
        const hay = `${app.fullName} ${app.email} ${app.interestCategory} ${app.enrollmentNumber || ""}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [applications, appStatusFilter, appSearch]);

  const pendingProjectsCount = useMemo(
    () => projects.filter((p) => p.status === "pending_approval").length,
    [projects]
  );

  if (isBootstrapping) {
    return (
      <div className="mp-shell" style={{ placeItems: "center" }}>
        <p className="mp-subtitle">Restoring Admin Console session...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!isStaff) {
    return <Navigate to="/portal" replace />;
  }

  const runAdminMutation = async (fn, successMsg) => {
    setNotice("");
    setErrorMsg("");
    setBusyAction(true);
    try {
      await fn();
      if (successMsg) setNotice(successMsg);
      await loadAdminData();
    } catch (err) {
      setErrorMsg(err?.message || "Operation failed.");
    } finally {
      setBusyAction(false);
    }
  };

  const handleReviewApplication = (id, decision) =>
    runAdminMutation(
      () => apiRequest(`/membership/applications/${id}/review`, { method: "POST", body: { decision } }),
      `Application marked ${decision}${decision === "approved" ? " & approval email dispatched." : "."}`
    );

  const handleAddWhitelist = (e) => {
    e.preventDefault();
    runAdminMutation(async () => {
      await apiRequest("/membership/whitelist", {
        method: "POST",
        body: { email: whitelistEmail.trim() },
      });
      setWhitelistEmail("");
    }, "Email added to whitelist.");
  };

  const handleDeleteWhitelist = (id) =>
    runAdminMutation(
      () => apiRequest(`/membership/whitelist/${id}`, { method: "DELETE" }),
      "Whitelist entry removed."
    );

  const handleCreateEvent = (e) => {
    e.preventDefault();
    runAdminMutation(async () => {
      await apiRequest("/events", {
        method: "POST",
        body: { ...newEvent, capacity: newEvent.capacity ? Number(newEvent.capacity) : null },
      });
      setNewEvent({
        title: "",
        desc: "",
        type: "workshop",
        mode: "in_person",
        day: "15",
        month: "NOV",
        eventGroup: "upcoming",
        venue: "SOI IoT Workbench Lab",
        capacity: "60",
        imageKey: "event_photo_1",
        actionLabel: "Register",
        externalUrl: "",
      });
    }, "Event published.");
  };

  const handleDeleteEvent = (id) =>
    runAdminMutation(async () => {
      await apiRequest(`/events/${id}`, { method: "DELETE" });
      setSelectedRsvps(null);
    }, "Event deleted.");

  const handleViewRsvps = async (ev) => {
    setErrorMsg("");
    try {
      const res = await apiRequest(`/events/${ev.id}/registrations`);
      setSelectedRsvps({ title: ev.title, rows: res.data || [] });
    } catch (err) {
      setErrorMsg(err?.message || "Failed to fetch RSVPs.");
    }
  };

  const handleCreateProject = (e) => {
    e.preventDefault();
    runAdminMutation(async () => {
      await apiRequest("/projects", { method: "POST", body: newProject });
      setNewProject({
        code: "PRJ-02",
        category: "SOFTWARE",
        title: "",
        summary: "",
        level: "ENTRY-LEVEL",
        guideUrl: "",
        featured: false,
      });
    }, "Project created.");
  };

  const handleReviewProject = (id, decision) =>
    runAdminMutation(
      () => apiRequest(`/projects/${id}/review`, { method: "POST", body: { decision } }),
      `Project marked ${decision}.`
    );

  const handleDeleteProject = (id) =>
    runAdminMutation(() => apiRequest(`/projects/${id}`, { method: "DELETE" }), "Project removed.");

  const handleCreateHackathon = (e) => {
    e.preventDefault();
    runAdminMutation(async () => {
      await apiRequest("/hackathons", {
        method: "POST",
        body: {
          ...newHackathon,
          minTeamSize: Number(newHackathon.minTeamSize || 1),
          maxTeamSize: Number(newHackathon.maxTeamSize || 4),
        },
      });
      setNewHackathon({
        title: "",
        description: "",
        status: "registration_open",
        minTeamSize: "2",
        maxTeamSize: "4",
      });
    }, "Hackathon published.");
  };

  const handleDeleteHackathon = (id) =>
    runAdminMutation(
      () => apiRequest(`/hackathons/${id}`, { method: "DELETE" }),
      "Hackathon removed."
    );

  const handleSaveHomeConfig = (e) => {
    e.preventDefault();
    if (!homeConfig) return;
    runAdminMutation(
      () => apiRequest("/home-config", { method: "PUT", body: homeConfig }),
      "Home & People CMS configuration saved."
    );
  };

  const handleAddPerson = () => {
    if (!newPerson.name.trim() || !newPerson.role.trim() || !homeConfig) return;
    const people = homeConfig.peopleSection?.people || [];
    setHomeConfig({
      ...homeConfig,
      peopleSection: {
        ...homeConfig.peopleSection,
        people: [
          ...people,
          {
            id: `person-${Date.now()}`,
            group: newPerson.group,
            name: newPerson.name.trim(),
            role: newPerson.role.trim(),
            imageKey: newPerson.imageKey,
            order: people.length,
          },
        ],
      },
    });
    setNewPerson({ group: "team", name: "", role: "", imageKey: "member_1" });
  };

  const handleRemovePerson = (personId) => {
    if (!homeConfig) return;
    setHomeConfig({
      ...homeConfig,
      peopleSection: {
        ...homeConfig.peopleSection,
        people: (homeConfig.peopleSection?.people || []).filter((p) => p.id !== personId),
      },
    });
  };

  const handleUpdateUser = (id, patch) =>
    runAdminMutation(
      () => apiRequest(`/users/${id}`, { method: "PATCH", body: patch }),
      "User account updated."
    );

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const selectNav = (id) => {
    setActiveNav(id);
    setDrawerOpen(false);
    setNotice("");
    setErrorMsg("");
  };

  return (
    <div className="mp-shell">
      <a href="#admin-main-heading" className="mp-skip-link">
        Skip to content
      </a>

      {/* Top Header */}
      <header className="mp-topbar">
        <div className="mp-topbar__left">
          <button
            type="button"
            className="mp-hamburger"
            aria-label="Toggle admin sidebar"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen((prev) => !prev)}
          >
            ☰
          </button>

          <Link to="/admin" className="mp-brand">
            <span className="mp-brand__badge" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </span>
            <span>IoT Club · Admin Console</span>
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
              <Link
                to="/portal"
                role="menuitem"
                className="mp-menu-item"
                onClick={() => setMenuOpen(false)}
              >
                Member Portal View
              </Link>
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
        <aside className={`mp-sidebar ${drawerOpen ? "is-open" : ""}`} aria-label="Admin Navigation">
          <nav aria-label="Admin Sections">
            {ADMIN_NAV_GROUPS.map((group) => {
              const items = group.items.filter((item) => item.roles.includes(user.role));
              if (items.length === 0) return null;
              return (
                <div key={group.label} style={{ marginBottom: 22 }}>
                  <p className="mp-nav-group__label">{group.label}</p>
                  <ul className="mp-nav-list">
                    {items.map((item) => {
                      const active = activeNav === item.id;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            className={`mp-nav-btn ${active ? "is-active" : ""}`}
                            aria-current={active ? "page" : undefined}
                            onClick={() => selectNav(item.id)}
                          >
                            <AdminIcon name={item.icon} />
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

          {/* 1. OVERVIEW */}
          {activeNav === "overview" && (
            <>
              <div className="mp-header">
                <div>
                  <h1 id="admin-main-heading" tabIndex={-1} className="mp-title">
                    Admin Overview
                  </h1>
                  <p className="mp-subtitle">
                    Review membership requests, approve projects, manage events, and control CMS content.
                  </p>
                </div>
                <Link to="/portal" className="mp-btn mp-btn--ghost">
                  Switch to Member Portal
                </Link>
              </div>

              <div className="mp-stats-grid mp-stats-grid--4">
                <div className="mp-stat-card">
                  <span>Pending Applications</span>
                  <strong>{pendingApps.length}</strong>
                </div>
                <div className="mp-stat-card">
                  <span>Registered Users</span>
                  <strong>{users.length}</strong>
                </div>
                <div className="mp-stat-card">
                  <span>Club Events</span>
                  <strong>{events.length}</strong>
                </div>
                <div className="mp-stat-card">
                  <span>Pending Projects</span>
                  <strong>{pendingProjectsCount}</strong>
                </div>
              </div>

              <div className="mp-panel-split">
                <section className="mp-panel">
                  <h2>Pending Membership Queue ({pendingApps.length})</h2>
                  {pendingApps.length === 0 ? (
                    <p className="mp-subtitle">All applications have been reviewed.</p>
                  ) : (
                    <div className="mp-list">
                      {pendingApps.slice(0, 6).map((app) => (
                        <div key={app.id} className="mp-list-item">
                          <div>
                            <strong style={{ color: "#f8fafc" }}>{app.fullName}</strong>{" "}
                            <span className="mp-subtitle">({app.email})</span>
                            <div className="mp-subtitle">
                              {app.interestCategory} · {app.interestSubCategory}
                            </div>
                          </div>
                          {isAdmin && (
                            <div className="mp-row-actions">
                              <button
                                type="button"
                                className="mp-btn mp-btn--primary"
                                disabled={busyAction}
                                onClick={() => handleReviewApplication(app.id, "approved")}
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                className="mp-btn mp-btn--danger"
                                disabled={busyAction}
                                onClick={() => handleReviewApplication(app.id, "rejected")}
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className="mp-panel">
                  <h2>Recent Activity</h2>
                  {auditLogs.length === 0 ? (
                    <p className="mp-subtitle">No admin actions logged yet.</p>
                  ) : (
                    <div className="mp-list">
                      {auditLogs.slice(0, 6).map((log) => (
                        <div key={log.id} className="mp-list-item">
                          <div>
                            <strong style={{ color: "#93c5fd" }}>{log.action}</strong>
                            <div className="mp-subtitle">
                              {log.actorEmail} · {log.targetType}
                            </div>
                          </div>
                          <span className="mp-subtitle">
                            {new Date(log.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </>
          )}

          {/* 2. MEMBERSHIP & WHITELIST */}
          {activeNav === "applications" && (
            <>
              <div className="mp-header">
                <div>
                  <h1 id="admin-main-heading" tabIndex={-1} className="mp-title">
                    Membership Applications &amp; Whitelist
                  </h1>
                  <p className="mp-subtitle">
                    Approving an applicant whitelists their email and sends them the `/register` invite email.
                  </p>
                </div>
              </div>

              <div className="mp-filter-card" style={{ gridTemplateColumns: "1.4fr 1fr" }}>
                <label className="mp-field">
                  <span className="mp-field__label">Search applicants</span>
                  <input
                    type="search"
                    className="mp-input"
                    placeholder="Name, email, enrollment no., track..."
                    value={appSearch}
                    onChange={(e) => setAppSearch(e.target.value)}
                  />
                </label>
                <label className="mp-field">
                  <span className="mp-field__label">Status</span>
                  <select
                    className="mp-select"
                    value={appStatusFilter}
                    onChange={(e) => setAppStatusFilter(e.target.value)}
                  >
                    <option value="all">All statuses</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </label>
              </div>

              <div className="mp-panel-split">
                <section className="mp-panel">
                  <h2>Applications ({filteredApplications.length})</h2>
                  {filteredApplications.length === 0 ? (
                    <p className="mp-subtitle">No applications match the current filter.</p>
                  ) : (
                    <div className="mp-list">
                      {filteredApplications.map((app) => (
                        <div key={app.id} className="mp-list-item">
                          <div style={{ flex: "1 1 240px" }}>
                            <div className="mp-badges" style={{ marginBottom: 6 }}>
                              <strong style={{ color: "#f8fafc" }}>{app.fullName}</strong>
                              <span
                                className={`mp-pill ${
                                  app.status === "approved"
                                    ? "mp-pill--success"
                                    : app.status === "pending"
                                      ? "mp-pill--accent"
                                      : ""
                                }`}
                              >
                                {app.status}
                              </span>
                            </div>
                            <div className="mp-subtitle">{app.email}</div>
                            <div className="mp-subtitle">
                              {app.enrollmentNumber ? `${app.enrollmentNumber} · ` : ""}
                              Year {app.yearOfStudy || 1} · {app.interestCategory} —{" "}
                              {app.interestSubCategory}
                            </div>
                            {app.statement && (
                              <p className="mp-card__desc" style={{ marginTop: 6 }}>
                                “{app.statement}”
                              </p>
                            )}
                          </div>

                          {isAdmin && (
                            <div className="mp-row-actions">
                              {app.status !== "approved" && (
                                <button
                                  type="button"
                                  className="mp-btn mp-btn--primary"
                                  disabled={busyAction}
                                  onClick={() => handleReviewApplication(app.id, "approved")}
                                >
                                  Approve &amp; Email
                                </button>
                              )}
                              {app.status !== "rejected" && (
                                <button
                                  type="button"
                                  className="mp-btn mp-btn--danger"
                                  disabled={busyAction}
                                  onClick={() => handleReviewApplication(app.id, "rejected")}
                                >
                                  Reject
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {isAdmin && (
                  <section className="mp-panel">
                    <h2>Approved Member Whitelist ({whitelist.length})</h2>
                    <form
                      onSubmit={handleAddWhitelist}
                      style={{ display: "flex", gap: 8, marginBottom: 16 }}
                    >
                      <input
                        type="email"
                        className="mp-input"
                        required
                        placeholder="student@college.edu"
                        value={whitelistEmail}
                        onChange={(e) => setWhitelistEmail(e.target.value)}
                      />
                      <button type="submit" className="mp-btn mp-btn--primary" disabled={busyAction}>
                        Whitelist
                      </button>
                    </form>

                    {whitelist.length === 0 ? (
                      <p className="mp-subtitle">No whitelisted emails yet.</p>
                    ) : (
                      <div className="mp-list">
                        {whitelist.map((entry) => (
                          <div key={entry.id} className="mp-list-item">
                            <div>
                              <strong style={{ color: "#f8fafc" }}>{entry.email}</strong>
                              <div className="mp-subtitle">
                                {entry.source} · {entry.usedAt ? "Registered" : "Awaiting signup"}
                              </div>
                            </div>
                            <button
                              type="button"
                              className="mp-btn mp-btn--ghost"
                              disabled={busyAction}
                              onClick={() => handleDeleteWhitelist(entry.id)}
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                )}
              </div>
            </>
          )}

          {/* 3. EVENTS & RSVPS */}
          {activeNav === "events" && (
            <>
              <div className="mp-header">
                <div>
                  <h1 id="admin-main-heading" tabIndex={-1} className="mp-title">
                    Events &amp; RSVPs
                  </h1>
                  <p className="mp-subtitle">
                    Publish workshops synced to the public landing page and Member Portal.
                  </p>
                </div>
              </div>

              <div className="mp-panel-split">
                <form className="mp-panel" onSubmit={handleCreateEvent}>
                  <h2>Publish New Event</h2>
                  <div className="mp-list">
                    <label className="mp-field">
                      <span className="mp-field__label">Event Title *</span>
                      <input
                        className="mp-input"
                        required
                        value={newEvent.title}
                        onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                        placeholder="PCB Soldering Workshop"
                      />
                    </label>
                    <div className="mp-panel-split">
                      <label className="mp-field">
                        <span className="mp-field__label">Type</span>
                        <select
                          className="mp-select"
                          value={newEvent.type}
                          onChange={(e) => setNewEvent({ ...newEvent, type: e.target.value })}
                        >
                          <option value="workshop">Workshop</option>
                          <option value="seminar">Seminar</option>
                          <option value="session">Session</option>
                          <option value="competition">Competition</option>
                        </select>
                      </label>
                      <label className="mp-field">
                        <span className="mp-field__label">Group</span>
                        <select
                          className="mp-select"
                          value={newEvent.eventGroup}
                          onChange={(e) => setNewEvent({ ...newEvent, eventGroup: e.target.value })}
                        >
                          <option value="upcoming">Upcoming</option>
                          <option value="past">Past / Completed</option>
                        </select>
                      </label>
                    </div>
                    <div className="mp-panel-split">
                      <label className="mp-field">
                        <span className="mp-field__label">Day *</span>
                        <input
                          className="mp-input"
                          required
                          value={newEvent.day}
                          onChange={(e) => setNewEvent({ ...newEvent, day: e.target.value })}
                        />
                      </label>
                      <label className="mp-field">
                        <span className="mp-field__label">Month *</span>
                        <input
                          className="mp-input"
                          required
                          value={newEvent.month}
                          onChange={(e) => setNewEvent({ ...newEvent, month: e.target.value })}
                        />
                      </label>
                    </div>
                    <div className="mp-panel-split">
                      <label className="mp-field">
                        <span className="mp-field__label">Venue</span>
                        <input
                          className="mp-input"
                          value={newEvent.venue}
                          onChange={(e) => setNewEvent({ ...newEvent, venue: e.target.value })}
                        />
                      </label>
                      <label className="mp-field">
                        <span className="mp-field__label">Cover Asset</span>
                        <select
                          className="mp-select"
                          value={newEvent.imageKey}
                          onChange={(e) => setNewEvent({ ...newEvent, imageKey: e.target.value })}
                        >
                          {Object.keys(BUNDLED_IMAGE_MAP)
                            .filter((k) => k.startsWith("event_photo_"))
                            .map((k) => (
                              <option key={k} value={k}>
                                {k}
                              </option>
                            ))}
                        </select>
                      </label>
                    </div>
                    <label className="mp-field">
                      <span className="mp-field__label">Description *</span>
                      <textarea
                        className="mp-textarea"
                        rows={3}
                        required
                        value={newEvent.desc}
                        onChange={(e) => setNewEvent({ ...newEvent, desc: e.target.value })}
                      />
                    </label>
                    <button type="submit" className="mp-btn mp-btn--primary" disabled={busyAction}>
                      Create Event
                    </button>
                  </div>
                </form>

                <section className="mp-panel">
                  <h2>Published Events ({events.length})</h2>
                  <div className="mp-list">
                    {events.map((ev) => (
                      <div key={ev.id} className="mp-list-item">
                        <div>
                          <strong style={{ color: "#f8fafc" }}>{ev.title}</strong>
                          <div className="mp-subtitle">
                            {ev.day} {ev.month} · {ev.eventGroup.toUpperCase()} ·{" "}
                            {ev.registeredCount || 0} RSVPs
                          </div>
                        </div>
                        <div className="mp-row-actions">
                          <button
                            type="button"
                            className="mp-btn mp-btn--ghost"
                            onClick={() => handleViewRsvps(ev)}
                          >
                            RSVPs
                          </button>
                          <button
                            type="button"
                            className="mp-btn mp-btn--danger"
                            disabled={busyAction}
                            onClick={() => handleDeleteEvent(ev.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </>
          )}

          {/* 4. PROJECTS */}
          {activeNav === "projects" && (
            <>
              <div className="mp-header">
                <div>
                  <h1 id="admin-main-heading" tabIndex={-1} className="mp-title">
                    Projects &amp; Starter Builds
                  </h1>
                  <p className="mp-subtitle">Approve member build proposals or add library kits.</p>
                </div>
              </div>

              <div className="mp-panel-split">
                <form className="mp-panel" onSubmit={handleCreateProject}>
                  <h2>Add Starter Library Project</h2>
                  <div className="mp-list">
                    <div className="mp-panel-split">
                      <label className="mp-field">
                        <span className="mp-field__label">Code</span>
                        <input
                          className="mp-input"
                          value={newProject.code}
                          onChange={(e) => setNewProject({ ...newProject, code: e.target.value })}
                        />
                      </label>
                      <label className="mp-field">
                        <span className="mp-field__label">Category *</span>
                        <input
                          className="mp-input"
                          required
                          value={newProject.category}
                          onChange={(e) => setNewProject({ ...newProject, category: e.target.value })}
                        />
                      </label>
                    </div>
                    <label className="mp-field">
                      <span className="mp-field__label">Title *</span>
                      <input
                        className="mp-input"
                        required
                        value={newProject.title}
                        onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                      />
                    </label>
                    <label className="mp-field">
                      <span className="mp-field__label">Summary *</span>
                      <textarea
                        className="mp-textarea"
                        rows={3}
                        required
                        value={newProject.summary}
                        onChange={(e) => setNewProject({ ...newProject, summary: e.target.value })}
                      />
                    </label>
                    <button type="submit" className="mp-btn mp-btn--primary" disabled={busyAction}>
                      Add Project
                    </button>
                  </div>
                </form>

                <section className="mp-panel">
                  <h2>All Projects ({projects.length})</h2>
                  <div className="mp-list">
                    {projects.map((pr) => (
                      <div key={pr.id} className="mp-list-item">
                        <div>
                          <div className="mp-badges" style={{ marginBottom: 4 }}>
                            <strong style={{ color: "#f8fafc" }}>{pr.title}</strong>
                            <span className="mp-pill">{pr.status}</span>
                          </div>
                          <div className="mp-subtitle">
                            {pr.category} · {pr.level}
                          </div>
                        </div>
                        <div className="mp-row-actions">
                          {pr.status === "pending_approval" && (
                            <>
                              <button
                                type="button"
                                className="mp-btn mp-btn--primary"
                                disabled={busyAction}
                                onClick={() => handleReviewProject(pr.id, "active")}
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                className="mp-btn mp-btn--danger"
                                disabled={busyAction}
                                onClick={() => handleReviewProject(pr.id, "rejected")}
                              >
                                Reject
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            className="mp-btn mp-btn--ghost"
                            disabled={busyAction}
                            onClick={() => handleDeleteProject(pr.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </>
          )}

          {/* 5. HACKATHONS */}
          {activeNav === "hackathons" && (
            <>
              <div className="mp-header">
                <div>
                  <h1 id="admin-main-heading" tabIndex={-1} className="mp-title">
                    Hackathons Manager
                  </h1>
                  <p className="mp-subtitle">Schedule hardware sprints visible on `/hackathons` and `/portal`.</p>
                </div>
              </div>

              <div className="mp-panel-split">
                <form className="mp-panel" onSubmit={handleCreateHackathon}>
                  <h2>Publish Hackathon Sprint</h2>
                  <div className="mp-list">
                    <label className="mp-field">
                      <span className="mp-field__label">Hackathon Title *</span>
                      <input
                        className="mp-input"
                        required
                        value={newHackathon.title}
                        onChange={(e) => setNewHackathon({ ...newHackathon, title: e.target.value })}
                        placeholder="DAVV Smart Campus Makeathon 2026"
                      />
                    </label>
                    <div className="mp-panel-split">
                      <label className="mp-field">
                        <span className="mp-field__label">Min Team Size</span>
                        <input
                          type="number"
                          className="mp-input"
                          min="1"
                          value={newHackathon.minTeamSize}
                          onChange={(e) =>
                            setNewHackathon({ ...newHackathon, minTeamSize: e.target.value })
                          }
                        />
                      </label>
                      <label className="mp-field">
                        <span className="mp-field__label">Max Team Size</span>
                        <input
                          type="number"
                          className="mp-input"
                          min="1"
                          value={newHackathon.maxTeamSize}
                          onChange={(e) =>
                            setNewHackathon({ ...newHackathon, maxTeamSize: e.target.value })
                          }
                        />
                      </label>
                    </div>
                    <label className="mp-field">
                      <span className="mp-field__label">Description *</span>
                      <textarea
                        className="mp-textarea"
                        rows={3}
                        required
                        value={newHackathon.description}
                        onChange={(e) =>
                          setNewHackathon({ ...newHackathon, description: e.target.value })
                        }
                      />
                    </label>
                    <button type="submit" className="mp-btn mp-btn--primary" disabled={busyAction}>
                      Create Hackathon
                    </button>
                  </div>
                </form>

                <section className="mp-panel">
                  <h2>Scheduled Hackathons ({hackathons.length})</h2>
                  {hackathons.length === 0 ? (
                    <p className="mp-subtitle">No hackathons scheduled yet.</p>
                  ) : (
                    <div className="mp-list">
                      {hackathons.map((hk) => (
                        <div key={hk.id} className="mp-list-item">
                          <div>
                            <strong style={{ color: "#f8fafc" }}>{hk.title}</strong>
                            <div className="mp-subtitle">
                              {hk.status} · Team {hk.minTeamSize}–{hk.maxTeamSize}
                            </div>
                          </div>
                          <button
                            type="button"
                            className="mp-btn mp-btn--danger"
                            disabled={busyAction}
                            onClick={() => handleDeleteHackathon(hk.id)}
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </>
          )}

          {/* 6. HOME & PEOPLE CMS */}
          {activeNav === "cms" && isAdmin && homeConfig && (
            <>
              <div className="mp-header">
                <div>
                  <h1 id="admin-main-heading" tabIndex={-1} className="mp-title">
                    Home &amp; People CMS
                  </h1>
                  <p className="mp-subtitle">Edit landing page copy and manage faculty/team cards.</p>
                </div>
              </div>

              <form onSubmit={handleSaveHomeConfig}>
                <div className="mp-panel-split">
                  <section className="mp-panel">
                    <h2>Landing Copy</h2>
                    <div className="mp-list">
                      <label className="mp-field">
                        <span className="mp-field__label">Hero Statement</span>
                        <input
                          className="mp-input"
                          value={homeConfig.hero?.statement || ""}
                          onChange={(e) =>
                            setHomeConfig({
                              ...homeConfig,
                              hero: { ...homeConfig.hero, statement: e.target.value },
                            })
                          }
                        />
                      </label>
                      <label className="mp-field">
                        <span className="mp-field__label">About Headline</span>
                        <input
                          className="mp-input"
                          value={homeConfig.about?.headline || ""}
                          onChange={(e) =>
                            setHomeConfig({
                              ...homeConfig,
                              about: { ...homeConfig.about, headline: e.target.value },
                            })
                          }
                        />
                      </label>
                      <label className="mp-field">
                        <span className="mp-field__label">About Subtext</span>
                        <textarea
                          className="mp-textarea"
                          rows={3}
                          value={homeConfig.about?.subtext || ""}
                          onChange={(e) =>
                            setHomeConfig({
                              ...homeConfig,
                              about: { ...homeConfig.about, subtext: e.target.value },
                            })
                          }
                        />
                      </label>
                      <button type="submit" className="mp-btn mp-btn--primary" disabled={busyAction}>
                        Save Home &amp; People CMS
                      </button>
                    </div>
                  </section>

                  <section className="mp-panel">
                    <h2>People Roster ({homeConfig.peopleSection?.people?.length || 0})</h2>
                    <div className="mp-list" style={{ marginBottom: 14 }}>
                      <div className="mp-panel-split">
                        <select
                          className="mp-select"
                          value={newPerson.group}
                          onChange={(e) => setNewPerson({ ...newPerson, group: e.target.value })}
                        >
                          <option value="team">Student Core Team</option>
                          <option value="faculty">Faculty Mentor</option>
                        </select>
                        <select
                          className="mp-select"
                          value={newPerson.imageKey}
                          onChange={(e) => setNewPerson({ ...newPerson, imageKey: e.target.value })}
                        >
                          {Object.keys(BUNDLED_IMAGE_MAP)
                            .filter((k) => k.startsWith("member_") || k.startsWith("faculty_"))
                            .map((k) => (
                              <option key={k} value={k}>
                                {k}
                              </option>
                            ))}
                        </select>
                      </div>
                      <input
                        className="mp-input"
                        placeholder="Person Name"
                        value={newPerson.name}
                        onChange={(e) => setNewPerson({ ...newPerson, name: e.target.value })}
                      />
                      <div style={{ display: "flex", gap: 8 }}>
                        <input
                          className="mp-input"
                          placeholder="Role (e.g. Embedded Lead)"
                          value={newPerson.role}
                          onChange={(e) => setNewPerson({ ...newPerson, role: e.target.value })}
                        />
                        <button type="button" className="mp-btn mp-btn--ghost" onClick={handleAddPerson}>
                          Add
                        </button>
                      </div>
                    </div>

                    <div className="mp-list">
                      {(homeConfig.peopleSection?.people || []).map((person) => (
                        <div key={person.id} className="mp-list-item">
                          <div>
                            <strong style={{ color: "#f8fafc" }}>{person.name}</strong>
                            <div className="mp-subtitle">
                              {person.group.toUpperCase()} · {person.role}
                            </div>
                          </div>
                          <button
                            type="button"
                            className="mp-btn mp-btn--ghost"
                            onClick={() => handleRemovePerson(person.id)}
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </form>
            </>
          )}

          {/* 7. USERS & ROLES */}
          {activeNav === "users" && (
            <>
              <div className="mp-header">
                <div>
                  <h1 id="admin-main-heading" tabIndex={-1} className="mp-title">
                    Users &amp; Roles
                  </h1>
                  <p className="mp-subtitle">Manage member permissions and account access status.</p>
                </div>
              </div>

              <div className="mp-panel">
                {users.length === 0 ? (
                  <p className="mp-subtitle">No registered accounts yet.</p>
                ) : (
                  <div className="mp-table-wrap">
                    <table className="mp-table">
                      <thead>
                        <tr>
                          <th scope="col">Name</th>
                          <th scope="col">Email</th>
                          <th scope="col">Track</th>
                          <th scope="col">Role</th>
                          <th scope="col">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((u) => (
                          <tr key={u.id}>
                            <td>{u.fullName}</td>
                            <td>{u.email}</td>
                            <td>{u.track || "—"}</td>
                            <td>
                              {isAdmin ? (
                                <select
                                  className="mp-select"
                                  style={{ width: "auto" }}
                                  value={u.role}
                                  disabled={u.id === user.id || busyAction}
                                  onChange={(e) => handleUpdateUser(u.id, { role: e.target.value })}
                                >
                                  <option value="participant">participant</option>
                                  <option value="member">member</option>
                                  <option value="core">core</option>
                                  <option value="admin">admin</option>
                                </select>
                              ) : (
                                <span className="mp-pill">{u.role}</span>
                              )}
                            </td>
                            <td>
                              {isAdmin ? (
                                <button
                                  type="button"
                                  className={`mp-btn ${
                                    u.status === "active" ? "mp-btn--ghost" : "mp-btn--primary"
                                  }`}
                                  disabled={u.id === user.id || busyAction}
                                  onClick={() =>
                                    handleUpdateUser(u.id, {
                                      status: u.status === "active" ? "suspended" : "active",
                                    })
                                  }
                                >
                                  {u.status === "active" ? "Active (Suspend)" : "Suspended (Activate)"}
                                </button>
                              ) : (
                                <span className="mp-pill">{u.status}</span>
                              )}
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

          {/* 8. AUDIT LOGS */}
          {activeNav === "logs" && isAdmin && (
            <>
              <div className="mp-header">
                <div>
                  <h1 id="admin-main-heading" tabIndex={-1} className="mp-title">
                    Security &amp; Audit Logs
                  </h1>
                  <p className="mp-subtitle">Immutable trail of membership reviews and admin changes.</p>
                </div>
              </div>

              <div className="mp-panel">
                {auditLogs.length === 0 ? (
                  <p className="mp-subtitle">No audit entries logged yet.</p>
                ) : (
                  <div className="mp-table-wrap">
                    <table className="mp-table">
                      <thead>
                        <tr>
                          <th scope="col">Action</th>
                          <th scope="col">Actor</th>
                          <th scope="col">Target</th>
                          <th scope="col">Timestamp</th>
                        </tr>
                      </thead>
                      <tbody>
                        {auditLogs.map((log) => (
                          <tr key={log.id}>
                            <td>
                              <span className="mp-pill mp-pill--accent">{log.action}</span>
                            </td>
                            <td>{log.actorEmail}</td>
                            <td>{log.targetType}</td>
                            <td>{new Date(log.createdAt).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </main>
      </div>

      {/* Native Accessible Event RSVP Dialog */}
      <dialog
        ref={rsvpDialogRef}
        className="mp-dialog"
        aria-labelledby="rsvp-dialog-title"
        onCancel={() => setSelectedRsvps(null)}
        onClick={(e) => {
          if (e.target === rsvpDialogRef.current) setSelectedRsvps(null);
        }}
      >
        {selectedRsvps && (
          <div className="mp-dialog__body">
            <div className="mp-dialog__top">
              <h2 id="rsvp-dialog-title">RSVPs — {selectedRsvps.title}</h2>
              <button
                type="button"
                className="mp-btn mp-btn--ghost"
                onClick={() => setSelectedRsvps(null)}
              >
                Close
              </button>
            </div>
            {selectedRsvps.rows.length === 0 ? (
              <p className="mp-subtitle">No registrations yet for this event.</p>
            ) : (
              <div className="mp-list">
                {selectedRsvps.rows.map((r) => (
                  <div key={r.id} className="mp-list-item">
                    <div>
                      <strong style={{ color: "#f8fafc" }}>{r.fullName}</strong>
                      <div className="mp-subtitle">{r.email}</div>
                    </div>
                    <span className="mp-pill mp-pill--success">{r.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}
