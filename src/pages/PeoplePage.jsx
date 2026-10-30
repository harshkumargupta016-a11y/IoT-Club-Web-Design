import Navbar from "../components/Navbar";
import PeopleGrid from "../components/PeopleGrid";
import JoinBanner from "../components/JoinBanner";
import "../styles/PeoplePage.css";

export default function PeoplePage() {
  return (
    <div className="people-page">
      <Navbar />
      <PeopleGrid />
      <JoinBanner
        headingId="people-join-heading"
        sectionClassName="people-join"
        innerClassName="people-join__inner"
        textClassName="people-join__text"
        eyebrowClassName="people-join__eyebrow"
        headlineClassName="people-join__headline"
        subtextClassName="people-join__subtext"
        btnClassName="people-join__btn"
      />
    </div>
  );
}
