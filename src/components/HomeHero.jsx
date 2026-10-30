import heroGridBg from "../assets/hero_grid_bg.jpg";
import HomeTracksBadge from "./HomeTracksBadge";
import BlueprintCanvas from "./BlueprintCanvas";
import { TRACKS } from "../constants";
import "../styles/HomeHero.css";

export default function HomeHero() {
  return (
    <section
      className="home-hero"
      aria-labelledby="home-heading"
      style={{ backgroundImage: `url(${heroGridBg})` }}
    >
      {/* Live Responsive Interactive Blueprint Canvas Engine */}
      <BlueprintCanvas />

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
        <HomeTracksBadge tracks={TRACKS} />
      </div>
    </section>
  );
}
