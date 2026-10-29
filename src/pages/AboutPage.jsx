import Navbar from "../components/Navbar";
import chipHero from "../assets/chip_hero.jpg";
import heroGridBg from "../assets/hero_grid_bg.jpg";
import { JOIN_FORM_URL } from "../constants";
import "../styles/AboutPage.css";

const EXPLORE_CARDS = [
  {
    id: "hardware-card",
    category: "HARDWARE",
    icon: "[+]",
    title: "Sense & connect",
    desc: "Explore sensors, circuits, and embedded systems. Build devices that respond to the world.",
  },
  {
    id: "software-card",
    category: "SOFTWARE",
    icon: "</>",
    title: "Code & control",
    desc: "Write the logic behind the hardware. Connect devices, move data, and bring prototypes to life.",
  },
  {
    id: "ai-card",
    category: "ARTIFICIAL INTELLIGENCE",
    icon: "{*}",
    title: "Learn & adapt",
    desc: "Experiment with models and real-world data. Explore what happens when connected things get smarter.",
  },
];

export default function AboutPage() {
  return (
    <div className="about-page">
      <Navbar />

      {/* HERO SECTION */}
      <section
        className="about-hero"
        aria-labelledby="about-heading"
        style={{ backgroundImage: `url(${heroGridBg})` }}
      >
        <div className="about-hero__content">
          <div className="about-hero__text">
            <p className="about-hero__breadcrumb">ABOUT / THE IOT CLUB</p>
            <h1 id="about-heading" className="about-hero__headline">
              A place for<br />hardware minds.
            </h1>
            <p className="about-hero__subtext">
              We're a college community of curious makers, coders, and tinkerers.
              We learn by trying, share what we discover, and turn ideas into
              things you can actually touch.
            </p>
          </div>

          <div className="about-hero__visual" aria-hidden="true">
            <div className="about-hero__chip-glow" />
            <img
              src={chipHero}
              alt="Glowing pixel microchip"
              className="about-hero__chip"
              draggable={false}
            />
            <p className="about-hero__chip-caption">
              IDEA → EXPERIMENT → SOMETHING REAL
            </p>
          </div>
        </div>

        {/* EXPLORE CARDS */}
        <div className="about-explore">
          <div className="about-explore__header">
            <span className="about-explore__label">WHAT WE EXPLORE &amp; BUILD</span>
            <span className="about-explore__cta" aria-hidden="true">
              Explore projects ↗
            </span>
          </div>

          <div className="about-explore__grid">
            {EXPLORE_CARDS.map((card) => (
              <article key={card.id} id={card.id} className="explore-card">
                <div className="explore-card__header">
                  <span className="explore-card__category">{card.category}</span>
                  <span className="explore-card__icon" aria-hidden="true">
                    {card.icon}
                  </span>
                </div>
                <h2 className="explore-card__title">{card.title}</h2>
                <p className="explore-card__desc">{card.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* JOIN BANNER */}
      <section className="about-join" aria-labelledby="join-heading">
        <div className="about-join__inner">
          <div className="about-join__text">
            <p className="about-join__eyebrow">YOUR NEXT CONNECTION</p>
            <h2 id="join-heading" className="about-join__headline">
              You don't need to know it all.
            </h2>
            <p className="about-join__subtext">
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
            className="about-join__btn"
          >
            Join the club <span aria-hidden="true">↗</span>
          </a>
        </div>
      </section>
    </div>
  );
}
