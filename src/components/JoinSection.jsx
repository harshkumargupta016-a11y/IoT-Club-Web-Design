import { Link } from "react-router-dom";
import blueBg from "../assets/figma/blue_bg.png";
import MembershipInfo, { SocialChannelRow } from "./MembershipInfo";
import MembershipForm from "./MembershipForm";
import { JOIN_FORM_URL } from "../constants";
import "../styles/JoinSection.css";

const CURRENT_YEAR = new Date().getFullYear();

export default function JoinSection({
  connectTarget,
  joinSection = null,
  socialLinks = null,
  footer = null,
}) {
  const sectionTitle = joinSection?.title || "Join";
  const sectionSubtitle = joinSection?.subtitle || "Join us";
  const footerTagline =
    footer?.tagline ||
    "School of Instrumentation, DAVV — Hardware, Embedded Systems & Robotics.";

  return (
    <div className="join-footer-wrapper">
      {/* Cobalt Blue Join / Connect Section (Figma 454:141) */}
      <section id="join" tabIndex={-1} className="join-section" aria-labelledby="join-heading">
        <img
          src={blueBg}
          alt=""
          className="join-section__bg"
          aria-hidden="true"
          draggable={false}
        />

        <div className="join-section__inner">
          <div className="join-section__divider" aria-hidden="true" />

          <div className="join-section__header">
            <h2 id="join-heading" className="join-section__title">
              {sectionTitle}
            </h2>
            <p className="join-section__subtitle">{sectionSubtitle}</p>
          </div>

          {/* Two-Column Extracted Layout inside Pixel Portal Theme */}
          <div className="join-section__grid">
            <MembershipInfo joinSection={joinSection} socialLinks={socialLinks} />
            <MembershipForm connectTarget={connectTarget} />
          </div>
        </div>
      </section>

      {/* Dark Contacts & Footer Strip */}
      <footer id="contacts" tabIndex={-1} className="site-footer">
        <div className="site-footer__inner">
          <div className="site-footer__brand">
            <h2 className="site-footer__logo">IOT CLUB</h2>
            <p className="site-footer__tagline">{footerTagline}</p>
          </div>

          <div className="site-footer__nav">
            <div className="site-footer__links">
              <a href="#home">Home</a>
              <a href="#about">About</a>
              <a href="#events">Events</a>
              <a href="#people">People</a>
              <a href={JOIN_FORM_URL} target="_blank" rel="noopener noreferrer">
                Registration Form ↗
              </a>
              <Link to="/login">Admin Portal</Link>
            </div>

            <div className="site-footer__socials">
              <p className="site-footer__socials-label">Social channels:</p>
              <SocialChannelRow
                rowClassName="site-footer__socials-row"
                btnClassName="site-footer__social-btn"
                socialLinks={socialLinks}
              />
            </div>
          </div>
        </div>
        <div className="site-footer__bottom">
          <span>© {CURRENT_YEAR} IoT Club Portal</span>
          <span>IDEA → EXPERIMENT → SOMETHING REAL</span>
        </div>
      </footer>
    </div>
  );
}
