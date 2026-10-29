import Navbar from "../components/Navbar";
import heroGridBg from "../assets/hero_grid_bg.jpg";
import member7 from "../assets/member_7.jpg";
import member5 from "../assets/member_5.jpg";
import member2 from "../assets/member_2.jpg";
import member4 from "../assets/member_4.jpg";
import member6 from "../assets/member_6.jpg";
import member3 from "../assets/member_3.jpg";
import member1 from "../assets/member_1.jpg";
import member8 from "../assets/member_8.jpg";
import { JOIN_FORM_URL } from "../constants";
import "../styles/PeoplePage.css";

// 8 members in the exact requested order with details from reference:
// 1) member_7 2) member_5 3) member_2 4) member_4 5) member_6 6) member_3 7) member_1 8) member_8
const MEMBERS = [
  {
    id: "member-7",
    src: member7,
    name: "Mithlesh Saini",
    role: "President",
  },
  {
    id: "member-5",
    src: member5,
    name: "Harshita Pishwe",
    role: "Operations lead",
  },
  {
    id: "member-2",
    src: member2,
    name: "Rishabh Sharma",
    role: "Tech lead",
  },
  {
    id: "member-4",
    src: member4,
    name: "Uday Singh Hada",
    role: "Event Management Lead",
  },
  {
    id: "member-6",
    src: member6,
    name: "Divyanshi Kaushal",
    role: "Secretary",
  },
  {
    id: "member-3",
    src: member3,
    name: "Astha Pal",
    role: "Content & PR Lead",
  },
  {
    id: "member-1",
    src: member1,
    name: "Abhay Kumar",
    role: "Creative & Design Lead",
  },
  {
    id: "member-8",
    src: member8,
    name: "Ayush Anand",
    role: "Outreach & Sponsorship lead",
  },
];

export default function PeoplePage() {
  return (
    <div className="people-page">
      <Navbar />

      {/* PEOPLE GRID SECTION */}
      <section
        className="people-hero"
        aria-label="IoT Club Team Members"
        style={{ backgroundImage: `url(${heroGridBg})` }}
      >
        <div className="people-container">
          {/* Floating Retro Pixel Accents */}
          <div className="people-deco people-deco--1" aria-hidden="true" />
          <div className="people-deco people-deco--2" aria-hidden="true" />

          {/* 4x2 Grid of Team Members */}
          <div className="people-grid">
            {MEMBERS.map((member) => (
              <div key={member.id} className="people-item">
                <div className="people-card">
                  <img
                    src={member.src}
                    alt={member.name}
                    className="people-card__img"
                    loading="lazy"
                    draggable={false}
                  />
                </div>
                <div className="people-info">
                  <h3 className="people-info__name">{member.name}</h3>
                  <p className="people-info__role">{member.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* JOIN BANNER */}
      <section className="people-join" aria-labelledby="people-join-heading">
        <div className="people-join__inner">
          <div className="people-join__text">
            <p className="people-join__eyebrow">YOUR NEXT CONNECTION</p>
            <h2 id="people-join-heading" className="people-join__headline">
              You don't need to know it all.
            </h2>
            <p className="people-join__subtext">
              Start with a question, join a hands-on session, or bring an idea
              to build together. New to hardware? Curiosity is enough. We'll
              figure out the rest together.
            </p>
          </div>
          <a
            href={JOIN_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            id="join-club-btn"
            className="people-join__btn"
          >
            Join the club <span aria-hidden="true">↗</span>
          </a>
        </div>
      </section>
    </div>
  );
}
