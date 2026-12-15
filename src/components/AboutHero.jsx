import floatingChip from "../assets/figma/floating_microcontroller.png";
import sectionLine from "../assets/figma/section_line.svg";
import ExploreCard from "./ExploreCard";
import { EXPLORE_CARDS } from "../constants";
import "../styles/AboutHero.css";

export default function AboutHero() {
  const handleExploreClick = (e) => {
    const eventsEl = document.getElementById("events");
    if (eventsEl) {
      e.preventDefault();
      const prefersReduced =
        window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      eventsEl.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
      eventsEl.focus({ preventScroll: true });
    }
  };

  return (
    <section id="about" tabIndex={-1} className="about-section" aria-labelledby="about-heading">
      <div className="about-section__inner">
        {/* Top Two-Column Intro */}
        <div className="about-community">
          <div className="about-community__text">
            <h2 id="about-heading" className="about-community__headline">
              A place for
              <br />
              hardware minds.
            </h2>
            <p className="about-community__subtext">
              We’re a college community of curious makers, coders, and tinkerers. We learn by
              trying, share what we discover, and turn ideas into things you can actually touch.
            </p>
          </div>

          <div className="about-community__visual" aria-hidden="true">
            <div className="about-community__chip-wrap">
              <img
                src={floatingChip}
                alt=""
                width={328}
                height={209}
                className="about-community__chip"
                draggable={false}
              />
            </div>
            <p className="about-community__caption">
              IDEA → EXPERIMENT → SOMETHING REAL
            </p>
          </div>
        </div>

        {/* Projects / What We Explore Subsection */}
        <div id="projects" tabIndex={-1} className="about-explore">
          <div className="about-explore__header">
            <span className="about-explore__label">WHAT WE EXPLORE &amp; BUILD</span>
            <div className="about-explore__line-wrap" aria-hidden="true">
              <img
                src={sectionLine}
                alt=""
                width={774}
                height={1}
                className="about-explore__line-svg"
                draggable={false}
              />
            </div>
            <a
              href="#events"
              className="about-explore__cta"
              onClick={handleExploreClick}
            >
              <span>Explore projects</span>
              <span aria-hidden="true"> ↗</span>
            </a>
          </div>

          <div className="about-explore__grid">
            {EXPLORE_CARDS.map((card) => (
              <ExploreCard key={card.id} {...card} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
