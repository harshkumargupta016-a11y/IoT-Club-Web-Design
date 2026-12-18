import { useState, useRef } from "react";
import yellowButton from "../assets/figma/yellow_button.png";
import userIcon from "../assets/figma/user_icon.png";
import signInButton from "../assets/figma/sign_in_button.png";
import { apiRequest, ApiError } from "../lib/apiClient";
import {
  INTEREST_CATEGORIES,
  INTEREST_SUBCATEGORIES,
  JOIN_FORM_URL,
} from "../constants";

const STORAGE_KEY = "iot_club_applications_by_email";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function loadRegisteredEmails() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveRegisteredMember(record) {
  try {
    const map = loadRegisteredEmails();
    map[record.email] = record;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export default function MembershipForm({ connectTarget }) {
  const defaultCategory = INTEREST_CATEGORIES[0];
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState(defaultCategory);
  const [subCategory, setSubCategory] = useState(INTEREST_SUBCATEGORIES[defaultCategory][0]);
  const [agreed, setAgreed] = useState(false);

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const checkboxRef = useRef(null);

  const subCategories = INTEREST_SUBCATEGORIES[category] || [];

  const validateField = (field, value) => {
    if (field === "fullName") {
      const trimmed = value.trim();
      if (!trimmed) return "Please enter your full name.";
      if (trimmed.length < 2) return "Name must be at least 2 characters.";
      return "";
    }
    if (field === "email") {
      const normalized = value.trim().toLowerCase();
      if (!normalized) return "Email address is required as primary key.";
      if (!EMAIL_REGEX.test(normalized)) return "Please enter a valid email address.";
      return "";
    }
    if (field === "agreed") {
      return value ? "" : "Please agree to the open-lab safety & equipment guidelines.";
    }
    return "";
  };

  const handleCategoryChange = (e) => {
    const nextCategory = e.target.value;
    setCategory(nextCategory);
    const nextSubs = INTEREST_SUBCATEGORIES[nextCategory] || [];
    setSubCategory(nextSubs[0] || "");
    setSubmittedRecord(null);
  };

  const handleBlur = (field, value) => {
    if (typeof value === "string" && value.length === 0) return;
    const err = validateField(field, value);
    setErrors((prev) => ({ ...prev, [field]: err }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nameErr = validateField("fullName", fullName);
    const emailErr = validateField("email", email);
    const agreedErr = validateField("agreed", agreed);

    if (nameErr || emailErr || agreedErr) {
      setErrors({
        fullName: nameErr,
        email: emailErr,
        agreed: agreedErr,
      });
      if (nameErr && nameRef.current) nameRef.current.focus();
      else if (emailErr && emailRef.current) emailRef.current.focus();
      else if (agreedErr && checkboxRef.current) checkboxRef.current.focus();
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const record = {
      email: normalizedEmail,
      name: fullName.trim(),
      category,
      subCategory,
      connectTarget: connectTarget || null,
      submittedAt: new Date().toISOString(),
    };

    setIsSubmitting(true);
    try {
      const res = await apiRequest("/membership/applications", {
        method: "POST",
        body: {
          fullName: record.name,
          email: record.email,
          interestCategory: record.category,
          interestSubCategory: record.subCategory,
          agreedToGuidelines: true,
          connectTarget: record.connectTarget || undefined,
        },
      });
      saveRegisteredMember(record);
      setErrors({});
      setSubmittedRecord({
        ...record,
        isUpdate: Boolean(res?.data?.isUpdate),
        savedToMongo: true,
      });
      window.open(JOIN_FORM_URL, "_blank", "noopener,noreferrer");
    } catch (err) {
      if (err instanceof ApiError && err.status !== 0 && err.status !== 503) {
        setErrors({ email: err.message });
      } else {
        // Offline / local fallback if API or MongoDB is not running
        const existing = loadRegisteredEmails();
        saveRegisteredMember(record);
        setErrors({});
        setSubmittedRecord({
          ...record,
          isUpdate: Boolean(existing[normalizedEmail]),
          savedToMongo: false,
        });
        window.open(JOIN_FORM_URL, "_blank", "noopener,noreferrer");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="apply-card">
      {/* Top Yellow Pixel Tab */}
      <div className="apply-card__pill">
        <img
          src={yellowButton}
          alt=""
          className="apply-card__pill-bg"
          aria-hidden="true"
          draggable={false}
        />
        <span className="apply-card__pill-text">CONNECT // APPLY_NOW</span>
      </div>

      <h3 id="connect-box-heading" className="apply-card__heading">
        Apply Now
      </h3>

      <form
        className="apply-card__form"
        aria-labelledby="connect-box-heading"
        onSubmit={handleSubmit}
        noValidate
      >
        {connectTarget && (
          <p className="apply-card__target-note">
            Connecting with <strong>{connectTarget}</strong>
          </p>
        )}

        {/* NAME* */}
        <div className="apply-field">
          <label htmlFor="connect-name" className="apply-field__label">
            NAME <span aria-hidden="true">*</span>
          </label>
          <div className="apply-field__input-wrap apply-field__input-wrap--with-icon">
            <img
              src={userIcon}
              alt=""
              className="apply-field__icon"
              aria-hidden="true"
              draggable={false}
            />
            <input
              ref={nameRef}
              id="connect-name"
              name="fullName"
              type="text"
              className="apply-field__input"
              placeholder="Your Full Name"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                setSubmittedRecord(null);
                if (errors.fullName) {
                  setErrors((prev) => ({
                    ...prev,
                    fullName: validateField("fullName", e.target.value),
                  }));
                }
              }}
              onBlur={() => handleBlur("fullName", fullName)}
              autoComplete="name"
              enterKeyHint="next"
              required
              aria-invalid={errors.fullName ? "true" : "false"}
              aria-describedby={errors.fullName ? "connect-name-error" : undefined}
            />
          </div>
          {errors.fullName && (
            <p id="connect-name-error" className="apply-field__error" role="alert">
              {errors.fullName}
            </p>
          )}
        </div>

        {/* EMAIL ADDRESS* (Sole Primary Key — No Phone Number) */}
        <div className="apply-field">
          <label htmlFor="connect-email" className="apply-field__label">
            EMAIL ADDRESS <span aria-hidden="true">*</span>
          </label>
          <div className="apply-field__input-wrap">
            <input
              ref={emailRef}
              id="connect-email"
              name="email"
              type="email"
              className="apply-field__input"
              placeholder="you@college.edu"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setSubmittedRecord(null);
                if (errors.email) {
                  setErrors((prev) => ({
                    ...prev,
                    email: validateField("email", e.target.value),
                  }));
                }
              }}
              onBlur={() => handleBlur("email", email)}
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              required
              aria-invalid={errors.email ? "true" : "false"}
              aria-describedby={errors.email ? "connect-email-error" : "connect-email-hint"}
            />
          </div>
          <span id="connect-email-hint" className="apply-field__hint">
            Used as your unique member primary key.
          </span>
          {errors.email && (
            <p id="connect-email-error" className="apply-field__error" role="alert">
              {errors.email}
            </p>
          )}
        </div>

        {/* INTEREST CATEGORY* */}
        <div className="apply-field">
          <label htmlFor="connect-category" className="apply-field__label">
            INTEREST CATEGORY <span aria-hidden="true">*</span>
          </label>
          <div className="apply-field__select-wrap">
            <select
              id="connect-category"
              name="interestCategory"
              className="apply-field__select"
              value={category}
              onChange={handleCategoryChange}
              required
            >
              {INTEREST_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <span className="apply-field__chevron" aria-hidden="true">
              ▾
            </span>
          </div>
        </div>

        {/* INTEREST SUB-CATEGORY* */}
        <div className="apply-field">
          <label htmlFor="connect-subcategory" className="apply-field__label">
            INTEREST SUB-CATEGORY <span aria-hidden="true">*</span>
          </label>
          <div className="apply-field__select-wrap">
            <select
              id="connect-subcategory"
              name="interestSubCategory"
              className="apply-field__select"
              value={subCategory}
              onChange={(e) => {
                setSubCategory(e.target.value);
                setSubmittedRecord(null);
              }}
              required
            >
              {subCategories.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
            <span className="apply-field__chevron" aria-hidden="true">
              ▾
            </span>
          </div>
        </div>

        {/* SAFETY & GUIDELINES CHECKBOX */}
        <div className="apply-checkbox-group">
          <div className="apply-checkbox-row">
            <input
              ref={checkboxRef}
              id="connect-guidelines"
              name="guidelinesAgreed"
              type="checkbox"
              className="apply-checkbox"
              checked={agreed}
              onChange={(e) => {
                const checked = e.target.checked;
                setAgreed(checked);
                if (errors.agreed) {
                  setErrors((prev) => ({
                    ...prev,
                    agreed: validateField("agreed", checked),
                  }));
                }
              }}
              required
              aria-invalid={errors.agreed ? "true" : "false"}
              aria-describedby={errors.agreed ? "connect-guidelines-error" : undefined}
            />
            <label htmlFor="connect-guidelines" className="apply-checkbox-label">
              I agree to follow open-lab safety &amp; shared equipment guidelines.
            </label>
          </div>
          {errors.agreed && (
            <p id="connect-guidelines-error" className="apply-field__error" role="alert">
              {errors.agreed}
            </p>
          )}
        </div>

        {submittedRecord && (
          <div className="apply-card__status" role="status" aria-live="polite">
            <p>
              <strong>
                {submittedRecord.isUpdate ? "Application updated" : "Application saved"}
              </strong>{" "}
              for <code>{submittedRecord.email}</code> ({submittedRecord.category} —{" "}
              {submittedRecord.subCategory}).
            </p>
            <p>
              <a href={JOIN_FORM_URL} target="_blank" rel="noopener noreferrer">
                Complete official club Google Form ↗
              </a>
            </p>
          </div>
        )}

        <button type="submit" className="apply-card__submit" disabled={isSubmitting}>
          <img
            src={signInButton}
            alt=""
            className="apply-card__submit-bg"
            aria-hidden="true"
            draggable={false}
          />
          <span className="apply-card__submit-label">
            {isSubmitting ? "SAVING..." : "SUBMIT APPLICATION >>"}
          </span>
        </button>
      </form>
    </div>
  );
}
