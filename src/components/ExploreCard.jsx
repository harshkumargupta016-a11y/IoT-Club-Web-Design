import parchmentFrame from "../assets/figma/parchment_frame.png";
import "../styles/ExploreCard.css";

export default function ExploreCard({ id, number, category, title, desc }) {
  return (
    <article id={id} className="explore-card">
      <div className="explore-card__frame-wrap" aria-hidden="true">
        <img
          src={parchmentFrame}
          alt=""
          className="explore-card__frame-img"
          draggable={false}
        />
      </div>

      <span className="explore-card__number">{number}</span>

      <div className="explore-card__body">
        <p className="explore-card__category">{category}</p>
        <h3 className="explore-card__title">{title}</h3>
        <p className="explore-card__desc">{desc}</p>
      </div>
    </article>
  );
}
