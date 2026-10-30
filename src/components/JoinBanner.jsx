import { JOIN_FORM_URL } from "../constants";
import "../styles/JoinBanner.css";

/**
 * Shared JoinBanner — used across HomePage, AboutPage, and PeoplePage.
 * Pass unique `headingId` and optional CSS `variant` prefix to style per-page.
 */
export default function JoinBanner({ headingId, btnClassName, sectionClassName, innerClassName, textClassName, eyebrowClassName, headlineClassName, subtextClassName }) {
  return (
    <section className={sectionClassName} aria-labelledby={headingId}>
      <div className={innerClassName}>
        <div className={textClassName}>
          <p className={eyebrowClassName}>YOUR NEXT CONNECTION</p>
          <h2 id={headingId} className={headlineClassName}>
            You don't need to know it all.
          </h2>
          <p className={subtextClassName}>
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
          className={btnClassName}
        >
          Join the club <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
