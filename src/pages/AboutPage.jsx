import Navbar from "../components/Navbar";
import AboutHero from "../components/AboutHero";
import JoinBanner from "../components/JoinBanner";
import "../styles/AboutPage.css";

export default function AboutPage() {
  return (
    <div className="about-page">
      <Navbar />
      <AboutHero />
      <JoinBanner
        headingId="join-heading"
        sectionClassName="about-join"
        innerClassName="about-join__inner"
        textClassName="about-join__text"
        eyebrowClassName="about-join__eyebrow"
        headlineClassName="about-join__headline"
        subtextClassName="about-join__subtext"
        btnClassName="about-join__btn"
      />
    </div>
  );
}
