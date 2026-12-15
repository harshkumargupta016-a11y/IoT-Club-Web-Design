import tornPageImg from "../assets/figma/torn_page.png";
import { JOIN_FORM_URL } from "../constants";
import "../styles/JoinBanner.css";

/**
 * Lavender "Get Involved" CTA Strip with torn paper divider below (Figma 126:191 & 404:173).
 */
export default function JoinBanner() {
  return (
    <section className="join-banner" aria-labelledby="join-banner-heading">
      <div className="join-banner__inner">
        <p className="join-banner__eyebrow">YOUR NEXT CONNECTION</p>

        <div className="join-banner__row">
          <div className="join-banner__text">
            <h2 id="join-banner-heading" className="join-banner__headline">
              You don’t need to know it all.
            </h2>
            <p className="join-banner__subtext">
              Start with a question, join a hands-on session, or bring an idea to build together.
              <br />
              New to hardware? Curiosity is enough. We’ll figure out the rest together.
            </p>
          </div>

          <a
            href={JOIN_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            id="join-club-btn"
            className="join-banner__btn"
          >
            <span>Join the club</span>
            <span className="join-banner__arrow" aria-hidden="true">↗</span>
          </a>
        </div>
      </div>

      {/* Torn Paper Edge separating Lavender Banner and Teal Events Section */}
      <div className="join-banner__torn-edge" aria-hidden="true">
        <img src={tornPageImg} alt="" className="join-banner__torn-img" draggable={false} />
      </div>
    </section>
  );
}
