import "../styles/MemberCard.css";

export default function MemberCard({ id, src, name, role }) {
  return (
    <div id={id} className="people-item">
      <div className="people-card">
        <img
          src={src}
          alt={name}
          className="people-card__img"
          loading="lazy"
          draggable={false}
        />
      </div>
      <div className="people-info">
        <h3 className="people-info__name">{name}</h3>
        <p className="people-info__role">{role}</p>
      </div>
    </div>
  );
}
