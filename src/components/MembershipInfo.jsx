import { Link } from "react-router-dom";
import { JOIN_FORM_URL } from "../constants";
import { useAuth } from "../lib/authStore";

const SOCIAL_CHANNELS = [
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
    id: "linkedin",
    label: "IoT Club LinkedIn",
    href: "https://www.linkedin.com",
    external: true,
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path
          fill="currentColor"
          d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"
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
    id: "website",
    label: "Club Registration Form",
    href: JOIN_FORM_URL,
    external: true,
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path
          fill="currentColor"
          d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm6.93 9h-3.11a15.3 15.3 0 0 0-1.36-5.08A8.03 8.03 0 0 1 18.93 11ZM12 4.08c.83 1.2 1.5 3.63 1.77 6.92H10.23C10.5 7.71 11.17 5.28 12 4.08ZM4.26 14A8.08 8.08 0 0 1 4 12a8.08 8.08 0 0 1 .26-2h3.38a16.7 16.7 0 0 0 0 4H4.26Zm.81 1h3.11a15.3 15.3 0 0 0 1.36 5.08A8.03 8.03 0 0 1 5.07 15ZM8.18 9H5.07a8.03 8.03 0 0 1 4.47-5.08A15.3 15.3 0 0 0 8.18 9ZM12 19.92c-.83-1.2-1.5-3.63-1.77-6.92h3.54c-.27 3.29-.94 5.72-1.77 6.92ZM14.34 15h3.11a8.03 8.03 0 0 1-4.47 5.08A15.3 15.3 0 0 0 14.34 15Zm.2-2a14.7 14.7 0 0 0 0-2h3.38a8.08 8.08 0 0 1 0 2h-3.38Z"
        />
      </svg>
    ),
  },
];

/**
 * Renders the row of IoT Club social channel icon links.
 */
export function SocialChannelRow({ rowClassName, btnClassName, socialLinks = null }) {
  const linkOverrides = Array.isArray(socialLinks)
    ? Object.fromEntries(socialLinks.map((item) => [item.id, item]))
    : null;

  return (
    <div className={rowClassName}>
      {SOCIAL_CHANNELS.map((item) => {
        const override = linkOverrides?.[item.id];
        const href = override?.url || item.href;
        const label = override?.label || item.label;
        const isExternal = override?.external ?? item.external;

        return (
          <a
            key={item.id}
            href={href}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className={btnClassName}
            aria-label={label}
            title={label}
          >
            {item.icon}
          </a>
        );
      })}
    </div>
  );
}

/**
 * Left workflow card matching the Apply to Join screen (`iot-club-delta.vercel.app/join`).
 */
export default function MembershipInfo({ joinSection = null }) {
  const { user } = useAuth();
  const headline = joinSection?.headline || "Apply to Join";
  const description =
    joinSection?.description ||
    "Submit your application with your track preference. Once reviewed and approved by a club admin, your email is whitelisted so you can create your member account.";

  return (
    <div className="portal-join-workflow-card">
      <p className="membership-info__eyebrow">MEMBERSHIP WORKFLOW</p>
      <h3 className="membership-info__headline">{headline}</h3>
      <p className="membership-info__desc">{description}</p>

      <ol className="membership-info__steps">
        <li>Submit your application with your email.</li>
        <li>Club admin reviews and approves your application.</li>
        <li>
          Once approved, your email is ready for account setup at <strong>/register</strong>.
        </li>
      </ol>

      {!user && (
        <div className="membership-info__auth-links">
          <Link to="/register" className="membership-info__auth-btn">
            Already Approved? Create Account
          </Link>
          <Link
            to="/login"
            className="membership-info__auth-btn membership-info__auth-btn--secondary"
          >
            Member Sign In
          </Link>
        </div>
      )}

      <p className="membership-info__event-cta">
        Registering for an event or competition?{" "}
        <Link to="/events" className="membership-info__event-link">
          Click here
        </Link>
      </p>
    </div>
  );
}
