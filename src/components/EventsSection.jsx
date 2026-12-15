import { useState, useRef, useEffect } from "react";
import eventCardFrame from "../assets/figma/event_card_frame.png";
import buttonYellow from "../assets/figma/button_y1.png";
import { UPCOMING_EVENTS, PAST_EVENTS } from "../constants";
import "../styles/EventsSection.css";

function EventCard({ event, onView }) {
  const isExternal = Boolean(event.href);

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
          aria-label={`${event.actionLabel} ${event.title} details`}
          onClick={() => onView(event)}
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

export default function EventsSection() {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const dialogRef = useRef(null);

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
  };

  return (
    <section id="events" tabIndex={-1} className="events-section" aria-labelledby="events-heading">
      <div className="events-section__inner">
        <div className="events-section__divider" aria-hidden="true" />

        <div className="events-section__header">
          <h2 id="events-heading" className="events-section__title">
            Events
          </h2>
          <p className="events-section__subtitle">
            Join us in exciting competitions and educational events
          </p>
        </div>

        {/* Upcoming Events */}
        <div className="events-group">
          <h3 className="events-group__heading">Upcoming Events</h3>
          <div className="events-group__grid">
            {UPCOMING_EVENTS.map((ev) => (
              <EventCard key={ev.id} event={ev} />
            ))}
          </div>
        </div>

        {/* Past Events */}
        <div className="events-group">
          <h3 className="events-group__heading">Past Events</h3>
          <div className="events-group__grid">
            {PAST_EVENTS.map((ev) => (
              <EventCard key={ev.id} event={ev} onView={setSelectedEvent} />
            ))}
          </div>
        </div>
      </div>

      {/* Native <dialog> lightbox for Past Event details */}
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
          </div>
        )}
      </dialog>
    </section>
  );
}
