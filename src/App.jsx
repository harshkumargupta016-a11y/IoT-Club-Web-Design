import { useState, useEffect, useRef, useCallback } from "react";
import { useResponsiveLayout } from "./hooks/useResponsiveLayout";
import { playArcadeChime } from "./audio";
import { STATIC_STARS } from "./constants";
import PixelSparkleCanvas from "./components/PixelSparkleCanvas";
import loadingScreen from "./assets/loading_screen.png";

export default function App() {
  const layout = useResponsiveLayout();
  const burstEmitterRef = useRef(null);
  const [isPressed, setIsPressed] = useState(false);

  const handleStart = useCallback(() => {
    playArcadeChime();
    setIsPressed(true);
    setTimeout(() => setIsPressed(false), 200);

    if (burstEmitterRef.current) {
      burstEmitterRef.current(layout.buttonCenter.x, layout.buttonCenter.y);
    }
  }, [layout.buttonCenter]);

  // Keyboard accessibility: Space or Enter triggers button
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.repeat) return;
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        handleStart();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleStart]);

  return (
    <div className="screen-container">
      {/* Extended Upper Sky with Static Stars & Pixel Moon */}
      {layout.extendedSkyHeight > 20 && (
        <div
          className="extended-sky-container"
          style={{ height: `${layout.extendedSkyHeight}px` }}
          aria-hidden="true"
        >
          {STATIC_STARS.map((star, idx) => (
            <span
              key={idx}
              className={`sky-pixel-star ${star.type}`}
              style={{ left: star.left, top: star.top }}
            />
          ))}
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
      )}

      {/* Main Pixel Art Artwork */}
      <img
        src={loadingScreen}
        alt="IoT Club Loading Screen"
        className="bg-image"
        style={layout.imageStyle}
        draggable={false}
      />

      {/* Interactive "PRESS START" Pixel Button */}
      <button
        type="button"
        className={`press-start-btn ${isPressed ? "is-pressed" : ""}`}
        style={layout.buttonStyle}
        onClick={handleStart}
        aria-label="Press Start"
        tabIndex={0}
      >
        <span
          className="pixel-bracket"
          style={{ fontSize: `${layout.bracketSize}px` }}
          aria-hidden="true"
        >
          [
        </span>
        <span
          className="pixel-bracket"
          style={{ fontSize: `${layout.bracketSize}px` }}
          aria-hidden="true"
        >
          ]
        </span>
      </button>

      {/* 60fps DPR Sparkle Canvas (handles click bursts & cursor trails) */}
      <PixelSparkleCanvas burstEmitterRef={burstEmitterRef} />
    </div>
  );
}
