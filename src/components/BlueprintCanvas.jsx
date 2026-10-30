import { useEffect, useRef } from "react";
import BlueprintEngine from "../engine/BlueprintEngine";
import "../styles/BlueprintCanvas.css";

/**
 * BlueprintCanvas React Component
 *
 * Mounts an interactive HTML5 canvas background powered by BlueprintEngine.
 *
 * @param {Object} props
 * @param {string} [props.className]
 * @param {Object} [props.options] Configuration passed to BlueprintEngine
 */
export default function BlueprintCanvas({ className = "", options = undefined }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new BlueprintEngine(canvas, options);

    return () => {
      engine.destroy();
    };
  }, [options]);

  return (
    <canvas
      ref={canvasRef}
      className={`blueprint-canvas ${className}`}
      aria-hidden="true"
    />
  );
}
