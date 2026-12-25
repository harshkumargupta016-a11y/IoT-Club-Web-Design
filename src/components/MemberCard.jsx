import photoFrame from "../assets/figma/photo_frame.png";
import buttonYellow from "../assets/figma/button_y1.png";
import "../styles/MemberCard.css";

export default function MemberCard({
  id,
  src,
  name,
  role,
  group = "team",
  email = "",
  linkedinUrl = "",
  canConnect = true,
  onConnect,
}) {
  const showConnect = canConnect !== false;

  const handleClick = () => {
    if (onConnect) {
      onConnect({ id, src, name, role, group, email, linkedinUrl, canConnect: showConnect });
    }
  };

  return (
    <article id={id} className={`photo-card ${showConnect ? "" : "photo-card--no-connect"}`}>
      {/* Full-Color Member Portrait behind Frame Cutout */}
      <div className="photo-card__photo-slot">
        <img
          src={src}
          alt={name}
          className="photo-card__img"
          loading="lazy"
          draggable={false}
        />
      </div>

      {/* Pixel Parchment Photo Frame */}
      <div className="photo-card__frame-wrap" aria-hidden="true">
        <img
          src={photoFrame}
          alt=""
          className="photo-card__frame-img"
          draggable={false}
        />
      </div>

      {/* Name & Role */}
      <div className="photo-card__intro">
        <h3 className="photo-card__name">{name}</h3>
        <p className="photo-card__role">
          {String(role || "")
            .split("\n")
            .map((line, i) => (
              <span key={i} className="photo-card__role-line">
                {line}
              </span>
            ))}
        </p>
      </div>

      {/* Yellow Pixel Connect Button */}
      {showConnect && (
        <button
          type="button"
          className="photo-card__btn"
          aria-label={`Connect with ${name}`}
          onClick={handleClick}
        >
          <img
            src={buttonYellow}
            alt=""
            className="photo-card__btn-bg"
            aria-hidden="true"
            draggable={false}
          />
          <span className="photo-card__btn-label">Connect</span>
        </button>
      )}
    </article>
  );
}
