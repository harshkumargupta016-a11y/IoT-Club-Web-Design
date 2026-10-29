import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useResponsiveLayout } from "../hooks/useResponsiveLayout";
import { playArcadeChime } from "../audio";
import ExtendedSkyStars from "../components/ExtendedSkyStars";
import PressStartButton from "../components/PressStartButton";
import PixelSparkleCanvas from "../components/PixelSparkleCanvas";
import loadingScreen from "../assets/loading_screen.png";

export default function LoadingPage() {
  const navigate = useNavigate();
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

    // Navigate to About page after sparkle plays
    setTimeout(() => navigate("/about"), 600);
  }, [layout.buttonCenter, navigate]);

  // Keyboard navigation: Space or Enter triggers button without repeated firing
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

  const onPointerDown = (e) => {
    playArcadeChime();
    if (burstEmitterRef.current) {
      burstEmitterRef.current(e.clientX, e.clientY);
    }
  };

  return (
    <div className="screen-container" onPointerDown={onPointerDown}>
      <ExtendedSkyStars height={layout.extendedSkyHeight} />
      <img
        src={loadingScreen}
        alt="IoT Club Loading Screen"
        className="bg-image"
        style={layout.imageStyle}
        draggable={false}
      />
      <PressStartButton
        style={layout.buttonStyle}
        bracketSize={layout.bracketSize}
        onClick={(e) => {
          e.stopPropagation();
          handleStart();
        }}
        isPressed={isPressed}
      />
      <PixelSparkleCanvas burstEmitterRef={burstEmitterRef} />
    </div>
  );
}
