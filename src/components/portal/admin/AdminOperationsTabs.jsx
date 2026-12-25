import { Link } from "react-router-dom";

export function AdminOverviewTab({
  pendingApps,
  usersCount,
  eventsCount,
  pendingProjectsCount,
  auditLogs,
  isAdmin,
  busyAction,
  onReviewApplication,
}) {
  return (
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
          <strong>{usersCount}</strong>
        </div>
        <div className="mp-stat-card">
          <span>Club Events</span>
          <strong>{eventsCount}</strong>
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
                        onClick={() => onReviewApplication(app.id, "approved")}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="mp-btn mp-btn--danger"
                        disabled={busyAction}
                        onClick={() => onReviewApplication(app.id, "rejected")}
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
  );
}

export function AdminMembershipTab({
  applications,
  appSearch,
  setAppSearch,
  appStatusFilter,
  setAppStatusFilter,
  whitelist,
  whitelistEmail,
  setWhitelistEmail,
  isAdmin,
  busyAction,
  onReviewApplication,
  onAddWhitelist,
  onDeleteWhitelist,
}) {
  return (
    <>
      <div className="mp-header">
        <div>
          <h1 id="admin-main-heading" tabIndex={-1} className="mp-title">
            Membership Applications &amp; Whitelist
          </h1>
          <p className="mp-subtitle">
            Approving an applicant whitelists their email and sends them the /register invite email.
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
          <h2>Applications ({applications.length})</h2>
          {applications.length === 0 ? (
            <p className="mp-subtitle">No applications match the current filter.</p>
          ) : (
            <div className="mp-list">
              {applications.map((app) => (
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
                      Year {app.yearOfStudy || 1} · {app.interestCategory} — {app.interestSubCategory}
                      {app.connectTarget ? ` · Connect: ${app.connectTarget}` : ""}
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
                          onClick={() => onReviewApplication(app.id, "approved")}
                        >
                          Approve &amp; Email
                        </button>
                      )}
                      {app.status !== "rejected" && (
                        <button
                          type="button"
                          className="mp-btn mp-btn--danger"
                          disabled={busyAction}
                          onClick={() => onReviewApplication(app.id, "rejected")}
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
            <form onSubmit={onAddWhitelist} style={{ display: "flex", gap: 8, marginBottom: 16 }}>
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
                      onClick={() => onDeleteWhitelist(entry.id)}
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
  );
}

export function AdminHackathonsTab({
  hackathons,
  newHackathon,
  setNewHackathon,
  busyAction,
  onCreateHackathon,
  onDeleteHackathon,
}) {
  return (
    <>
      <div className="mp-header">
        <div>
          <h1 id="admin-main-heading" tabIndex={-1} className="mp-title">
            Hackathons Manager
          </h1>
          <p className="mp-subtitle">
            Schedule hardware sprints visible on /hackathons and /portal.
          </p>
        </div>
      </div>

      <div className="mp-panel-split">
        <form className="mp-panel" onSubmit={onCreateHackathon}>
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
                onChange={(e) => setNewHackathon({ ...newHackathon, description: e.target.value })}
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
                    onClick={() => onDeleteHackathon(hk.id)}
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
  );
}
