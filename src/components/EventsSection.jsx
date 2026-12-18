import { useState, useRef, useEffect } from "react";
import eventCardFrame from "../assets/figma/event_card_frame.png";
import buttonYellow from "../assets/figma/button_y1.png";
import { UPCOMING_EVENTS, PAST_EVENTS } from "../constants";
import { apiRequest } from "../lib/apiClient";
import { resolvePortalImage } from "../lib/assetMap";
import "../styles/EventsSection.css";

function EventCard({ event, onAction }) {
  const isExternal = Boolean(event.href) && event.eventGroup === "upcoming";

  return (
    <article className="event-card">
      {/* Photo sitting behind the cutout window of event_card_frame.png */}
      <div className="event-card__photo-slot">
        <img
          src={event.image}
          alt={event.title}
          className="event-card__photo"
          loading="lazy"
          draggable={false}
        />
      </div>

      {/* Pixel Parchment Card Frame */}
      <div className="event-card__frame-wrap" aria-hidden="true">
        <img
          src={eventCardFrame}
          alt=""
          className="event-card__frame-img"
          draggable={false}
        />
      </div>

      {/* Top-Left Yellow Date Badge */}
      <div className="event-card__date">
        <span>{event.day}</span>
        <span>{event.month}</span>
      </div>

      {/* Title & Description */}
      <div className="event-card__meta">
        <h4 className="event-card__title">{event.title}</h4>
        <p className="event-card__desc">{event.desc}</p>
      </div>

      {/* Bottom Action Button (Register / View) */}
      {isExternal ? (
        <a
          href={event.href}
          target="_blank"
          rel="noopener noreferrer"
          className="event-card__action"
          aria-label={`${event.actionLabel} for ${event.title}`}
        >
          <img
            src={buttonYellow}
            alt=""
            className="event-card__action-bg"
            aria-hidden="true"
            draggable={false}
          />
          <span className="event-card__action-label">{event.actionLabel}</span>
        </a>
      ) : (
        <button
          type="button"
          className="event-card__action"
          aria-label={`${event.actionLabel} ${event.title}`}
          onClick={() => onAction(event)}
        >
          <img
            src={buttonYellow}
            alt=""
            className="event-card__action-bg"
            aria-hidden="true"
            draggable={false}
          />
          <span className="event-card__action-label">{event.actionLabel}</span>
        </button>
      )}
    </article>
  );
}

export default function EventsSection({ eventsSection = null, events = null }) {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpEmail, setRsvpEmail] = useState("");
  const [rsvpState, setRsvpState] = useState({ status: "idle", message: "" });
  const dialogRef = useRef(null);

  const sectionTitle = eventsSection?.title || "Events";
  const sectionSubtitle =
    eventsSection?.subtitle || "Join us in exciting competitions and educational events";

  const apiEvents = Array.isArray(events)
    ? events.map((ev) => ({
        ...ev,
        image: resolvePortalImage(ev.imageUrl, ev.imageKey, "event_photo_1"),
      }))
    : [];

  const upcomingList =
    apiEvents.length > 0
      ? apiEvents.filter((e) => e.eventGroup === "upcoming")
      : UPCOMING_EVENTS.map((e) => ({ ...e, eventGroup: "upcoming" }));

  const pastList =
    apiEvents.length > 0
      ? apiEvents.filter((e) => e.eventGroup === "past")
      : PAST_EVENTS.map((e) => ({ ...e, eventGroup: "past" }));

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedEvent && !dialog.open) {
      dialog.showModal();
    } else if (!selectedEvent && dialog.open) {
      dialog.close();
    }
  }, [selectedEvent]);

  const handleClose = () => {
    setSelectedEvent(null);
    setRsvpState({ status: "idle", message: "" });
  };

  const handleRsvpSubmit = async (e) => {
    e.preventDefault();
    if (!selectedEvent?.id) return;
    setRsvpState({ status: "submitting", message: "" });
    try {
      const res = await apiRequest(`/events/${selectedEvent.id}/participate`, {
        method: "POST",
        body: { fullName: rsvpName.trim(), email: rsvpEmail.trim() },
      });
      setRsvpState({
        status: "success",
        message: `Registration ${res.data.status} for ${res.data.eventTitle} (${res.data.email}).`,
      });
    } catch (err) {
      setRsvpState({ status: "error", message: err.message });
    }
  };

  return (
    <section id="events" tabIndex={-1} className="events-section" aria-labelledby="events-heading">
      <div className="events-section__inner">
        <div className="events-section__divider" aria-hidden="true" />

        <div className="events-section__header">
          <h2 id="events-heading" className="events-section__title">
            {sectionTitle}
          </h2>
          <p className="events-section__subtitle">{sectionSubtitle}</p>
        </div>

        {/* Upcoming Events */}
        <div className="events-group">
          <h3 className="events-group__heading">Upcoming Events</h3>
          <div className="events-group__grid">
            {upcomingList.map((ev) => (
              <EventCard key={ev.id} event={ev} onAction={setSelectedEvent} />
            ))}
          </div>
        </div>

        {/* Past Events */}
        <div className="events-group">
          <h3 className="events-group__heading">Past Events</h3>
          <div className="events-group__grid">
            {pastList.map((ev) => (
              <EventCard key={ev.id} event={ev} onAction={setSelectedEvent} />
            ))}
          </div>
        </div>
      </div>

      {/* Native <dialog> lightbox for Event Details / RSVP */}
      <dialog
        ref={dialogRef}
        className="event-dialog"
        aria-labelledby="event-dialog-title"
        onClose={handleClose}
        onClick={(e) => {
          if (e.target === dialogRef.current) handleClose();
        }}
      >
        {selectedEvent && (
          <div className="event-dialog__box">
            <div className="event-dialog__top">
              <span className="event-dialog__badge">
                {selectedEvent.day} {selectedEvent.month}
              </span>
              <button
                type="button"
                className="event-dialog__close"
                onClick={handleClose}
                aria-label="Close event preview"
              >
                ✕
              </button>
            </div>
            <div className="event-dialog__media">
              <img src={selectedEvent.image} alt={selectedEvent.title} />
            </div>
            <h3 id="event-dialog-title" className="event-dialog__title">
              {selectedEvent.title}
            </h3>
            <p className="event-dialog__desc">{selectedEvent.desc}</p>

            {selectedEvent.eventGroup === "upcoming" && !selectedEvent.href && (
              <form className="event-dialog__rsvp" onSubmit={handleRsvpSubmit}>
                <p className="event-dialog__rsvp-heading">Quick RSVP (Saved in MongoDB)</p>
                <div className="event-dialog__rsvp-fields">
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    required
                  />
                  <input
                    type="email"
                    placeholder="you@college.edu"
                    value={rsvpEmail}
                    onChange={(e) => setRsvpEmail(e.target.value)}
                    required
                  />
                  <button
                    type="submit"
                    className="event-dialog__rsvp-btn"
                    disabled={rsvpState.status === "submitting"}
                  >
                    {rsvpState.status === "submitting" ? "Registering..." : "Confirm RSVP"}
                  </button>
                </div>
                {rsvpState.message && (
                  <p
                    className={`event-dialog__rsvp-msg ${
                      rsvpState.status === "error" ? "is-error" : "is-success"
                    }`}
                  >
                    {rsvpState.message}
                  </p>
                )}
              </form>
            )}
          </div>
        )}
      </dialog>
    </section>
  );
}
