import { SKY_STARS } from "../constants";

export default function ExtendedSkyStars({ height }) {
  if (height <= 30) return null;

  return (
    <div
      className="extended-sky-container"
      style={{ height: `${height}px` }}
      aria-hidden="true"
    >
      {SKY_STARS.map((star, idx) => (
        <span
          key={idx}
          className={`sky-pixel-star star-${star.type}`}
          style={{ left: star.left, top: star.top, animationDelay: star.delay }}
        />
      ))}
    </div>
  );
}
