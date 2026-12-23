import PortalIcon from "../PortalIcon";
import { BUNDLED_IMAGE_MAP, resolvePortalImage } from "../../../lib/assetMap";
import { formatEventMonth, formatModeLabel } from "./eventFormatters";

/**
 * Searchable Events & Workshops directory inside the Member Portal.
 */
export default function MemberEventsTab({
  events,
  registeredEventIds,
  searchEvents,
  setSearchEvents,
  typeFilter,
  setTypeFilter,
  statusFilter,
  setStatusFilter,
  onSelectEvent,
}) {
  return (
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

      {events.length === 0 ? (
        <div className="mp-empty">
          <h2>No matching events</h2>
          <p>Adjust your search filters or check back for upcoming hardware sessions.</p>
        </div>
      ) : (
        <div className="mp-cards-grid">
          {events.map((ev) => {
            const isCompleted = ev.status === "completed" || ev.eventGroup === "past";
            const isRegistered = registeredEventIds.has(ev.id);
            const fallbackKey = "event_photo_1" in BUNDLED_IMAGE_MAP ? "event_photo_1" : undefined;
            const imgSrc = resolvePortalImage(ev.imageUrl, ev.imageKey, fallbackKey);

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
                    <PortalIcon name="calendar" size={14} />
                    <span>
                      {ev.day} {formatEventMonth(ev.month)} 2026, 4:00 pm
                    </span>
                  </div>
                  <div className="mp-meta-row">
                    <PortalIcon name="pin" size={14} />
                    <span>{ev.venue || "B Block, SOI"}</span>
                  </div>
                </div>

                <div className="mp-card__footer">
                  <span className="mp-meta-row">
                    <PortalIcon name="users" size={14} />
                    <span>{ev.registeredCount || 0} registered</span>
                  </span>
                  <button
                    type="button"
                    className="mp-link-btn"
                    onClick={() => onSelectEvent(ev)}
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
  );
}
