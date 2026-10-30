import "../styles/ExploreCard.css";

export default function ExploreCard({ id, category, icon, title, desc }) {
  return (
    <article id={id} className="explore-card">
      <div className="explore-card__header">
        <span className="explore-card__category">{category}</span>
        <span className="explore-card__icon" aria-hidden="true">
          {icon}
        </span>
      </div>
      <h2 className="explore-card__title">{title}</h2>
      <p className="explore-card__desc">{desc}</p>
    </article>
  );
}
