import { useEffect, useRef, useCallback } from "react";
import { SPARKLE_COLORS } from "../constants";
import { playArcadeChime } from "../audio";

export default function PixelSparkleCanvas({ burstEmitterRef }) {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const lastPointerRef = useRef({ x: 0, y: 0 });

  const addParticle = useCallback((x, y, vx, vy, isStar = false) => {
    const particles = particlesRef.current;
    if (particles.length > 120) particles.shift();
    particles.push({
      x,
      y,
      vx,
      vy,
      isStar,
      color: SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)],
      alpha: 1,
      decay: 0.025 + Math.random() * 0.02,
    });
  }, []);

  const triggerBurst = useCallback(
    (x, y) => {
      // 20-particle radial sprinkle burst
      for (let i = 0; i < 30; i++) {
        const angle = (i / 30) * Math.PI * 2 + Math.random() * 0.3;
        const speed = 2.0 + Math.random() * 4.5;
        addParticle(
          x,
          y,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed,
          i % 2 === 0
        );
      }
    },
    [addParticle]
  );

  useEffect(() => {
    if (burstEmitterRef) burstEmitterRef.current = triggerBurst;
  }, [burstEmitterRef, triggerBurst]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    // 60fps physics & render loop
    const render = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const particles = particlesRef.current;

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04; // Gentle gravity
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles[i] = particles[particles.length - 1];
          particles.pop();
          continue;
        }

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;

        if (p.isStar) {
          // 5x5 retro pixel star cross (+)
          ctx.fillRect(p.x - 2, p.y, 5, 1);
          ctx.fillRect(p.x, p.y - 2, 1, 5);
        } else {
          // 2x2 crisp pixel sparkle
          ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
        }
      }

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    // Continuous sprinkles on pointer movement/drag
    const onPointerMove = (e) => {
      if (
        Math.hypot(
          e.clientX - lastPointerRef.current.x,
          e.clientY - lastPointerRef.current.y
        ) > 10
      ) {
        const angle = Math.random() * Math.PI * 2;
        addParticle(
          e.clientX,
          e.clientY,
          Math.cos(angle) * 1.1,
          Math.sin(angle) * 1.1,
          Math.random() > 0.6
        );
        lastPointerRef.current = { x: e.clientX, y: e.clientY };
      }
    };

    // Sprinkle burst on click/tap anywhere on screen
    const onGlobalPointerDown = (e) => {
      playArcadeChime();
      triggerBurst(e.clientX, e.clientY);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onGlobalPointerDown);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onGlobalPointerDown);
    };
  }, [addParticle, triggerBurst]);

  return <canvas ref={canvasRef} className="cursor-canvas" aria-hidden="true" />;
}
