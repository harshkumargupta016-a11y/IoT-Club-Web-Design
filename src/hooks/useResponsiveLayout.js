import { useState, useEffect } from "react";
import {
  ORIGINAL_WIDTH,
  ORIGINAL_HEIGHT,
  SAFE_CONTENT_WIDTH,
  TEXT_CENTER_Y,
} from "../constants";

export function useResponsiveLayout() {
  const calculate = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isPortrait = vw < vh;

    // In portrait (phone aspect ratios), scale to preserve safe content (470px)
    // and let the artwork anchor flush to the bottom so the upper sky extends upward
    const scale = isPortrait
      ? Math.min(vw / SAFE_CONTENT_WIDTH, vh / ORIGINAL_HEIGHT)
      : vh / ORIGINAL_HEIGHT;

    const width = Math.round(ORIGINAL_WIDTH * scale);
    const height = Math.round(ORIGINAL_HEIGHT * scale);
    const left = Math.round((vw - width) / 2);
    const top = isPortrait ? Math.max(0, Math.round(vh - height)) : 0;

    const buttonWidth = Math.round(414 * scale);
    const buttonHeight = Math.max(48, Math.round(44 * scale));
    const buttonY = top + TEXT_CENTER_Y * scale;

    return {
      isPortrait,
      extendedSkyHeight: Math.max(0, top),
      imageStyle: {
        position: "absolute",
        width: `${width}px`,
        height: `${height}px`,
        left: `${left}px`,
        top: `${top}px`,
      },
      buttonStyle: {
        position: "absolute",
        width: `${buttonWidth}px`,
        height: `${buttonHeight}px`,
        left: `${Math.round(vw / 2 - buttonWidth / 2)}px`,
        top: `${Math.round(buttonY - buttonHeight / 2)}px`,
      },
      bracketSize: Math.max(18, Math.min(32, Math.round(28 * scale))),
      buttonCenter: { x: vw / 2, y: buttonY },
    };
  };

  const [layout, setLayout] = useState(calculate);

  useEffect(() => {
    let timer;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(() => setLayout(calculate()), 16);
    };
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("orientationchange", onResize, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
    };
  }, []);

  return layout;
}
