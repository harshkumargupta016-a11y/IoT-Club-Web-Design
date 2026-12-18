import { useState, useEffect, useCallback } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { apiRequest } from "../lib/apiClient";
import { useAuth } from "../lib/authStore";
import { BUNDLED_IMAGE_MAP } from "../lib/assetMap";
import "../styles/PortalAdmin.css";

const TABS = [
  { id: "applications", label: "Membership & Whitelist", roles: ["core", "admin"] },
  { id: "events", label: "Events & RSVPs", roles: ["core", "admin"] },
  { id: "projects", label: "Projects", roles: ["participant", "member", "core", "admin"] },
  { id: "cms", label: "Home & People CMS", roles: ["admin"] },
  { id: "users", label: "Users & Audit Logs", roles: ["core", "admin"] },
];

export default function AdminDashboardPage() {
  const { user, isBootstrapping, logout } = useAuth();
  const navigate = useNavigate();

  const availableTabs = user ? TABS.filter((t) => t.roles.includes(user.role)) : [];
  const [selectedTab, setSelectedTab] = useState("applications");
  const activeTab = availableTabs.some((t) => t.id === selectedTab)
    ? selectedTab
    : availableTabs[0]?.id || "projects";
  const [notice, setNotice] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Domain state
  const [applications, setApplications] = useState([]);
  const [whitelist, setWhitelist] = useState([]);
  const [events, setEvents] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [homeConfig, setHomeConfig] = useState(null);
  const [selectedRsvps, setSelectedRsvps] = useState(null);

  // Forms state
  const [whitelistEmail, setWhitelistEmail] = useState("");
  const [newEvent, setNewEvent] = useState({
    title: "",
    desc: "",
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
  const [newPerson, setNewPerson] = useState({
    group: "team",
    name: "",
    role: "",
    imageKey: "member_1",
  });

  const isStaff = user && (user.role === "core" || user.role === "admin");
  const isAdmin = user && user.role === "admin";

  const showToast = (msg) => {
    setErrorMsg("");
    setNotice(msg);
  };

  const showError = (err) => {
    setNotice("");
    setErrorMsg(err?.message || "Operation failed.");
  };

  const fetchDashboardSnapshot = useCallback(async () => {
    const [projRes, evRes] = await Promise.all([apiRequest("/projects"), apiRequest("/events")]);
    const next = {
      projects: projRes.data || [],
      events: evRes.data || [],
      applications: [],
      users: [],
      whitelist: [],
      homeConfig: null,
      auditLogs: [],
    };

    if (isStaff) {
      const [appsRes, usersRes] = await Promise.all([
        apiRequest("/membership/applications"),
        apiRequest("/users"),
      ]);
      next.applications = appsRes.data || [];
      next.users = usersRes.data || [];
    }

    if (isAdmin) {
      const [wlRes, cmsRes, logsRes] = await Promise.all([
        apiRequest("/membership/whitelist"),
        apiRequest("/home-config"),
        apiRequest("/audit-logs"),
      ]);
      next.whitelist = wlRes.data || [];
      next.homeConfig = cmsRes.data?.config || null;
      next.auditLogs = logsRes.data || [];
    }
    return next;
  }, [isStaff, isAdmin]);

  const loadTabData = useCallback(async () => {
    if (!user) return;
    try {
      const next = await fetchDashboardSnapshot();
      setProjects(next.projects);
      setEvents(next.events);
      if (isStaff) {
        setApplications(next.applications);
        setUsers(next.users);
      }
      if (isAdmin) {
        setWhitelist(next.whitelist);
        setHomeConfig(next.homeConfig);
        setAuditLogs(next.auditLogs);
      }
    } catch (err) {
      showError(err);
    }
  }, [user, isStaff, isAdmin, fetchDashboardSnapshot]);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    fetchDashboardSnapshot()
      .then((next) => {
        if (!active) return;
        setProjects(next.projects);
        setEvents(next.events);
        if (isStaff) {
          setApplications(next.applications);
          setUsers(next.users);
        }
        if (isAdmin) {
          setWhitelist(next.whitelist);
          setHomeConfig(next.homeConfig);
          setAuditLogs(next.auditLogs);
        }
      })
      .catch((err) => {
        if (active) showError(err);
      });
    return () => {
      active = false;
    };
  }, [user, isStaff, isAdmin, fetchDashboardSnapshot]);

  if (isBootstrapping) {
    return (
      <div className="portal-admin-shell">
        <p className="portal-admin-loading">Loading session...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleReviewApplication = async (id, decision) => {
    try {
      await apiRequest(`/membership/applications/${id}/review`, {
        method: "POST",
        body: { decision },
      });
      showToast(`Application ${decision}.`);
      loadTabData();
    } catch (err) {
      showError(err);
    }
  };

  const handleAddWhitelist = async (e) => {
    e.preventDefault();
    try {
      await apiRequest("/membership/whitelist", {
        method: "POST",
        body: { email: whitelistEmail.trim() },
      });
      setWhitelistEmail("");
      showToast("Email added to whitelist.");
      loadTabData();
    } catch (err) {
      showError(err);
    }
  };

  const handleDeleteWhitelist = async (id) => {
    try {
      await apiRequest(`/membership/whitelist/${id}`, { method: "DELETE" });
      showToast("Email removed from whitelist.");
      loadTabData();
    } catch (err) {
      showError(err);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    try {
      await apiRequest("/events", {
        method: "POST",
        body: {
          ...newEvent,
          capacity: newEvent.capacity ? Number(newEvent.capacity) : null,
        },
      });
      setNewEvent({
        title: "",
        desc: "",
        day: "15",
        month: "NOV",
        eventGroup: "upcoming",
        venue: "SOI IoT Workbench Lab",
        capacity: "60",
        imageKey: "event_photo_1",
        actionLabel: "Register",
        externalUrl: "",
      });
      showToast("Event saved to MongoDB.");
      loadTabData();
    } catch (err) {
      showError(err);
    }
  };

  const handleDeleteEvent = async (id) => {
    try {
      await apiRequest(`/events/${id}`, { method: "DELETE" });
      showToast("Event deleted.");
      setSelectedRsvps(null);
      loadTabData();
    } catch (err) {
      showError(err);
    }
  };

  const handleViewRsvps = async (ev) => {
    try {
      const res = await apiRequest(`/events/${ev.id}/registrations`);
      setSelectedRsvps({ title: ev.title, rows: res.data || [] });
    } catch (err) {
      showError(err);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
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
      showToast("Project saved to MongoDB.");
      loadTabData();
    } catch (err) {
      showError(err);
    }
  };

  const handleReviewProject = async (id, decision) => {
    try {
      await apiRequest(`/projects/${id}/review`, { method: "POST", body: { decision } });
      showToast(`Project marked ${decision}.`);
      loadTabData();
    } catch (err) {
      showError(err);
    }
  };

  const handleDeleteProject = async (id) => {
    try {
      await apiRequest(`/projects/${id}`, { method: "DELETE" });
      showToast("Project removed.");
      loadTabData();
    } catch (err) {
      showError(err);
    }
  };

  const handleSaveHomeConfig = async (e) => {
    e.preventDefault();
    if (!homeConfig) return;
    try {
      await apiRequest("/home-config", { method: "PUT", body: homeConfig });
      showToast("Home CMS configuration saved to MongoDB.");
      loadTabData();
    } catch (err) {
      showError(err);
    }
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

  const handleUpdateUserRole = async (id, role) => {
    try {
      await apiRequest(`/users/${id}`, { method: "PATCH", body: { role } });
      showToast("User role updated.");
      loadTabData();
    } catch (err) {
      showError(err);
    }
  };

  return (
    <div className="portal-admin-shell">
      <header className="portal-admin-topbar">
        <div>
          <span className="portal-admin-badge">{user.role.toUpperCase()} PORTAL</span>
          <h1 className="portal-admin-title">IoT Club Workbench &amp; CMS</h1>
          <p className="portal-admin-sub">
            Signed in as <strong>{user.fullName}</strong> ({user.email})
          </p>
        </div>

        <div className="portal-admin-actions">
          <Link to="/" className="portal-btn portal-btn--secondary">
            ← Public Site
          </Link>
          <button
            type="button"
            className="portal-btn portal-btn--danger"
            onClick={async () => {
              await logout();
              navigate("/");
            }}
          >
            Sign Out
          </button>
        </div>
      </header>

      <nav className="portal-admin-tabs" aria-label="Portal Sections">
        {availableTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`portal-admin-tab ${activeTab === tab.id ? "is-active" : ""}`}
            onClick={() => setSelectedTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {notice && <div className="portal-banner portal-banner--ok">{notice}</div>}
      {errorMsg && <div className="portal-banner portal-banner--err">{errorMsg}</div>}

      {/* Tab 1: Membership Applications & Whitelist */}
      {activeTab === "applications" && isStaff && (
        <div className="portal-panel-grid">
          <section className="portal-card">
            <h2>Membership Applications ({applications.length})</h2>
            {applications.length === 0 ? (
              <p className="portal-empty">No applications submitted yet.</p>
            ) : (
              <div className="portal-list">
                {applications.map((app) => (
                  <div key={app.id} className="portal-list-item">
                    <div>
                      <strong>{app.fullName}</strong> <code>{app.email}</code>
                      <div className="portal-meta">
                        {app.enrollmentNumber ? `${app.enrollmentNumber} · ` : ""}
                        {app.yearOfStudy ? `Year ${app.yearOfStudy} · ` : ""}
                        {app.department ? `${app.department} · ` : ""}
                        {app.interestCategory} · {app.interestSubCategory} ·{" "}
                        <span className={`status-pill status-pill--${app.status}`}>
                          {app.status.toUpperCase()}
                        </span>
                      </div>
                      {app.statement && <div className="portal-meta">“{app.statement}”</div>}
                    </div>
                    {isAdmin && app.status === "pending" && (
                      <div className="portal-row-btns">
                        <button
                          type="button"
                          className="portal-btn portal-btn--ok"
                          onClick={() => handleReviewApplication(app.id, "approved")}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          className="portal-btn portal-btn--danger"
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

          {isAdmin && (
            <section className="portal-card">
              <h2>Approved Member Whitelist ({whitelist.length})</h2>
              <form className="portal-inline-form" onSubmit={handleAddWhitelist}>
                <input
                  type="email"
                  placeholder="member@college.edu"
                  value={whitelistEmail}
                  onChange={(e) => setWhitelistEmail(e.target.value)}
                  required
                />
                <button type="submit" className="portal-btn portal-btn--primary">
                  Add Email
                </button>
              </form>
              <div className="portal-list">
                {whitelist.map((entry) => (
                  <div key={entry.id} className="portal-list-item">
                    <div>
                      <strong>{entry.email}</strong>
                      <div className="portal-meta">
                        Source: {entry.source} {entry.usedAt ? "· Account registered" : ""}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="portal-btn portal-btn--danger"
                      onClick={() => handleDeleteWhitelist(entry.id)}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Tab 2: Events & RSVPs */}
      {activeTab === "events" && isStaff && (
        <div className="portal-panel-grid">
          <section className="portal-card">
            <h2>Create New Event</h2>
            <form className="portal-stack-form" onSubmit={handleCreateEvent}>
              <input
                type="text"
                placeholder="Event Title"
                value={newEvent.title}
                onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                required
              />
              <textarea
                rows={3}
                placeholder="Description"
                value={newEvent.desc}
                onChange={(e) => setNewEvent({ ...newEvent, desc: e.target.value })}
                required
              />
              <div className="portal-field-row">
                <input
                  type="text"
                  placeholder="Day (e.g. 24)"
                  value={newEvent.day}
                  onChange={(e) => setNewEvent({ ...newEvent, day: e.target.value })}
                  required
                />
                <input
                  type="text"
                  placeholder="Month (e.g. NOV)"
                  value={newEvent.month}
                  onChange={(e) => setNewEvent({ ...newEvent, month: e.target.value })}
                  required
                />
                <select
                  value={newEvent.eventGroup}
                  onChange={(e) => setNewEvent({ ...newEvent, eventGroup: e.target.value })}
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="past">Past</option>
                </select>
              </div>
              <div className="portal-field-row">
                <input
                  type="text"
                  placeholder="Venue"
                  value={newEvent.venue}
                  onChange={(e) => setNewEvent({ ...newEvent, venue: e.target.value })}
                />
                <select
                  value={newEvent.imageKey}
                  onChange={(e) => setNewEvent({ ...newEvent, imageKey: e.target.value })}
                >
                  {Object.keys(BUNDLED_IMAGE_MAP)
                    .filter((k) => k.startsWith("event_photo"))
                    .map((key) => (
                      <option key={key} value={key}>
                        {key}
                      </option>
                    ))}
                </select>
              </div>
              <input
                type="url"
                placeholder="Optional external registration URL (leave blank for built-in MongoDB RSVP)"
                value={newEvent.externalUrl}
                onChange={(e) => setNewEvent({ ...newEvent, externalUrl: e.target.value })}
              />
              <button type="submit" className="portal-btn portal-btn--primary">
                Save Event
              </button>
            </form>
          </section>

          <section className="portal-card">
            <h2>Published Events ({events.length})</h2>
            <div className="portal-list">
              {events.map((ev) => (
                <div key={ev.id} className="portal-list-item">
                  <div>
                    <strong>
                      {ev.day} {ev.month} — {ev.title}
                    </strong>
                    <div className="portal-meta">
                      {ev.eventGroup.toUpperCase()} · RSVPs: {ev.registeredCount || 0}
                    </div>
                  </div>
                  <div className="portal-row-btns">
                    <button
                      type="button"
                      className="portal-btn portal-btn--secondary"
                      onClick={() => handleViewRsvps(ev)}
                    >
                      RSVPs
                    </button>
                    <button
                      type="button"
                      className="portal-btn portal-btn--danger"
                      onClick={() => handleDeleteEvent(ev.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {selectedRsvps && (
              <div className="portal-rsvp-drawer">
                <h3>RSVPs for {selectedRsvps.title}</h3>
                {selectedRsvps.rows.length === 0 ? (
                  <p className="portal-empty">No registrations yet.</p>
                ) : (
                  <ul className="portal-rsvp-list">
                    {selectedRsvps.rows.map((r) => (
                      <li key={r.id}>
                        {r.fullName} ({r.email}) — <strong>{r.status}</strong>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Tab 3: Projects */}
      {activeTab === "projects" && (
        <div className="portal-panel-grid">
          <section className="portal-card">
            <h2>{isStaff ? "Add / Feature Project" : "Propose a Club Project"}</h2>
            {user.role === "participant" ? (
              <p className="portal-empty">
                Submit a Membership Application on the homepage to get member access for proposing projects.
              </p>
            ) : (
              <form className="portal-stack-form" onSubmit={handleCreateProject}>
                <div className="portal-field-row">
                  <input
                    type="text"
                    placeholder="Code (e.g. O1, PRJ-04)"
                    value={newProject.code}
                    onChange={(e) => setNewProject({ ...newProject, code: e.target.value })}
                  />
                  <input
                    type="text"
                    placeholder="Category (e.g. HARDWARE)"
                    value={newProject.category}
                    onChange={(e) => setNewProject({ ...newProject, category: e.target.value })}
                    required
                  />
                </div>
                <input
                  type="text"
                  placeholder="Project Title"
                  value={newProject.title}
                  onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                  required
                />
                <textarea
                  rows={3}
                  placeholder="Short Summary"
                  value={newProject.summary}
                  onChange={(e) => setNewProject({ ...newProject, summary: e.target.value })}
                  required
                />
                <div className="portal-field-row">
                  <select
                    value={newProject.level}
                    onChange={(e) => setNewProject({ ...newProject, level: e.target.value })}
                  >
                    <option value="ENTRY-LEVEL">ENTRY-LEVEL</option>
                    <option value="INTERMEDIATE">INTERMEDIATE</option>
                    <option value="ADVANCED">ADVANCED</option>
                  </select>
                  <input
                    type="url"
                    placeholder="Guide / GitHub URL"
                    value={newProject.guideUrl}
                    onChange={(e) => setNewProject({ ...newProject, guideUrl: e.target.value })}
                  />
                </div>
                {isStaff && (
                  <label className="portal-checkbox">
                    <input
                      type="checkbox"
                      checked={newProject.featured}
                      onChange={(e) => setNewProject({ ...newProject, featured: e.target.checked })}
                    />
                    Feature in Homepage Explore Cards
                  </label>
                )}
                <button type="submit" className="portal-btn portal-btn--primary">
                  Save Project
                </button>
              </form>
            )}
          </section>

          <section className="portal-card">
            <h2>Projects Catalog ({projects.length})</h2>
            <div className="portal-list">
              {projects.map((proj) => (
                <div key={proj.id} className="portal-list-item">
                  <div>
                    <strong>
                      {proj.code ? `[${proj.code}] ` : ""}
                      {proj.title}
                    </strong>
                    <div className="portal-meta">
                      {proj.category} · {proj.level} · {proj.status}
                      {proj.featured ? " · FEATURED" : ""}
                    </div>
                  </div>
                  {isStaff && (
                    <div className="portal-row-btns">
                      {proj.status === "pending_approval" && (
                        <button
                          type="button"
                          className="portal-btn portal-btn--ok"
                          onClick={() => handleReviewProject(proj.id, "active")}
                        >
                          Approve
                        </button>
                      )}
                      <button
                        type="button"
                        className="portal-btn portal-btn--danger"
                        onClick={() => handleDeleteProject(proj.id)}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Tab 4: Home & People CMS */}
      {activeTab === "cms" && isAdmin && homeConfig && (
        <div className="portal-panel-grid">
          <section className="portal-card">
            <h2>Hero, About &amp; Join Copy</h2>
            <form className="portal-stack-form" onSubmit={handleSaveHomeConfig}>
              <input
                type="text"
                placeholder="Hero Eyebrow"
                value={homeConfig.hero?.eyebrow || ""}
                onChange={(e) =>
                  setHomeConfig({
                    ...homeConfig,
                    hero: { ...homeConfig.hero, eyebrow: e.target.value },
                  })
                }
              />
              <input
                type="text"
                placeholder="Hero Statement"
                value={homeConfig.hero?.statement || ""}
                onChange={(e) =>
                  setHomeConfig({
                    ...homeConfig,
                    hero: { ...homeConfig.hero, statement: e.target.value },
                  })
                }
              />
              <textarea
                rows={2}
                placeholder="About Subtext"
                value={homeConfig.about?.subtext || ""}
                onChange={(e) =>
                  setHomeConfig({
                    ...homeConfig,
                    about: { ...homeConfig.about, subtext: e.target.value },
                  })
                }
              />
              <textarea
                rows={2}
                placeholder="Join Section Description"
                value={homeConfig.joinSection?.description || ""}
                onChange={(e) =>
                  setHomeConfig({
                    ...homeConfig,
                    joinSection: { ...homeConfig.joinSection, description: e.target.value },
                  })
                }
              />
              <button type="submit" className="portal-btn portal-btn--primary">
                Save CMS &amp; People Changes
              </button>
            </form>
          </section>

          <section className="portal-card">
            <h2>People Roster ({homeConfig.peopleSection?.people?.length || 0})</h2>
            <div className="portal-inline-form portal-inline-form--wrap">
              <select
                value={newPerson.group}
                onChange={(e) => setNewPerson({ ...newPerson, group: e.target.value })}
              >
                <option value="team">Student Team</option>
                <option value="faculty">Faculty</option>
              </select>
              <input
                type="text"
                placeholder="Name"
                value={newPerson.name}
                onChange={(e) => setNewPerson({ ...newPerson, name: e.target.value })}
              />
              <input
                type="text"
                placeholder="Role"
                value={newPerson.role}
                onChange={(e) => setNewPerson({ ...newPerson, role: e.target.value })}
              />
              <select
                value={newPerson.imageKey}
                onChange={(e) => setNewPerson({ ...newPerson, imageKey: e.target.value })}
              >
                {Object.keys(BUNDLED_IMAGE_MAP)
                  .filter((k) => k.startsWith("member_") || k.startsWith("faculty_"))
                  .map((key) => (
                    <option key={key} value={key}>
                      {key}
                    </option>
                  ))}
              </select>
              <button
                type="button"
                className="portal-btn portal-btn--secondary"
                onClick={handleAddPerson}
              >
                + Add (then Save CMS)
              </button>
            </div>
            <div className="portal-list">
              {(homeConfig.peopleSection?.people || []).map((person) => (
                <div key={person.id} className="portal-list-item">
                  <div>
                    <strong>{person.name}</strong>
                    <div className="portal-meta">
                      {person.group.toUpperCase()} · {person.role}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="portal-btn portal-btn--danger"
                    onClick={() => handleRemovePerson(person.id)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Tab 5: Users & Audit Logs */}
      {activeTab === "users" && isStaff && (
        <div className="portal-panel-grid">
          <section className="portal-card">
            <h2>Members Directory ({users.length})</h2>
            <div className="portal-list">
              {users.map((u) => (
                <div key={u.id} className="portal-list-item">
                  <div>
                    <strong>{u.fullName}</strong> <code>{u.email}</code>
                    <div className="portal-meta">
                      Role: {u.role} · Status: {u.status}
                    </div>
                  </div>
                  {isAdmin && u.id !== user.id && (
                    <select
                      value={u.role}
                      onChange={(e) => handleUpdateUserRole(u.id, e.target.value)}
                    >
                      <option value="participant">participant</option>
                      <option value="member">member</option>
                      <option value="core">core</option>
                      <option value="admin">admin</option>
                    </select>
                  )}
                </div>
              ))}
            </div>
          </section>

          {isAdmin && (
            <section className="portal-card">
              <h2>Recent Audit Logs ({auditLogs.length})</h2>
              <div className="portal-list">
                {auditLogs.map((log) => (
                  <div key={log.id} className="portal-list-item">
                    <div>
                      <strong>{log.action}</strong>
                      <div className="portal-meta">
                        {log.actorEmail} · {log.targetType} ·{" "}
                        {new Date(log.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
