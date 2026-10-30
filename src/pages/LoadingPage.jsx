import { useState, useEffect, useRef, useCallback } from "react";
import { useResponsiveLayout } from "../hooks/useResponsiveLayout";
import { playArcadeChime } from "../audio";
import PixelSparkleCanvas from "../components/PixelSparkleCanvas";
import ExtendedSky from "../components/ExtendedSky";
import PressStartButton from "../components/PressStartButton";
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
        <ExtendedSky height={layout.extendedSkyHeight} />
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
      <PressStartButton
        isPressed={isPressed}
        onClick={handleStart}
        buttonStyle={layout.buttonStyle}
        bracketSize={layout.bracketSize}
      />

      {/* 60fps DPR Sparkle Canvas (handles click bursts & cursor trails) */}
      <PixelSparkleCanvas burstEmitterRef={burstEmitterRef} />
    </div>
  );
}
