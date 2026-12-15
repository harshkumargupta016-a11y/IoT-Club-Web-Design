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

    // Portrait phones keep safe center (440px) visible and extend sky upward;
    // landscape desktops cover the entire screen cleanly anchored to the bottom hill.
    const scale = isPortrait
      ? Math.min(vw / SAFE_CONTENT_WIDTH, vh / ORIGINAL_HEIGHT)
      : Math.max(vw / ORIGINAL_WIDTH, vh / ORIGINAL_HEIGHT);

    const width = Math.round(ORIGINAL_WIDTH * scale);
    const height = Math.round(ORIGINAL_HEIGHT * scale);
    const left = Math.round((vw - width) / 2);
    const top = isPortrait ? Math.max(0, Math.round(vh - height)) : Math.round(vh - height);

    const fontSize = Math.max(16, Math.min(Math.round(32 * scale), Math.floor((vw - 88) / 11)));
    const bracketSize = Math.max(18, Math.min(36, Math.round(fontSize * 0.95)));
    const buttonWidth = Math.min(vw - 16, Math.round(440 * scale));
    const buttonHeight = Math.max(48, Math.round(56 * scale));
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
      fontSize,
      bracketSize,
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
