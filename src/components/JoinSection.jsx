import { useState, useRef } from "react";
import blueBg from "../assets/figma/blue_bg.png";
import signInBox from "../assets/figma/sign_in_box.png";
import yellowButton from "../assets/figma/yellow_button.png";
import userIcon from "../assets/figma/user_icon.png";
import signInButton from "../assets/figma/sign_in_button.png";
import { JOIN_FORM_URL } from "../constants";
import "../styles/JoinSection.css";

const CURRENT_YEAR = new Date().getFullYear();

export default function JoinSection({ connectTarget }) {
  const [fullName, setFullName] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submittedName, setSubmittedName] = useState("");
  const inputRef = useRef(null);

  const validateName = (value) => {
    const trimmed = value.trim();
    if (!trimmed) return "Please enter your full name.";
    if (trimmed.length < 2) return "Please enter at least 2 characters.";
    return "";
  };

  const handleInputChange = (e) => {
    const nextVal = e.target.value;
    setFullName(nextVal);
    if (errorMsg && !validateName(nextVal)) {
      setErrorMsg("");
    }
    if (submittedName) {
      setSubmittedName("");
    }
  };

  const handleBlur = () => {
    if (fullName.length > 0) {
      setErrorMsg(validateName(fullName));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const err = validateName(fullName);
    if (err) {
      setErrorMsg(err);
      if (inputRef.current) inputRef.current.focus();
      return;
    }

    setErrorMsg("");
    setSubmittedName(fullName.trim());
    window.open(JOIN_FORM_URL, "_blank", "noopener,noreferrer");
  };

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
              Join
            </h2>
            <p className="join-section__subtitle">Join us</p>
          </div>

          {/* Retro Parchment Sign-In / Connect Box */}
          <div className="connect-box">
            <img
              src={signInBox}
              alt=""
              className="connect-box__bg"
              aria-hidden="true"
              draggable={false}
            />

            {/* Top Yellow Header Pill */}
            <div className="connect-box__pill">
              <img
                src={yellowButton}
                alt=""
                className="connect-box__pill-bg"
                aria-hidden="true"
                draggable={false}
              />
              <h3 id="connect-box-heading" className="connect-box__pill-title">
                Connect
              </h3>
            </div>

            <form
              className="connect-box__form"
              aria-labelledby="connect-box-heading"
              onSubmit={handleSubmit}
              noValidate
            >
              {connectTarget && (
                <p className="connect-box__target-note">
                  Connecting with <strong>{connectTarget}</strong>
                </p>
              )}

              <div className="connect-box__field">
                <label htmlFor="connect-name" className="visually-hidden">
                  Full Name
                </label>
                <div className="connect-box__input-wrap">
                  <img
                    src={userIcon}
                    alt=""
                    className="connect-box__input-icon"
                    aria-hidden="true"
                    draggable={false}
                  />
                  <input
                    ref={inputRef}
                    id="connect-name"
                    name="fullName"
                    type="text"
                    className="connect-box__input"
                    placeholder="Full Name"
                    value={fullName}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    autoComplete="name"
                    enterKeyHint="done"
                    required
                    aria-invalid={errorMsg ? "true" : "false"}
                    aria-describedby={errorMsg ? "connect-name-error" : undefined}
                  />
                </div>
                {errorMsg && (
                  <p id="connect-name-error" className="connect-box__error" role="alert">
                    {errorMsg}
                  </p>
                )}
              </div>

              {submittedName && (
                <p className="connect-box__status" role="status" aria-live="polite">
                  Welcome, {submittedName}! Complete your registration in the Google Form tab, or{" "}
                  <a href={JOIN_FORM_URL} target="_blank" rel="noopener noreferrer">
                    open form directly ↗
                  </a>
                  .
                </p>
              )}

              <button type="submit" className="connect-box__submit">
                <img
                  src={signInButton}
                  alt=""
                  className="connect-box__submit-bg"
                  aria-hidden="true"
                  draggable={false}
                />
                <span className="connect-box__submit-label">Sign In</span>
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Dark Contacts & Footer Strip */}
      <footer id="contacts" tabIndex={-1} className="site-footer">
        <div className="site-footer__inner">
          <div className="site-footer__brand">
            <h2 className="site-footer__logo">IOT CLUB</h2>
            <p className="site-footer__tagline">
              School of Instrumentation, DAVV — Hardware, Embedded Systems &amp; Robotics.
            </p>
          </div>

          <div className="site-footer__links">
            <a href="#home">Home</a>
            <a href="#about">About</a>
            <a href="#events">Events</a>
            <a href="#people">People</a>
            <a href={JOIN_FORM_URL} target="_blank" rel="noopener noreferrer">
              Registration Form ↗
            </a>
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
