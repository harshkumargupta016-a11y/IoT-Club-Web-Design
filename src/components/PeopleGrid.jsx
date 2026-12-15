import MemberCard from "./MemberCard";
import { FACULTY, MEMBERS } from "../constants";
import "../styles/PeopleGrid.css";

export default function PeopleGrid({ onSelectPerson }) {
  return (
    <section id="people" tabIndex={-1} className="people-section" aria-labelledby="people-heading">
      <div className="people-section__inner">
        <div className="people-section__divider" aria-hidden="true" />

        <div className="people-section__header">
          <h2 id="people-heading" className="people-section__title">
            People
          </h2>
          <p className="people-section__subtitle">
            The minds behind the workbench.
          </p>
        </div>

        {/* Centered Faculty Leadership Row (2 Cards) */}
        <div className="people-faculty-grid" aria-label="Faculty Advisors">
          {FACULTY.map((person) => (
            <MemberCard key={person.id} {...person} onConnect={onSelectPerson} />
          ))}
        </div>

        {/* 4x2 Student Team Grid (8 Members in exact order) */}
        <div className="people-team-grid" aria-label="Student Leadership Team">
          {MEMBERS.map((member) => (
            <MemberCard key={member.id} {...member} onConnect={onSelectPerson} />
          ))}
        </div>
      </div>
    </section>
  );
}
