import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import PortalIcon from "../components/portal/PortalIcon";
import PortalLayout from "../components/portal/PortalLayout";
import MemberEventsTab from "../components/portal/member/MemberEventsTab";
import {
  formatEventMonth,
  formatModeLabel,
} from "../components/portal/member/eventFormatters";
import {
  MemberAttendanceTab,
  MemberHackathonsTab,
  MemberInboxTab,
  MemberRegistrationsTab,
} from "../components/portal/member/MemberActivityTabs";
import {
  MemberLeaderboardTab,
  MemberProjectsTab,
  MemberSkillsTab,
} from "../components/portal/member/MemberGrowthTabs";
import { INTEREST_CATEGORIES } from "../constants";
import { apiRequest } from "../lib/apiClient";
import { resolvePortalImage } from "../lib/assetMap";
import { useAuth } from "../lib/authStore";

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

async function fetchMemberPortalSnapshot() {
  return Promise.all([
    apiRequest("/events"),
    apiRequest("/events/my/registrations"),
    apiRequest("/hackathons"),
    apiRequest("/projects"),
    apiRequest("/users/leaderboard"),
    apiRequest("/membership/inbox"),
  ]);
}

export default function MemberDashboardPage() {
  const { user, isBootstrapping, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [activeNav, setActiveNav] = useState("events");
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

  const [showProjectForm, setShowProjectForm] = useState(false);
  const [newProject, setNewProject] = useState({
    title: "",
    category: "EMBEDDED & IOT",
    summary: "",
    level: "ENTRY-LEVEL",
    guideUrl: "",
  });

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
      applyPortalSnapshot(await fetchMemberPortalSnapshot());
    } catch (err) {
      setErrorMsg(err?.message || "Failed to load portal data.");
    }
  }, [applyPortalSnapshot]);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    fetchMemberPortalSnapshot()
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

  useEffect(() => {
    const dialog = detailDialogRef.current;
    if (!dialog) return;
    if (selectedEvent && !dialog.open) dialog.showModal();
    else if (!selectedEvent && dialog.open) dialog.close();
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
    if (!query) return projects;
    return projects.filter((pr) =>
      `${pr.title} ${pr.category} ${pr.summary}`.toLowerCase().includes(query)
    );
  }, [projects, searchProjects]);

  if (!isBootstrapping && !user) return <Navigate to="/login" replace />;
  if (isBootstrapping) {
    return (
      <div className="mp-shell" style={{ placeItems: "center" }}>
        <p className="mp-subtitle">Restoring IoT Club portal session...</p>
      </div>
    );
  }

  const runPortalMutation = async (fn, successMsg) => {
    setNotice("");
    setErrorMsg("");
    setBusyAction(true);
    try {
      await fn();
      await loadPortalData();
      if (successMsg) setNotice(successMsg);
    } catch (err) {
      setErrorMsg(err?.message || "Operation failed.");
    } finally {
      setBusyAction(false);
    }
  };

  const handleRegisterEvent = (ev) =>
    runPortalMutation(async () => {
      await apiRequest(`/events/${encodeURIComponent(ev.id)}/participate`, {
        method: "POST",
        body: { fullName: user.fullName, email: user.email },
      });
      setSelectedEvent(null);
    }, `Registered for ${ev.title}.`);

  const handleCancelEvent = (eventId, title) =>
    runPortalMutation(async () => {
      await apiRequest(`/events/${encodeURIComponent(eventId)}/participate`, {
        method: "DELETE",
      });
      setSelectedEvent(null);
    }, `Cancelled registration for ${title || "event"}.`);

  const handleCreateProject = (e) => {
    e.preventDefault();
    runPortalMutation(async () => {
      await apiRequest("/projects", { method: "POST", body: newProject });
      setNewProject({
        title: "",
        category: "EMBEDDED & IOT",
        summary: "",
        level: "ENTRY-LEVEL",
        guideUrl: "",
      });
      setShowProjectForm(false);
    }, "Project submitted! Core team review updates it to active.");
  };

  const handleSaveSkills = (e) => {
    e.preventDefault();
    runPortalMutation(async () => {
      await updateProfile({ track: trackInput, bio: bioInput, skills: skillsList });
      setSkillsDraft(null);
      setTrackDraft(null);
      setBioDraft(null);
    }, "Skills and engineering profile saved.");
  };

  const addSkillTag = (raw) => {
    const clean = raw.trim();
    if (!clean || skillsList.includes(clean)) return;
    setSkillsDraft([...skillsList, clean]);
    setSkillInput("");
  };

  const selectNav = (id) => {
    setActiveNav(id);
    setNotice("");
    setErrorMsg("");
  };

  const menuActions = [
    { label: "Profile & Skills", onClick: () => selectNav("skills") },
    ...(user.role === "admin" || user.role === "core"
      ? [{ label: "Open Admin Console", to: "/admin" }]
      : []),
    { label: "Public Club Site ↗", to: "/" },
  ];

  const attendedCount = registrations.filter((r) => r.attendanceStatus === "attended").length;
  const userRankEntry = leaderboard.find((entry) => entry.id === user.id);

  return (
    <>
      <PortalLayout
        brandTitle="IoT Club"
        brandTo="/"
        brandIcon="chip"
        user={user}
        navGroups={NAV_GROUPS}
        activeNav={activeNav}
        onSelectNav={selectNav}
        menuActions={menuActions}
        onLogout={async () => {
          await logout();
          navigate("/login");
        }}
        notice={notice}
        errorMsg={errorMsg}
        mainHeadingId="mp-main-heading"
        sidebarLabel="Member Sections"
      >
        {activeNav === "events" && (
          <MemberEventsTab
            events={filteredEvents}
            registeredEventIds={registeredEventIds}
            searchEvents={searchEvents}
            setSearchEvents={setSearchEvents}
            typeFilter={typeFilter}
            setTypeFilter={setTypeFilter}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            onSelectEvent={setSelectedEvent}
          />
        )}

        {activeNav === "registrations" && (
          <MemberRegistrationsTab
            user={user}
            registrations={registrations}
            busyAction={busyAction}
            onCancelEvent={handleCancelEvent}
          />
        )}

        {activeNav === "attendance" && (
          <MemberAttendanceTab
            user={user}
            registrations={registrations}
            attendedCount={attendedCount}
          />
        )}

        {activeNav === "hackathons" && <MemberHackathonsTab hackathons={hackathons} />}

        {activeNav === "projects" && (
          <MemberProjectsTab
            userRole={user.role}
            projects={filteredProjects}
            searchProjects={searchProjects}
            setSearchProjects={setSearchProjects}
            showProjectForm={showProjectForm}
            setShowProjectForm={setShowProjectForm}
            newProject={newProject}
            setNewProject={setNewProject}
            busyAction={busyAction}
            onCreateProject={handleCreateProject}
          />
        )}

        {activeNav === "leaderboard" && (
          <MemberLeaderboardTab
            user={user}
            registrationsCount={registrations.length}
            leaderboard={leaderboard}
            userRankEntry={userRankEntry}
          />
        )}

        {activeNav === "skills" && (
          <MemberSkillsTab
            trackInput={trackInput}
            setTrackDraft={setTrackDraft}
            skillInput={skillInput}
            setSkillInput={setSkillInput}
            skillsList={skillsList}
            setSkillsDraft={setSkillsDraft}
            bioInput={bioInput}
            setBioDraft={setBioDraft}
            busyAction={busyAction}
            onAddSkillTag={addSkillTag}
            onSaveSkills={handleSaveSkills}
          />
        )}

        {activeNav === "inbox" && <MemberInboxTab inboxData={inboxData} />}
      </PortalLayout>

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
              <PortalIcon name="pin" size={14} />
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
    </>
  );
}
