import Navbar from "../components/Navbar";
import heroGridBg from "../assets/hero_grid_bg.jpg";
import { JOIN_FORM_URL } from "../constants";
import "../styles/HomePage.css";

const TRACKS = [
  "HARDWARE",
  "SOFTWARE",
  "ARTIFICIAL INTELLIGENCE",
];

export default function HomePage() {
  return (
    <div className="home-page">
      <Navbar />

      {/* HERO SECTION MATCHING REFERENCE */}
      <section
        className="home-hero"
        aria-labelledby="home-heading"
        style={{ backgroundImage: `url(${heroGridBg})` }}
      >
        {/* Floating Retro Pixel Accents with Motion Trails */}
        <div className="home-pixel-accent home-pixel-accent--1" aria-hidden="true" />
        <div className="home-pixel-accent home-pixel-accent--2" aria-hidden="true" />
        <div className="home-pixel-accent home-pixel-accent--3" aria-hidden="true" />
        <div className="home-pixel-accent home-pixel-accent--4" aria-hidden="true" />
        <div className="home-pixel-accent home-pixel-accent--5" aria-hidden="true" />
        <div className="home-pixel-accent home-pixel-accent--6" aria-hidden="true" />
        <div className="home-pixel-accent home-pixel-accent--7" aria-hidden="true" />
        <div className="home-pixel-accent home-pixel-accent--8" aria-hidden="true" />

        <div className="home-hero__container">
          <p className="home-hero__eyebrow">THE COLLEGE COMMUNITY FOR HARDWARE MINDS</p>

          <h1 id="home-heading" className="home-hero__title">
            IOT<br />Club
          </h1>

          <h2 className="home-hero__subtitle">
            Where code meets the<br />physical world.
          </h2>

          <p className="home-hero__desc">
            A space to explore embedded systems, tinker with electronics, and turn
            curious ideas into connected things.
          </p>
        </div>

        {/* BOTTOM TRACKS */}
        <div className="home-hero__container">
          <div className="home-hero__tracks" role="list" aria-label="Club Focus Areas">
            {TRACKS.map((track) => (
              <span key={track} className="home-hero__track" role="listitem">
                {track}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* JOIN BANNER */}
      <section className="home-join" aria-labelledby="home-join-heading">
        <div className="home-join__inner">
          <div className="home-join__text">
            <p className="home-join__eyebrow">YOUR NEXT CONNECTION</p>
            <h2 id="home-join-heading" className="home-join__headline">
              You don't need to know it all.
            </h2>
            <p className="home-join__subtext">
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
            className="home-join__btn"
          >
            Join the club <span aria-hidden="true">↗</span>
          </a>
        </div>
      </section>
    </div>
  );
}

