import heroGridBg from "../assets/hero_grid_bg.jpg";
import MemberCard from "./MemberCard";
import BlueprintCanvas from "./BlueprintCanvas";
import { MEMBERS } from "../constants";
import "../styles/PeopleGrid.css";

export default function PeopleGrid() {
  return (
    <section
      className="people-hero"
      aria-label="IoT Club Team Members"
      style={{ backgroundImage: `url(${heroGridBg})` }}
    >
      {/* Live Responsive Interactive Blueprint Canvas Engine */}
      <BlueprintCanvas />

      <div className="people-container">
        {/* Floating Retro Pixel Accents */}
        <div className="people-deco people-deco--1" aria-hidden="true" />
        <div className="people-deco people-deco--2" aria-hidden="true" />

        {/* 4x2 Grid of Team Members */}
        <div className="people-grid">
          {MEMBERS.map((member) => (
            <MemberCard key={member.id} {...member} />
          ))}
        </div>
      </div>
    </section>
  );
}
