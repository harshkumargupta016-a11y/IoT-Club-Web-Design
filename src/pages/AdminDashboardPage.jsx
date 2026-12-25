import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import PortalLayout from "../components/portal/PortalLayout";
import {
  AdminHackathonsTab,
  AdminMembershipTab,
  AdminOverviewTab,
} from "../components/portal/admin/AdminOperationsTabs";
import { AdminEventsTab, AdminProjectsTab } from "../components/portal/admin/AdminCatalogTabs";
import { AdminCmsTab, AdminLogsTab, AdminUsersTab } from "../components/portal/admin/AdminSystemTabs";
import { apiRequest } from "../lib/apiClient";
import { useAuth } from "../lib/authStore";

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

function fetchAdminSnapshot(isAdmin) {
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
  return Promise.all([...baseRequests, ...adminRequests]);
}

export default function AdminDashboardPage() {
  const { user, isBootstrapping, logout } = useAuth();
  const navigate = useNavigate();

  const isStaff = Boolean(user && (user.role === "core" || user.role === "admin"));
  const isAdmin = Boolean(user && user.role === "admin");

  const [activeNav, setActiveNav] = useState("overview");
  const rsvpDialogRef = useRef(null);

  const [notice, setNotice] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [busyAction, setBusyAction] = useState(false);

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
    email: "",
    linkedinUrl: "",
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
      applySnapshot(await fetchAdminSnapshot(isAdmin));
    } catch (err) {
      setErrorMsg(err?.message || "Failed to load admin console data.");
    }
  }, [isStaff, isAdmin, applySnapshot]);

  useEffect(() => {
    if (!isStaff) return undefined;
    let active = true;
    fetchAdminSnapshot(isAdmin)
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
    const dialog = rsvpDialogRef.current;
    if (!dialog) return;
    if (selectedRsvps && !dialog.open) dialog.showModal();
    else if (!selectedRsvps && dialog.open) dialog.close();
  }, [selectedRsvps]);

  const navGroups = useMemo(
    () =>
      user
        ? ADMIN_NAV_GROUPS.map((group) => ({
            ...group,
            items: group.items.filter((item) => item.roles.includes(user.role)),
          }))
        : [],
    [user]
  );

  const pendingApps = useMemo(
    () => applications.filter((a) => a.status === "pending"),
    [applications]
  );

  const filteredApplications = useMemo(() => {
    const query = appSearch.trim().toLowerCase();
    return applications.filter((app) => {
      if (appStatusFilter !== "all" && app.status !== appStatusFilter) return false;
      if (query) {
        const hay =
          `${app.fullName} ${app.email} ${app.interestCategory} ${app.enrollmentNumber || ""}`.toLowerCase();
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
  if (!user) return <Navigate to="/login" replace />;
  if (!isStaff) return <Navigate to="/portal" replace />;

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
            email: newPerson.email.trim(),
            linkedinUrl: newPerson.linkedinUrl.trim(),
            canConnect: true,
            imageKey: newPerson.imageKey,
            order: people.length,
          },
        ],
      },
    });
    setNewPerson({
      group: "team",
      name: "",
      role: "",
      email: "",
      linkedinUrl: "",
      imageKey: "member_1",
    });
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

  const selectNav = (id) => {
    setActiveNav(id);
    setNotice("");
    setErrorMsg("");
  };

  return (
    <>
      <PortalLayout
        brandTitle="IoT Club · Admin Console"
        brandTo="/admin"
        brandIcon="shield"
        user={user}
        navGroups={navGroups}
        activeNav={activeNav}
        onSelectNav={selectNav}
        menuActions={[
          { label: "Member Portal View", to: "/portal" },
          { label: "Public Club Site ↗", to: "/" },
        ]}
        onLogout={async () => {
          await logout();
          navigate("/login");
        }}
        notice={notice}
        errorMsg={errorMsg}
        mainHeadingId="admin-main-heading"
        sidebarLabel="Admin Navigation"
      >
        {activeNav === "overview" && (
          <AdminOverviewTab
            pendingApps={pendingApps}
            usersCount={users.length}
            eventsCount={events.length}
            pendingProjectsCount={pendingProjectsCount}
            auditLogs={auditLogs}
            isAdmin={isAdmin}
            busyAction={busyAction}
            onReviewApplication={handleReviewApplication}
          />
        )}

        {activeNav === "applications" && (
          <AdminMembershipTab
            applications={filteredApplications}
            appSearch={appSearch}
            setAppSearch={setAppSearch}
            appStatusFilter={appStatusFilter}
            setAppStatusFilter={setAppStatusFilter}
            whitelist={whitelist}
            whitelistEmail={whitelistEmail}
            setWhitelistEmail={setWhitelistEmail}
            isAdmin={isAdmin}
            busyAction={busyAction}
            onReviewApplication={handleReviewApplication}
            onAddWhitelist={handleAddWhitelist}
            onDeleteWhitelist={handleDeleteWhitelist}
          />
        )}

        {activeNav === "events" && (
          <AdminEventsTab
            events={events}
            newEvent={newEvent}
            setNewEvent={setNewEvent}
            busyAction={busyAction}
            onCreateEvent={handleCreateEvent}
            onViewRsvps={handleViewRsvps}
            onDeleteEvent={handleDeleteEvent}
          />
        )}

        {activeNav === "projects" && (
          <AdminProjectsTab
            projects={projects}
            newProject={newProject}
            setNewProject={setNewProject}
            busyAction={busyAction}
            onCreateProject={handleCreateProject}
            onReviewProject={handleReviewProject}
            onDeleteProject={handleDeleteProject}
          />
        )}

        {activeNav === "hackathons" && (
          <AdminHackathonsTab
            hackathons={hackathons}
            newHackathon={newHackathon}
            setNewHackathon={setNewHackathon}
            busyAction={busyAction}
            onCreateHackathon={handleCreateHackathon}
            onDeleteHackathon={handleDeleteHackathon}
          />
        )}

        {activeNav === "cms" && isAdmin && (
          <AdminCmsTab
            homeConfig={homeConfig}
            setHomeConfig={setHomeConfig}
            newPerson={newPerson}
            setNewPerson={setNewPerson}
            busyAction={busyAction}
            onSaveHomeConfig={handleSaveHomeConfig}
            onAddPerson={handleAddPerson}
            onRemovePerson={handleRemovePerson}
          />
        )}

        {activeNav === "users" && (
          <AdminUsersTab
            currentUser={user}
            users={users}
            isAdmin={isAdmin}
            busyAction={busyAction}
            onUpdateUser={handleUpdateUser}
          />
        )}

        {activeNav === "logs" && isAdmin && <AdminLogsTab auditLogs={auditLogs} />}
      </PortalLayout>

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
    </>
  );
}
