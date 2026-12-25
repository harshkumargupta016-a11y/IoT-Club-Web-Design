import { useEffect, useRef, useState } from "react";
import MemberCard from "./MemberCard";
import { FACULTY, MEMBERS } from "../constants";
import { resolvePortalImage } from "../lib/assetMap";
import "../styles/PeopleGrid.css";

function scrollToJoinForm(personName, onSelectPerson) {
  if (onSelectPerson) {
    onSelectPerson(personName);
  }
  const joinEl = document.getElementById("join");
  if (joinEl) {
    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    joinEl.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
    const inputEl = document.getElementById("connect-name");
    if (inputEl) {
      setTimeout(() => inputEl.focus({ preventScroll: true }), 450);
    }
  }
}

export default function PeopleGrid({ peopleSection = null, onSelectPerson }) {
  const title = peopleSection?.title || "People";
  const subtitle = peopleSection?.subtitle || "The minds behind the workbench.";

  const [selectedPerson, setSelectedPerson] = useState(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const dialogRef = useRef(null);

  const apiPeople = Array.isArray(peopleSection?.people) ? peopleSection.people : [];
  const apiFaculty = apiPeople
    .filter((p) => p.group === "faculty")
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((p) => ({
      ...p,
      canConnect: p.canConnect ?? true,
      src: resolvePortalImage(p.imageUrl, p.imageKey, "faculty_1"),
    }));
  const apiTeam = apiPeople
    .filter((p) => p.group === "team")
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((p) => ({
      ...p,
      canConnect: p.canConnect ?? true,
      src: resolvePortalImage(p.imageUrl, p.imageKey, "member_1"),
    }));

  const facultyList = apiFaculty.length > 0 ? apiFaculty : FACULTY;
  const teamList = apiTeam.length > 0 ? apiTeam : MEMBERS;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selectedPerson && !dialog.open) {
      dialog.showModal();
    } else if (!selectedPerson && dialog.open) {
      dialog.close();
    }
  }, [selectedPerson]);

  const handleConnectCard = (person) => {
    const hasDirectContact = Boolean(person.email?.trim() || person.linkedinUrl?.trim());
    if (hasDirectContact) {
      setCopiedEmail(false);
      setSelectedPerson(person);
      return;
    }
    scrollToJoinForm(person.name, onSelectPerson);
  };

  const handleCopyEmail = async (email) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <section id="people" tabIndex={-1} className="people-section" aria-labelledby="people-heading">
      <div className="people-section__inner">
        <div className="people-section__divider" aria-hidden="true" />

        <div className="people-section__header">
          <h2 id="people-heading" className="people-section__title">
            {title}
          </h2>
          <p className="people-section__subtitle">{subtitle}</p>
        </div>

        {/* Centered Faculty Leadership Row */}
        <div className="people-faculty-grid" aria-label="Faculty Advisors">
          {facultyList.map((person) => (
            <MemberCard key={person.id} group="faculty" {...person} onConnect={handleConnectCard} />
          ))}
        </div>

        {/* Student Team Grid (8 Members in exact order) */}
        <div className="people-team-grid" aria-label="Student Leadership Team">
          {teamList.map((member) => (
            <MemberCard key={member.id} group="team" {...member} onConnect={handleConnectCard} />
          ))}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className="people-connect-dialog"
        aria-labelledby="people-connect-title"
        onCancel={() => setSelectedPerson(null)}
        onClick={(e) => {
          if (e.target === dialogRef.current) setSelectedPerson(null);
        }}
      >
        {selectedPerson && (
          <div className="people-connect-dialog__box">
            <div className="people-connect-dialog__top">
              <span className="people-connect-dialog__badge">
                {selectedPerson.group === "faculty" ? "FACULTY ADVISOR" : "CLUB TEAM"}
              </span>
              <button
                type="button"
                className="people-connect-dialog__close"
                aria-label="Close connect popup"
                onClick={() => setSelectedPerson(null)}
              >
                ✕
              </button>
            </div>

            <div className="people-connect-dialog__profile">
              <img
                src={selectedPerson.src}
                alt={selectedPerson.name}
                className="people-connect-dialog__avatar"
              />
              <div>
                <h3 id="people-connect-title" className="people-connect-dialog__name">
                  {selectedPerson.name}
                </h3>
                <p className="people-connect-dialog__role">
                  {String(selectedPerson.role || "").replace(/\n/g, " · ")}
                </p>
              </div>
            </div>

            <div className="people-connect-dialog__rows">
              {selectedPerson.email && (
                <div className="people-connect-dialog__row">
                  <div>
                    <div className="people-connect-dialog__label">EMAIL</div>
                    <a
                      href={`mailto:${selectedPerson.email}`}
                      className="people-connect-dialog__value"
                    >
                      {selectedPerson.email}
                    </a>
                  </div>
                  <button
                    type="button"
                    className="people-connect-dialog__copy"
                    onClick={() => handleCopyEmail(selectedPerson.email)}
                  >
                    {copiedEmail ? "Copied ✓" : "Copy"}
                  </button>
                </div>
              )}

              {selectedPerson.linkedinUrl && (
                <div className="people-connect-dialog__row">
                  <div>
                    <div className="people-connect-dialog__label">LINKEDIN</div>
                    <a
                      href={selectedPerson.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="people-connect-dialog__value"
                    >
                      {selectedPerson.linkedinUrl}
                    </a>
                  </div>
                  <a
                    href={selectedPerson.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="people-connect-dialog__copy"
                  >
                    Open ↗
                  </a>
                </div>
              )}
            </div>

            <button
              type="button"
              className="people-connect-dialog__cta"
              onClick={() => {
                const name = selectedPerson.name;
                setSelectedPerson(null);
                scrollToJoinForm(name, onSelectPerson);
              }}
            >
              Connect via Membership Form ↓
            </button>
          </div>
        )}
      </dialog>
    </section>
  );
}
