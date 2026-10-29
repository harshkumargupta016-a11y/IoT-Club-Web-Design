import { STATIC_STARS } from "../constants";

export default function ExtendedSkyStars({ height }) {
  if (height <= 20) return null;

  return (
    <div
      className="extended-sky-container"
      style={{ height: `${height}px` }}
      aria-hidden="true"
    >
      {/* Static pixel stars matching lower half blue sky */}
      {STATIC_STARS.map((star, idx) => (
        <span
          key={idx}
          className={`sky-pixel-star ${star.type}`}
          style={{ left: star.left, top: star.top }}
        />
      ))}

      {/* Static retro pixel crescent moon */}
      <svg
        className="sky-pixel-moon"
        style={{ left: "74%", top: "24%" }}
        width={14}
        height={16}
        viewBox="0 0 14 16"
        shapeRendering="crispEdges"
      >
        <path
          fill="#fffde8"
          d="M4 0h6v2h2v2h1v2h1v4h-1v2h-1v2h-2v2H4v-2h3v-2h2v-2h1v-4h-1V4H7V2H4V0z"
        />
      </svg>
    </div>
  );
}
