import blueBg from "../assets/figma/blue_bg.png";
import multimeterImg from "../assets/figma/multimeter.png";
import arduinoImg from "../assets/figma/arduino_uno.png";
import tornPageImg from "../assets/figma/torn_page.png";
import iotLogo from "../assets/figma/iot_club_logo.png";
import "../styles/HomeHero.css";

export default function HomeHero({ hero = null }) {
  const eyebrow = hero?.eyebrow || "THE COLLEGE COMMUNITY FOR HARDWARE MINDS";
  const titleTop = hero?.titleTop || "IOT";
  const titleBottom = hero?.titleBottom || "Club";
  const statement = hero?.statement || "Where code meets the physical world";
  const tagline = hero?.tagline;
  return (
    <section
      id="home"
      tabIndex={-1}
      className="home-hero"
      aria-labelledby="home-heading"
    >
      <div className="home-hero__blue-stage">
        <img
          src={blueBg}
          alt=""
          className="home-hero__blue-bg"
          aria-hidden="true"
          draggable={false}
        />

        {/* Static Top-Left IOT Club Logo (does not travel on scroll) */}
        <div className="home-hero__brand-row">
          <div className="home-hero__brand-inner">
            <a href="#home" className="home-hero__logo-link" aria-label="IoT Club Home">
              <div className="home-hero__logo-box">
                <img src={iotLogo} alt="IoT Club" className="home-hero__logo-img" draggable={false} />
              </div>
            </a>
          </div>
        </div>

        {/* Animated Hardware Props matching Figma motion keyframes */}
        <div className="home-hero__prop home-hero__prop--multimeter" aria-hidden="true">
          <img src={multimeterImg} alt="" draggable={false} />
        </div>
        <div className="home-hero__prop home-hero__prop--arduino" aria-hidden="true">
          <img src={arduinoImg} alt="" draggable={false} />
        </div>

        {/* Center Typography Stack */}
        <div className="home-hero__content">
          <p className="home-hero__eyebrow">{eyebrow}</p>

          <h1 id="home-heading" className="home-hero__title">
            <span className="home-hero__title-top">{titleTop}</span>
            <span className="home-hero__title-bottom">{titleBottom}</span>
          </h1>

          <p className="home-hero__statement">{statement}</p>
        </div>

        {/* Torn Paper Edge Transition */}
        <div className="home-hero__torn-edge" aria-hidden="true">
          <img src={tornPageImg} alt="" className="home-hero__torn-img" draggable={false} />
        </div>
      </div>

      {/* Cream Paper Tagline Strip */}
      <div className="home-hero__tagline-band">
        <p className="home-hero__tagline">
          {tagline ? (
            tagline
          ) : (
            <>
              A space to explore embedded systems, tinker with electronics,
              <br />
              and turn curious ideas into connected things.
            </>
          )}
        </p>
      </div>
    </section>
  );
}
