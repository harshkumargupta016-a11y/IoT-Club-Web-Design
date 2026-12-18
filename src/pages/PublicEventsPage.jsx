import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import PublicPortalShell from "../components/PublicPortalShell";
import { UPCOMING_EVENTS, PAST_EVENTS } from "../constants";
import { apiRequest } from "../lib/apiClient";
import { resolvePortalImage } from "../lib/assetMap";
import { useAuth } from "../lib/authStore";

const EVENT_TYPE_OPTIONS = ["workshop", "seminar", "competition", "meetup", "session"];

const FALLBACK_EVENTS = [
  ...UPCOMING_EVENTS.map((ev) => ({
    ...ev,
    description: ev.desc,
    type: "workshop",
    mode: "in_person",
    status: "published",
    venue: "SOI Lab, DAVV",
    registeredCount: 0,
  })),
  ...PAST_EVENTS.map((ev) => ({
    ...ev,
    description: ev.desc,
    type: "session",
    mode: "in_person",
    status: "completed",
    venue: "SOI Seminar Hall",
    registeredCount: 0,
  })),
];

export default function PublicEventsPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [events, setEvents] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (typeFilter) params.set("type", typeFilter);
      const qs = params.toString();

      apiRequest(`/events${qs ? `?${qs}` : ""}`)
        .then((res) => {
          if (active) {
            setEvents(
              (res?.data || []).map((ev) => ({
                ...ev,
                image: resolvePortalImage(ev.imageUrl, ev.imageKey, "event_photo_1"),
              }))
            );
            setLoading(false);
          }
        })
        .catch(() => {
          if (active) {
            const q = search.trim().toLowerCase();
            setEvents(
              FALLBACK_EVENTS.filter((ev) => {
                if (typeFilter && ev.type !== typeFilter) return false;
                if (q && !`${ev.title} ${ev.description} ${ev.venue}`.toLowerCase().includes(q)) {
                  return false;
                }
                return true;
              })
            );
            setLoading(false);
          }
        });
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, typeFilter]);

  return (
    <PublicPortalShell
      activeRoute="events"
      eyebrow="EVENTS CALENDAR"
      title="Events & Competitions"
      subtitle="Browse upcoming sessions, workshops, and hardware competitions. Visitors, non-members, and club members can participate directly below."
      heroTone="teal"
      heroAction={
        user ? (
          <Link to="/admin" className="brutal-btn">
            OPEN DASHBOARD VIEW
          </Link>
        ) : (
          <Link to="/register" className="brutal-btn">
            GET PARTICIPANT PASS
          </Link>
        )
      }
    >
      <div className="brutal-toolbar">
        <div className="brutal-field">
          <label htmlFor="pub-ev-search" className="brutal-field__label">
            SEARCH EVENTS
          </label>
          <input
            id="pub-ev-search"
            type="search"
            className="brutal-input"
            placeholder="Title, venue, topic..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="brutal-field">
          <label htmlFor="pub-ev-type" className="brutal-field__label">
            EVENT TYPE
          </label>
          <select
            id="pub-ev-type"
            className="brutal-select"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="">All types</option>
            {EVENT_TYPE_OPTIONS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="portal-empty-box">
          <p className="portal-empty-box__title">Loading events...</p>
        </div>
      ) : !events || events.length === 0 ? (
        <div className="portal-empty-box">
          <p className="portal-empty-box__title">No events match your current filters</p>
          <p className="portal-empty-box__desc">
            Published workshops, technical sessions, and club competitions will appear here as soon as they are announced.
          </p>
        </div>
      ) : (
        <div className="brutal-grid">
          {events.map((ev) => (
            <article key={ev.id} className="brutal-card">
              <div>
                <img src={ev.image} alt={ev.title} className="brutal-card__media" loading="lazy" />

                <div className="brutal-card__badges">
                  <span
                    className={`brutal-pill ${
                      ev.type === "competition" ? "brutal-pill--yellow" : "brutal-pill--teal"
                    }`}
                  >
                    {ev.type || "workshop"}
                  </span>
                  <span className="brutal-pill">
                    {(ev.mode || "in_person").replace("_", " ")}
                  </span>
                  <span className="brutal-pill brutal-pill--navy">{ev.status}</span>
                </div>

                <h2 className="brutal-card__title">
                  <Link to={`/events/${ev.id}`}>{ev.title}</Link>
                </h2>
                <p className="brutal-card__desc">{ev.description || ev.desc}</p>
              </div>

              <div>
                <div className="brutal-card__meta">
                  <span>
                    {ev.day} {ev.month} {ev.venue ? `· ${ev.venue}` : ""}
                  </span>
                  <span>
                    Registered: {ev.registeredCount || 0}
                    {ev.capacity ? ` / ${ev.capacity}` : ""}
                  </span>
                </div>

                <div className="brutal-card__actions">
                  <Link to={`/events/${ev.id}`} className="brutal-btn">
                    {ev.status === "published" ? "Participate / Details" : "View Recap"}
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </PublicPortalShell>
  );
}
