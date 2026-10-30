import { STATIC_STARS, MOON_DATA } from "../constants";
import "../styles/ExtendedSky.css";

export default function ExtendedSky({ height }) {
  return (
    <div
      className="extended-sky-container"
      style={{ height: `${height + 2}px` }}
      aria-hidden="true"
    >
      <div className="extended-sky-inner">
        {STATIC_STARS.map((star, idx) => (
          <span
            key={idx}
            className="sky-pixel-star"
            style={{
              left: star.left,
              top: star.top,
              width: `${star.width}px`,
              height: `${star.height}px`,
              backgroundColor: star.color,
            }}
          />
        ))}
        <svg
          className="sky-pixel-moon"
          style={{ left: MOON_DATA.left, top: MOON_DATA.top }}
          width={MOON_DATA.width}
          height={MOON_DATA.height}
          viewBox={`0 0 ${MOON_DATA.width} ${MOON_DATA.height}`}
          shapeRendering="crispEdges"
        >
          <path fill={MOON_DATA.color} d={MOON_DATA.path} />
        </svg>
      </div>
    </div>
  );
}
