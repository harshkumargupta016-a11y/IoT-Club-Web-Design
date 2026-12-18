import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import PublicPortalShell from "../components/PublicPortalShell";
import { JOIN_FORM_URL } from "../constants";
import { apiRequest } from "../lib/apiClient";
import { resolvePortalImage } from "../lib/assetMap";

export default function PublicEventDetailPage() {
  const { id } = useParams();
  const [ev, setEv] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [rsvpResult, setRsvpResult] = useState({ type: "", msg: "" });

  useEffect(() => {
    let active = true;
    apiRequest(`/events/${id}`)
      .then((res) => {
        if (active) {
          setEv({
            ...res.data,
            image: resolvePortalImage(res.data.imageUrl, res.data.imageKey, "event_photo_1"),
          });
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setErrorMsg(err.message || "Event not found.");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleParticipate = async (e) => {
    e.preventDefault();
    setRsvpResult({ type: "", msg: "" });
    try {
      const res = await apiRequest(`/events/${ev.id}/participate`, {
        method: "POST",
        body: { fullName: fullName.trim(), email: email.trim(), notes: notes.trim() },
      });
      setRsvpResult({
        type: "ok",
        msg: `Registration ${res.data.status} for ${res.data.eventTitle} (${res.data.email}).`,
      });
      setFullName("");
      setEmail("");
      setNotes("");
    } catch (err) {
      setRsvpResult({ type: "err", msg: err.message || "Registration failed." });
    }
  };

  return (
    <PublicPortalShell
      activeRoute="events"
      eyebrow="EVENT DETAILS"
      title={ev?.title || "IoT Club Event"}
      subtitle={ev ? `${ev.day} ${ev.month} · ${ev.venue || "SOI DAVV"}` : "Workshop & Session"}
      heroTone="teal"
    >
      <Link to="/events" className="brutal-back-link">
        ← Back to Events Calendar
      </Link>

      {loading ? (
        <div className="portal-empty-box">
          <p className="portal-empty-box__title">Loading event...</p>
        </div>
      ) : errorMsg || !ev ? (
        <div className="portal-empty-box">
          <p className="portal-empty-box__title">Event unavailable</p>
          <p className="portal-empty-box__desc">{errorMsg}</p>
        </div>
      ) : (
        <div className="brutal-detail-layout">
          <article className="brutal-card">
            <div>
              <img src={ev.image} alt={ev.title} className="brutal-card__media" />
              <div className="brutal-card__badges">
                <span className="brutal-pill brutal-pill--teal">{ev.type}</span>
                <span className="brutal-pill">{(ev.mode || "in_person").replace("_", " ")}</span>
                <span className="brutal-pill brutal-pill--navy">{ev.status}</span>
              </div>
              <h2 className="brutal-card__title">{ev.title}</h2>
              <p className="brutal-card__desc">{ev.description || ev.desc}</p>
            </div>
          </article>

          <aside className="brutal-card">
            <h3 className="brutal-card__title">Participate</h3>
            {ev.status !== "published" ? (
              <p className="brutal-card__desc">
                This session has already completed. Check upcoming sessions on the Events calendar.
              </p>
            ) : (
              <form className="apply-card__form" onSubmit={handleParticipate}>
                <div className="brutal-field">
                  <label className="brutal-field__label" htmlFor="ev-rsvp-name">
                    FULL NAME *
                  </label>
                  <input
                    id="ev-rsvp-name"
                    className="brutal-input"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your Full Name"
                    required
                  />
                </div>
                <div className="brutal-field">
                  <label className="brutal-field__label" htmlFor="ev-rsvp-email">
                    EMAIL ADDRESS *
                  </label>
                  <input
                    id="ev-rsvp-email"
                    type="email"
                    className="brutal-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                  />
                </div>
                <div className="brutal-field">
                  <label className="brutal-field__label" htmlFor="ev-rsvp-notes">
                    NOTES (OPTIONAL)
                  </label>
                  <input
                    id="ev-rsvp-notes"
                    className="brutal-input"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Hardware kit / team info"
                  />
                </div>
                <button type="submit" className="brutal-btn">
                  REGISTER FOR EVENT
                </button>
                {rsvpResult.msg && (
                  <p className="apply-field__error" style={rsvpResult.type === "ok" ? { color: "#0f5132" } : undefined}>
                    {rsvpResult.msg}
                  </p>
                )}
              </form>
            )}
            <a href={ev.href || JOIN_FORM_URL} target="_blank" rel="noopener noreferrer" className="brutal-btn brutal-btn--secondary">
              External Form ↗
            </a>
          </aside>
        </div>
      )}
    </PublicPortalShell>
  );
}
