import { BUNDLED_IMAGE_MAP } from "../../../lib/assetMap";

export function AdminCmsTab({
  homeConfig,
  setHomeConfig,
  newPerson,
  setNewPerson,
  busyAction,
  onSaveHomeConfig,
  onAddPerson,
  onRemovePerson,
}) {
  if (!homeConfig) return null;

  const rosterImageKeys = Object.keys(BUNDLED_IMAGE_MAP).filter(
    (k) => k.startsWith("member_") || k.startsWith("faculty_")
  );

  return (
    <>
      <div className="mp-header">
        <div>
          <h1 id="admin-main-heading" tabIndex={-1} className="mp-title">
            Home &amp; People CMS
          </h1>
          <p className="mp-subtitle">Edit landing page copy and manage faculty/team cards.</p>
        </div>
      </div>

      <form onSubmit={onSaveHomeConfig}>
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
                  {rosterImageKeys.map((k) => (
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
              <div className="mp-panel-split">
                <input
                  className="mp-input"
                  placeholder="Email (optional, for direct Connect)"
                  value={newPerson.email}
                  onChange={(e) => setNewPerson({ ...newPerson, email: e.target.value })}
                />
                <input
                  className="mp-input"
                  placeholder="LinkedIn URL (optional)"
                  value={newPerson.linkedinUrl}
                  onChange={(e) => setNewPerson({ ...newPerson, linkedinUrl: e.target.value })}
                />
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  className="mp-input"
                  placeholder="Role (e.g. Embedded Lead)"
                  value={newPerson.role}
                  onChange={(e) => setNewPerson({ ...newPerson, role: e.target.value })}
                />
                <button type="button" className="mp-btn mp-btn--ghost" onClick={onAddPerson}>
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
                      {person.email ? ` · ${person.email}` : ""}
                      {person.linkedinUrl ? " · LinkedIn" : ""}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="mp-btn mp-btn--ghost"
                    onClick={() => onRemovePerson(person.id)}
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
  );
}

export function AdminUsersTab({ currentUser, users, isAdmin, busyAction, onUpdateUser }) {
  return (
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
                          disabled={u.id === currentUser.id || busyAction}
                          onChange={(e) => onUpdateUser(u.id, { role: e.target.value })}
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
                          disabled={u.id === currentUser.id || busyAction}
                          onClick={() =>
                            onUpdateUser(u.id, {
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
  );
}

export function AdminLogsTab({ auditLogs }) {
  return (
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
  );
}
