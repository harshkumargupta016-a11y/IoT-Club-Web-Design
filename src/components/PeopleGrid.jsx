import MemberCard from "./MemberCard";
import { FACULTY, MEMBERS } from "../constants";
import { resolvePortalImage } from "../lib/assetMap";
import "../styles/PeopleGrid.css";

export default function PeopleGrid({ peopleSection = null, onSelectPerson }) {
  const title = peopleSection?.title || "People";
  const subtitle = peopleSection?.subtitle || "The minds behind the workbench.";

  const apiPeople = Array.isArray(peopleSection?.people) ? peopleSection.people : [];
  const apiFaculty = apiPeople
    .filter((p) => p.group === "faculty")
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((p) => ({
      ...p,
      src: resolvePortalImage(p.imageUrl, p.imageKey, "faculty_1"),
    }));
  const apiTeam = apiPeople
    .filter((p) => p.group === "team")
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .map((p) => ({
      ...p,
      src: resolvePortalImage(p.imageUrl, p.imageKey, "member_1"),
    }));

  const facultyList = apiFaculty.length > 0 ? apiFaculty : FACULTY;
  const teamList = apiTeam.length > 0 ? apiTeam : MEMBERS;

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
            <MemberCard key={person.id} {...person} onConnect={onSelectPerson} />
          ))}
        </div>

        {/* Student Team Grid */}
        <div className="people-team-grid" aria-label="Student Leadership Team">
          {teamList.map((member) => (
            <MemberCard key={member.id} {...member} onConnect={onSelectPerson} />
          ))}
        </div>
      </div>
    </section>
  );
}
