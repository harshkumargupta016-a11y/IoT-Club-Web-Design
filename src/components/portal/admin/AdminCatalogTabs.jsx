import { BUNDLED_IMAGE_MAP } from "../../../lib/assetMap";

export function AdminEventsTab({
  events,
  newEvent,
  setNewEvent,
  busyAction,
  onCreateEvent,
  onViewRsvps,
  onDeleteEvent,
}) {
  const eventCoverKeys = Object.keys(BUNDLED_IMAGE_MAP).filter((k) =>
    k.startsWith("event_photo_")
  );

  return (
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
        <form className="mp-panel" onSubmit={onCreateEvent}>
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
                  {eventCoverKeys.map((k) => (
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
                    {ev.day} {ev.month} · {ev.eventGroup.toUpperCase()} · {ev.registeredCount || 0}{" "}
                    RSVPs
                  </div>
                </div>
                <div className="mp-row-actions">
                  <button
                    type="button"
                    className="mp-btn mp-btn--ghost"
                    onClick={() => onViewRsvps(ev)}
                  >
                    RSVPs
                  </button>
                  <button
                    type="button"
                    className="mp-btn mp-btn--danger"
                    disabled={busyAction}
                    onClick={() => onDeleteEvent(ev.id)}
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
  );
}

export function AdminProjectsTab({
  projects,
  newProject,
  setNewProject,
  busyAction,
  onCreateProject,
  onReviewProject,
  onDeleteProject,
}) {
  return (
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
        <form className="mp-panel" onSubmit={onCreateProject}>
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
                        onClick={() => onReviewProject(pr.id, "active")}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="mp-btn mp-btn--danger"
                        disabled={busyAction}
                        onClick={() => onReviewProject(pr.id, "rejected")}
                      >
                        Reject
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    className="mp-btn mp-btn--ghost"
                    disabled={busyAction}
                    onClick={() => onDeleteProject(pr.id)}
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
  );
}
