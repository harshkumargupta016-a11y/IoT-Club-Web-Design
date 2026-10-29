import { useState, useEffect, useRef, useCallback } from "react";
import { useResponsiveLayout } from "../hooks/useResponsiveLayout";
import { playArcadeChime } from "../audio";
import { STATIC_STARS, MOON_DATA } from "../constants";
import PixelSparkleCanvas from "../components/PixelSparkleCanvas";
import loadingScreen from "../assets/loading_screen.png";

export default function LoadingPage({ onStart }) {
  const layout = useResponsiveLayout();
  const burstEmitterRef = useRef(null);
  const [isPressed, setIsPressed] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);

  const handleStart = useCallback(() => {
    if (isFadingOut) return;
    playArcadeChime();
    setIsPressed(true);
    setTimeout(() => setIsPressed(false), 200);

    if (burstEmitterRef.current) {
      burstEmitterRef.current(layout.buttonCenter.x, layout.buttonCenter.y);
    }

    // Trigger smooth fade-out and enter the site
    setTimeout(() => {
      setIsFadingOut(true);
      setTimeout(() => {
        if (onStart) onStart();
      }, 350);
    }, 450);
  }, [layout.buttonCenter, isFadingOut, onStart]);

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
    <div className={`screen-container ${isFadingOut ? "screen-container--fade-out" : ""}`}>
      {/* Extended Upper Sky for Phone / Portrait Viewports */}
      {layout.extendedSkyHeight > 20 && (
        <div
          className="extended-sky-container"
          style={{ height: `${layout.extendedSkyHeight + 2}px` }}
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
