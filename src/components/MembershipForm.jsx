import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import userIcon from "../assets/figma/user_icon.png";
import { apiRequest, ApiError } from "../lib/apiClient";
import {
  INTEREST_CATEGORIES,
  INTEREST_SUBCATEGORIES,
  JOIN_FORM_URL,
} from "../constants";

const STORAGE_KEY = "iot_club_applications_by_email";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const YEAR_OPTIONS = [
  { value: 1, label: "1st Year" },
  { value: 2, label: "2nd Year" },
  { value: 3, label: "3rd Year" },
  { value: 4, label: "4th Year" },
  { value: 5, label: "5th Year" },
];

function saveRegisteredMemberLocal(record) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    const isDuplicate = Boolean(map[record.email]);
    map[record.email] = record;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    return isDuplicate;
  } catch {
    return false;
  }
}

export default function MembershipForm({ connectTarget }) {
  const defaultCategory = INTEREST_CATEGORIES[0];
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [enrollmentNumber, setEnrollmentNumber] = useState("");
  const [yearOfStudy, setYearOfStudy] = useState(1);
  const [department, setDepartment] = useState("");
  const [category, setCategory] = useState(defaultCategory);
  const [subCategory, setSubCategory] = useState(INTEREST_SUBCATEGORIES[defaultCategory][0]);
  const [statement, setStatement] = useState("");
  const [agreed, setAgreed] = useState(false);

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);

  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const enrollmentRef = useRef(null);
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
      if (!normalized) return "Email address is required.";
      if (!EMAIL_REGEX.test(normalized)) return "Please enter a valid email address.";
      return "";
    }
    if (field === "enrollmentNumber") {
      const trimmed = value.trim();
      if (!trimmed) return "Enrollment number is required (e.g. DE2502030).";
      if (trimmed.length < 4) return "Please enter a valid enrollment number.";
      return "";
    }
    if (field === "agreed") {
      return value ? "" : "Please agree to follow lab safety & shared equipment guidelines.";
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

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nameErr = validateField("fullName", fullName);
    const emailErr = validateField("email", email);
    const enrollmentErr = validateField("enrollmentNumber", enrollmentNumber);
    const agreedErr = validateField("agreed", agreed);

    if (nameErr || emailErr || enrollmentErr || agreedErr) {
      setErrors({
        fullName: nameErr,
        email: emailErr,
        enrollmentNumber: enrollmentErr,
        agreed: agreedErr,
      });
      if (nameErr && nameRef.current) nameRef.current.focus();
      else if (emailErr && emailRef.current) emailRef.current.focus();
      else if (enrollmentErr && enrollmentRef.current) enrollmentRef.current.focus();
      else if (agreedErr && checkboxRef.current) checkboxRef.current.focus();
      return;
    }

    const record = {
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      enrollmentNumber: enrollmentNumber.trim().toUpperCase(),
      yearOfStudy: Number(yearOfStudy),
      department: department.trim(),
      interestCategory: category,
      interestSubCategory: subCategory,
      statement: statement.trim(),
      agreedToGuidelines: true,
      connectTarget: connectTarget || undefined,
    };

    setIsSubmitting(true);
    try {
      const res = await apiRequest("/membership/applications", {
        method: "POST",
        body: record,
      });
      saveRegisteredMemberLocal(record);
      setErrors({});
      setSubmittedRecord({
        ...record,
        isUpdate: Boolean(res?.data?.isUpdate),
        savedRemotely: true,
      });
    } catch (err) {
      const isNetworkOrMissingProxy =
        err instanceof ApiError &&
        (err.code === "NETWORK_ERROR" ||
          err.code === "BACKEND_UNREACHABLE" ||
          err.status === 0 ||
          err.status === 502 ||
          err.status === 503 ||
          err.status === 504);

      if (err instanceof ApiError && !isNetworkOrMissingProxy) {
        setErrors({ email: err.message });
      } else {
        const isDup = saveRegisteredMemberLocal(record);
        setErrors({});
        setSubmittedRecord({
          ...record,
          isUpdate: isDup,
          savedRemotely: false,
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="apply-card portal-join-card-form">
      <div className="apply-card__pill">
        <span className="apply-card__pill-text">CLUB APPLICATION</span>
      </div>

      <h3 id="connect-box-heading" className="apply-card__heading">
        Membership Form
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

        {/* FULL NAME* */}
        <div className="apply-field">
          <label htmlFor="connect-name" className="apply-field__label">
            FULL NAME <span aria-hidden="true">*</span>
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
              required
            />
          </div>
          {errors.fullName && (
            <p className="apply-field__error" role="alert">
              {errors.fullName}
            </p>
          )}
        </div>

        {/* EMAIL ADDRESS* */}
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
              placeholder="you@example.com"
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
              required
            />
          </div>
          <span className="apply-field__hint">
            Once an admin approves your application, your email will be ready for account setup.
          </span>
          {errors.email && (
            <p className="apply-field__error" role="alert">
              {errors.email}
            </p>
          )}
        </div>

        {/* ENROLLMENT NO.* + YEAR OF STUDY* */}
        <div className="apply-card__row-2">
          <div className="apply-field">
            <label htmlFor="connect-enrollment" className="apply-field__label">
              ENROLLMENT NO. <span aria-hidden="true">*</span>
            </label>
            <div className="apply-field__input-wrap">
              <input
                ref={enrollmentRef}
                id="connect-enrollment"
                name="enrollmentNumber"
                type="text"
                className="apply-field__input"
                placeholder="DE2502030"
                value={enrollmentNumber}
                onChange={(e) => {
                  setEnrollmentNumber(e.target.value);
                  setSubmittedRecord(null);
                  if (errors.enrollmentNumber) {
                    setErrors((prev) => ({
                      ...prev,
                      enrollmentNumber: validateField("enrollmentNumber", e.target.value),
                    }));
                  }
                }}
                required
              />
            </div>
            <span className="apply-field__hint">Format: DE2502030</span>
            {errors.enrollmentNumber && (
              <p className="apply-field__error" role="alert">
                {errors.enrollmentNumber}
              </p>
            )}
          </div>

          <div className="apply-field">
            <label htmlFor="connect-year" className="apply-field__label">
              YEAR OF STUDY <span aria-hidden="true">*</span>
            </label>
            <div className="apply-field__select-wrap">
              <select
                id="connect-year"
                name="yearOfStudy"
                className="apply-field__select"
                value={yearOfStudy}
                onChange={(e) => setYearOfStudy(Number(e.target.value))}
              >
                {YEAR_OPTIONS.map((yr) => (
                  <option key={yr.value} value={yr.value}>
                    {yr.label}
                  </option>
                ))}
              </select>
              <span className="apply-field__chevron" aria-hidden="true">
                ▾
              </span>
            </div>
            <span className="apply-field__hint">Auto-increments every July 1.</span>
          </div>
        </div>

        {/* DEPARTMENT / SCHOOL (OPTIONAL) */}
        <div className="apply-field">
          <label htmlFor="connect-department" className="apply-field__label">
            DEPARTMENT / SCHOOL (OPTIONAL)
          </label>
          <div className="apply-field__input-wrap">
            <input
              id="connect-department"
              name="department"
              type="text"
              className="apply-field__input"
              placeholder="School of Instrumentation"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            />
          </div>
        </div>

        {/* TRACK / TEAM* + FOCUS AREA* */}
        <div className="apply-card__row-2">
          <div className="apply-field">
            <label htmlFor="connect-category" className="apply-field__label">
              TRACK / TEAM <span aria-hidden="true">*</span>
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

          <div className="apply-field">
            <label htmlFor="connect-subcategory" className="apply-field__label">
              FOCUS AREA <span aria-hidden="true">*</span>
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
        </div>

        {/* WHY YOU WANNA JOIN (OPTIONAL) */}
        <div className="apply-field">
          <label htmlFor="connect-statement" className="apply-field__label">
            WHY YOU WANNA JOIN (OPTIONAL)
          </label>
          <textarea
            id="connect-statement"
            name="statement"
            rows={3}
            className="apply-field__textarea"
            placeholder="Tell us why you want to join the IoT Club..."
            value={statement}
            onChange={(e) => setStatement(e.target.value)}
          />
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
            />
            <label htmlFor="connect-guidelines" className="apply-checkbox-label">
              I agree to follow lab safety &amp; shared equipment guidelines.
            </label>
          </div>
          {errors.agreed && (
            <p className="apply-field__error" role="alert">
              {errors.agreed}
            </p>
          )}
        </div>

        {submittedRecord && (
          <div className="apply-card__status" role="status" aria-live="polite">
            <p>
              <strong>
                {submittedRecord.isUpdate ? "Application updated" : "Application submitted"}
              </strong>{" "}
              for <code>{submittedRecord.email}</code> ({submittedRecord.interestCategory} —{" "}
              {submittedRecord.interestSubCategory}).
            </p>
            {submittedRecord.emailStatus?.sent ? (
              <p>
                Admin notified at{" "}
                <code>{submittedRecord.emailStatus.recipient || "harsh.kumargupta016@gmail.com"}</code>{" "}
                for review.
              </p>
            ) : (
              <p>
                Saved in club queue. Configure <code>SMTP_PASS</code> in <code>.env</code> to
                deliver email alerts to{" "}
                <code>
                  {submittedRecord.emailStatus?.recipient || "harsh.kumargupta016@gmail.com"}
                </code>
                .
              </p>
            )}
            <p className="apply-card__status-links">
              <Link to="/register">Once approved, create account at /register ↗</Link>
              {" · "}
              <a href={JOIN_FORM_URL} target="_blank" rel="noopener noreferrer">
                Open backup Google Form ↗
              </a>
            </p>
          </div>
        )}

        <button type="submit" className="apply-card__submit-brutal" disabled={isSubmitting}>
          {isSubmitting ? "SUBMITTING..." : "SUBMIT APPLICATION"}
        </button>
      </form>
    </div>
  );
}
