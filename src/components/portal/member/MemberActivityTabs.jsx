import PortalIcon from "../PortalIcon";

export function MemberRegistrationsTab({ user, registrations, busyAction, onCancelEvent }) {
  return (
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
                  <PortalIcon name="pin" size={14} />
                  <span>{reg.event?.venue || "SOI IoT Workbench Lab"}</span>
                </div>
              </div>
              <div className="mp-card__footer">
                <span>Registered {new Date(reg.createdAt).toLocaleDateString()}</span>
                <button
                  type="button"
                  className="mp-btn mp-btn--danger"
                  disabled={busyAction}
                  onClick={() => onCancelEvent(reg.eventId, reg.event?.title || reg.eventTitle)}
                >
                  Cancel RSVP
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

export function MemberAttendanceTab({ user, registrations, attendedCount }) {
  return (
    <>
      <div className="mp-header">
        <div>
          <h1 id="mp-main-heading" tabIndex={-1} className="mp-title">
            My Attendance
          </h1>
          <p className="mp-subtitle">Session check-ins and verified lab participation log.</p>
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
  );
}

export function MemberHackathonsTab({ hackathons }) {
  return (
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
  );
}

export function MemberInboxTab({ inboxData }) {
  const items = [...(inboxData.messages || []), ...(inboxData.announcements || [])];
  return (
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
        {items.map((item) => (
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
  );
}
