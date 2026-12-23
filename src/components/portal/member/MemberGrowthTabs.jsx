import { INTEREST_CATEGORIES } from "../../../constants";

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

export function MemberProjectsTab({
  userRole,
  projects,
  searchProjects,
  setSearchProjects,
  showProjectForm,
  setShowProjectForm,
  newProject,
  setNewProject,
  busyAction,
  onCreateProject,
}) {
  return (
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
        {userRole !== "participant" && (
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
        <form className="mp-panel" onSubmit={onCreateProject}>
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
        {projects.map((pr) => (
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
  );
}

export function MemberLeaderboardTab({ user, registrationsCount, leaderboard, userRankEntry }) {
  return (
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
          <strong>{userRankEntry?.eventsCount ?? registrationsCount}</strong>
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
  );
}

export function MemberSkillsTab({
  trackInput,
  setTrackDraft,
  skillInput,
  setSkillInput,
  skillsList,
  setSkillsDraft,
  bioInput,
  setBioDraft,
  busyAction,
  onAddSkillTag,
  onSaveSkills,
}) {
  return (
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

      <form className="mp-panel" onSubmit={onSaveSkills}>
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
                onClick={() => onAddSkillTag(skillInput)}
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
              onClick={() => onAddSkillTag(s)}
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
  );
}
