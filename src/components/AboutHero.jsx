import chipHero from "../assets/chip_hero.jpg";
import heroGridBg from "../assets/hero_grid_bg.jpg";
import ExploreCard from "./ExploreCard";
import BlueprintCanvas from "./BlueprintCanvas";
import { EXPLORE_CARDS } from "../constants";
import "../styles/AboutHero.css";

export default function AboutHero() {
  return (
    <section
      className="about-hero"
      aria-labelledby="about-heading"
      style={{ backgroundImage: `url(${heroGridBg})` }}
    >
      {/* Live Responsive Interactive Blueprint Canvas Engine */}
      <BlueprintCanvas />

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
            <ExploreCard key={card.id} {...card} />
          ))}
        </div>
      </div>
    </section>
  );
}
