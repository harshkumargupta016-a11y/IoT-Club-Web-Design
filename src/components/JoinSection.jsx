import { useState, useRef } from "react";
import blueBg from "../assets/figma/blue_bg.png";
import signInBox from "../assets/figma/sign_in_box.png";
import yellowButton from "../assets/figma/yellow_button.png";
import userIcon from "../assets/figma/user_icon.png";
import signInButton from "../assets/figma/sign_in_button.png";
import { JOIN_FORM_URL } from "../constants";
import "../styles/JoinSection.css";

const CURRENT_YEAR = new Date().getFullYear();

const FOOTER_SOCIAL_CHANNELS = [
  {
    id: "github",
    label: "IoT Club GitHub",
    href: "https://github.com/harshkumargupta016-a11y/IoT-Club-Web-Design",
    external: true,
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path
          fill="currentColor"
          d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.36 6.84 9.71.5.1.68-.22.68-.49 0-.24-.01-1.05-.01-1.91-2.78.62-3.37-1.2-3.37-1.2-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.36-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05A9.35 9.35 0 0 1 12 6.8c.85 0 1.71.12 2.51.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.22 10.22 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z"
        />
      </svg>
    ),
  },
  {
    id: "discord",
    label: "Community Registration",
    href: JOIN_FORM_URL,
    external: true,
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path
          fill="currentColor"
          d="M19.27 5.33A16.5 16.5 0 0 0 15.14 4c-.18.32-.39.76-.53 1.1a15.2 15.2 0 0 0-4.58 0C9.89 4.76 9.67 4.32 9.49 4a16.5 16.5 0 0 0-4.13 1.33C2.74 9.28 2.03 13.14 2.38 16.95a16.7 16.7 0 0 0 5.06 2.58c.41-.56.77-1.15 1.09-1.78-.6-.23-1.17-.51-1.71-.84.14-.1.28-.21.41-.32 3.3 1.54 6.88 1.54 10.14 0 .14.11.27.22.41.32-.54.33-1.11.61-1.71.84.32.63.68 1.22 1.09 1.78a16.6 16.6 0 0 0 5.06-2.58c.42-4.42-.71-8.24-2.95-11.62ZM9.45 14.61c-.99 0-1.8-.92-1.8-2.04s.79-2.04 1.8-2.04c1.01 0 1.81.92 1.8 2.04 0 1.12-.79 2.04-1.8 2.04Zm5.1 0c-.99 0-1.8-.92-1.8-2.04s.79-2.04 1.8-2.04c1.01 0 1.81.92 1.8 2.04 0 1.12-.79 2.04-1.8 2.04Z"
        />
      </svg>
    ),
  },
  {
    id: "instagram",
    label: "IoT Club Instagram",
    href: "https://www.instagram.com/iotclub.soi/",
    external: true,
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path
          fill="currentColor"
          d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3.5A4.5 4.5 0 1 1 7.5 12 4.5 4.5 0 0 1 12 7.5Zm0 2A2.5 2.5 0 1 0 14.5 12 2.5 2.5 0 0 0 12 9.5Zm4.75-3.25a1 1 0 1 1-1 1 1 1 0 0 1 1-1Z"
        />
      </svg>
    ),
  },
  {
    id: "whatsapp",
    label: "IoT Club WhatsApp Channel",
    href: "https://whatsapp.com/channel/0029Vb9dvNd0G0XdVkvgRl1R",
    external: true,
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path
          fill="currentColor"
          d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm5.79 14.07c-.24.67-1.42 1.29-1.97 1.37-.52.08-1.18.11-1.91-.12-.44-.14-1-.33-1.72-.64-3.02-1.3-4.99-4.35-5.14-4.55-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.27-.3.6-.38.8-.38h.58c.19 0 .44-.07.69.53.25.6.86 2.09.94 2.24.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.17-.32.39-.45.52-.15.15-.31.32-.13.62.18.3.8 1.32 1.71 2.13 1.18 1.05 2.17 1.38 2.48 1.53.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.67-.15.27.1 1.75.82 2.05.97.3.15.5.22.58.35.07.12.07.72-.17 1.39Z"
        />
      </svg>
    ),
  },
  {
    id: "youtube",
    label: "Meet the Team",
    href: "#people",
    external: false,
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path
          fill="currentColor"
          d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.94C17.93 4.8 12 4.8 12 4.8s-5.93 0-7.64.45a2.75 2.75 0 0 0-1.94 1.94A28.7 28.7 0 0 0 2 12a28.7 28.7 0 0 0 .42 4.81 2.75 2.75 0 0 0 1.94 1.94c1.71.45 7.64.45 7.64.45s5.93 0 7.64-.45a2.75 2.75 0 0 0 1.94-1.94A28.7 28.7 0 0 0 22 12a28.7 28.7 0 0 0-.42-4.81ZM10 15V9l5.2 3-5.2 3Z"
        />
      </svg>
    ),
  },
];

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

          <div className="site-footer__nav">
            <div className="site-footer__links">
              <a href="#home">Home</a>
              <a href="#about">About</a>
              <a href="#events">Events</a>
              <a href="#people">People</a>
              <a href={JOIN_FORM_URL} target="_blank" rel="noopener noreferrer">
                Registration Form ↗
              </a>
            </div>

            <div className="site-footer__socials">
              <p className="site-footer__socials-label">Social channels:</p>
              <div className="site-footer__socials-row">
                {FOOTER_SOCIAL_CHANNELS.map((item) => (
                  <a
                    key={item.id}
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noopener noreferrer" : undefined}
                    className="site-footer__social-btn"
                    aria-label={item.label}
                    title={item.label}
                  >
                    {item.icon}
                  </a>
                ))}
              </div>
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
