import Navbar from "../components/Navbar";
import HomeHero from "../components/HomeHero";
import JoinBanner from "../components/JoinBanner";
import "../styles/HomePage.css";

export default function HomePage() {
  return (
    <div className="home-page">
      <Navbar />
      <HomeHero />
      <JoinBanner
        headingId="home-join-heading"
        sectionClassName="home-join"
        innerClassName="home-join__inner"
        textClassName="home-join__text"
        eyebrowClassName="home-join__eyebrow"
        headlineClassName="home-join__headline"
        subtextClassName="home-join__subtext"
        btnClassName="home-join__btn"
      />
    </div>
  );
}
