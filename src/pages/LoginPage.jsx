import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import blueBg from "../assets/figma/blue_bg.png";
import buttonYellow from "../assets/figma/button_y1.png";
import iotLogo from "../assets/figma/iot_club_logo.png";
import { INTEREST_CATEGORIES } from "../constants";
import { useAuth } from "../lib/authStore";
import "../styles/PortalAdmin.css";

function getPostAuthRoute(user) {
  if (user && (user.role === "admin" || user.role === "core")) {
    return "/admin";
  }
  return "/portal";
}

export default function LoginPage({ initialMode = "login" }) {
  const { user, isBootstrapping, login, register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [mode, setMode] = useState(initialMode);
  const [fullName, setFullName] = useState(() => searchParams.get("name") || "");
  const [email, setEmail] = useState(() => searchParams.get("email") || "");
  const [password, setPassword] = useState("");
  const [track, setTrack] = useState(INTEREST_CATEGORIES[0]);
  const [department, setDepartment] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isBootstrapping && user) {
    return <Navigate to={getPostAuthRoute(user)} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setIsSubmitting(true);
    try {
      const authenticatedUser =
        mode === "login"
          ? await login({ email: email.trim(), password })
          : await register({
              fullName: fullName.trim(),
              email: email.trim(),
              password,
              track,
              department: department.trim(),
            });
      navigate(getPostAuthRoute(authenticatedUser));
    } catch (err) {
      setErrorMsg(err.message || "Authentication failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="portal-auth-page">
      <img src={blueBg} alt="" className="portal-auth-page__bg" aria-hidden="true" />

      <div className="portal-auth-card">
        <div className="portal-auth-card__top">
          <Link to="/" className="portal-auth-card__back">
            ← Back to Site
          </Link>
          <img src={iotLogo} alt="IoT Club" className="portal-auth-card__logo" />
        </div>

        <div className="portal-auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            className={`portal-auth-tab ${mode === "login" ? "is-active" : ""}`}
            onClick={() => {
              setMode("login");
              setErrorMsg("");
            }}
          >
            SIGN IN
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "register"}
            className={`portal-auth-tab ${mode === "register" ? "is-active" : ""}`}
            onClick={() => {
              setMode("register");
              setErrorMsg("");
            }}
          >
            CREATE ACCOUNT
          </button>
        </div>

        <h1 className="portal-auth-card__title">
          {mode === "login" ? "Member & Admin Portal" : "Register Account"}
        </h1>
        <p className="portal-auth-card__subtitle">
          {mode === "login"
            ? "Sign in with your registered IoT Club credentials to manage events, applications, projects, and CMS content."
            : "Approved & whitelisted applicants are automatically granted Member role."}
        </p>

        <form className="portal-auth-form" onSubmit={handleSubmit}>
          {mode === "register" && (
            <label className="portal-field">
              <span>FULL NAME *</span>
              <input
                type="text"
                placeholder="Your Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </label>
          )}

          <label className="portal-field">
            <span>EMAIL ADDRESS *</span>
            <input
              type="email"
              placeholder="you@college.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="portal-field">
            <span>PASSWORD *</span>
            <input
              type="password"
              placeholder={mode === "login" ? "Enter password" : "At least 8 characters"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={mode === "register" ? 8 : 1}
            />
          </label>

          {mode === "register" && (
            <div className="portal-field-row">
              <label className="portal-field">
                <span>INTEREST TRACK</span>
                <select value={track} onChange={(e) => setTrack(e.target.value)}>
                  {INTEREST_CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label className="portal-field">
                <span>DEPARTMENT</span>
                <input
                  type="text"
                  placeholder="SOI / CS / ECE"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                />
              </label>
            </div>
          )}

          {errorMsg && (
            <p className="portal-form-error" role="alert">
              {errorMsg}
            </p>
          )}

          <button type="submit" className="portal-pixel-btn" disabled={isSubmitting}>
            <img src={buttonYellow} alt="" aria-hidden="true" />
            <span>{isSubmitting ? "PLEASE WAIT..." : mode === "login" ? "SIGN IN >>" : "REGISTER >>"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
