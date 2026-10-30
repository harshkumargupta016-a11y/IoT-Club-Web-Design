/**
 * BlueprintEngine.js
 *
 * High-performance, fully responsive HTML5 Canvas background engine
 * rendering an interactive retro technical blueprint aesthetic.
 *
 * Specifications:
 * 1. Visual Style & Grid System:
 *    - Background: Soft blueprint paper tone (#f0eee6).
 *    - Major Grid: Crisp blue-grey lines (rgba(185, 201, 216, 0.72)) with responsive
 *      cell sizing based on window dimensions (~117px width, ~104px height).
 *    - Sub-grid Dot Matrix: Precise 3x3 dot pattern (#94a5b6) inside every grid cell.
 *    - High-DPI support: Correct scaling via window.devicePixelRatio for retina displays.
 *
 * 2. Retro Circuit Skyline Bands:
 *    - Stepped 8-bit retro circuit skyline wave patterns (#b0bfcf) along horizontal
 *      grid rows 1, 3, and 5 with pixel towers, bridges, peaks, and notches.
 *
 * 3. Animated Data Packets & Physics:
 *    - Drifting data packets ('hollow', 'solid', 'cluster') with horizontal
 *      alpha-gradient motion-blur trails extending backward.
 *    - Seamless wrap-around when exiting screen bounds.
 *    - Subtle mouse-avoidance repulsion physics.
 *
 * 4. Interactive Click Sparks:
 *    - Global document click listener (excluding modals/navigation/buttons)
 *    - 12 glowing particle sparks (rgba(98, 86, 245, life)) velocity-drifting outward.
 *
 * 5. Architecture:
 *    - Clean ES6 class with resize observation, mouse tracking, rAF loop,
 *      lifecycle methods (start, stop, destroy), and auto-init on DOM load.
 */

export class BlueprintEngine {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {Object} [options]
   */
  constructor(canvas, options = {}) {
    if (!canvas || !(canvas instanceof HTMLCanvasElement)) {
      throw new Error('[BlueprintEngine] A valid HTMLCanvasElement must be provided.');
    }

    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    if (!this.ctx) {
      throw new Error('[BlueprintEngine] Unable to acquire 2D context.');
    }

    this.options = {
      bgColor: '#f0eee6',
      gridColor: 'rgba(185, 201, 216, 0.72)',
      dotColor: '#94a5b6',
      skylineColor: '#b0bfcf',
      targetCellWidth: 117,
      targetCellHeight: 104,
      packetCount: options.packetCount ?? 16,
      interactive: options.interactive ?? true,
      ignoreSelector: options.ignoreSelector ?? 'nav, .navbar, .modal, button, a, [role="button"], input, textarea, select',
      ...options,
    };

    // Viewport & Grid state
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.cols = 0;
    this.rows = 0;
    this.cellWidth = 0;
    this.cellHeight = 0;
    this.animId = null;
    this.isRunning = false;

    // Interactive pointer state
    this.mouse = {
      x: -9999,
      y: -9999,
      active: false,
    };

    // Entities
    this.packets = [];
    this.sparks = [];
    this.skylineBands = [];

    // Bound listeners for clean teardown
    this.handleResize = this.handleResize.bind(this);
    this.handleMouseMove = this.handleMouseMove.bind(this);
    this.handleMouseLeave = this.handleMouseLeave.bind(this);
    this.handleClick = this.handleClick.bind(this);
    this.loop = this.loop.bind(this);

    this.init();
  }

  /**
   * Initialize canvas, build skyline waveforms, spawn initial packets, and start.
   */
  init() {
    this.resize();
    this.initSkylineBands();
    this.initPackets();
    this.attachEvents();
    this.start();
  }

  /**
   * Responsive canvas sizing with High-DPI Retina scaling.
   */
  resize() {
    const parent = this.canvas.parentElement;
    const rect = parent
      ? parent.getBoundingClientRect()
      : { width: window.innerWidth, height: window.innerHeight };

    this.width = Math.max(320, Math.floor(rect.width || window.innerWidth));
    this.height = Math.max(240, Math.floor(rect.height || window.innerHeight));
    this.dpr = Math.min(window.devicePixelRatio || 1, 3);

    // Physical pixel buffer
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);

    // CSS logical display dimensions
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;

    // Scale drawing context to match DPR
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Responsive grid cell sizing based on ~117px width, ~104px height
    this.cols = Math.max(1, Math.round(this.width / this.options.targetCellWidth));
    this.rows = Math.max(1, Math.round(this.height / this.options.targetCellHeight));
    this.cellWidth = this.width / this.cols;
    this.cellHeight = this.height / this.rows;

    this.initSkylineBands();
  }

  handleResize() {
    this.resize();
  }

  /**
   * Stepped 8-bit retro circuit skyline wave patterns along horizontal rows 1, 3, and 5.
   * Features pixel towers, bridges, peaks, and notches.
   */
  initSkylineBands() {
    this.skylineBands = [];
    const targetRows = [1, 3, 5];

    targetRows.forEach((r) => {
      if (r > this.rows) return;

      const baseY = r * this.cellHeight;
      const stepWidth = 8; // 8-bit discrete step increment
      const numSteps = Math.ceil(this.width / stepWidth) + 1;
      const segments = [];

      // Deterministic per-row pseudo-random generator
      let seed = r * 31415 + 9265;
      const rand = () => {
        seed = (seed * 9301 + 49297) % 233280;
        return seed / 233280;
      };

      let currentHeight = 0;
      let remainingSteps = 0;
      let isBridge = false;

      for (let s = 0; s < numSteps; s++) {
        if (remainingSteps <= 0) {
          const typeRoll = rand();
          isBridge = false;

          if (typeRoll < 0.32) {
            // Flat baseline trace
            currentHeight = 0;
            remainingSteps = Math.floor(rand() * 6) + 4;
          } else if (typeRoll < 0.58) {
            // Stepped tower / plateau
            currentHeight = (Math.floor(rand() * 3) + 1) * 6; // 6, 12, or 18px
            remainingSteps = Math.floor(rand() * 4) + 3;
          } else if (typeRoll < 0.78) {
            // High peak / bridge span
            currentHeight = (Math.floor(rand() * 2) + 3) * 6; // 18 or 24px
            remainingSteps = Math.floor(rand() * 3) + 2;
            isBridge = rand() > 0.5;
          } else {
            // Recessed notch / slot
            currentHeight = -4;
            remainingSteps = 2;
          }
        }

        segments.push({
          x: s * stepWidth,
          w: stepWidth,
          h: currentHeight,
          isBridge,
        });

        remainingSteps--;
      }

      this.skylineBands.push({
        row: r,
        baseY,
        segments,
      });
    });
  }

  /**
   * Instantiate drifting data packets across the grid.
   * Types: 'hollow', 'solid', 'cluster'
   */
  initPackets() {
    this.packets = [];
    const types = ['hollow', 'solid', 'cluster'];

    for (let i = 0; i < this.options.packetCount; i++) {
      const type = types[i % types.length];
      const speed = 0.6 + Math.random() * 1.4;
      const isLarge = type === 'cluster';
      const w = isLarge ? 22 : type === 'hollow' ? 18 : 14;
      const h = isLarge ? 18 : type === 'hollow' ? 18 : 14;

      this.packets.push({
        x: Math.random() * this.width,
        y: (Math.floor(Math.random() * this.rows) + 0.25 + Math.random() * 0.5) * this.cellHeight,
        w,
        h,
        baseVx: speed,
        vx: speed,
        baseVy: (Math.random() - 0.5) * 0.08,
        vy: 0,
        type,
        trailLength: 42 + Math.random() * 46,
        color: '#65778b',
      });
    }
  }

  /**
   * Event Listeners (Resize, Mouse Tracking, Click Sparks).
   */
  attachEvents() {
    window.addEventListener('resize', this.handleResize, { passive: true });

    if (this.options.interactive) {
      window.addEventListener('mousemove', this.handleMouseMove, { passive: true });
      window.addEventListener('mouseleave', this.handleMouseLeave, { passive: true });
      document.addEventListener('click', this.handleClick);
    }
  }

  detachEvents() {
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('mousemove', this.handleMouseMove);
    window.removeEventListener('mouseleave', this.handleMouseLeave);
    document.removeEventListener('click', this.handleClick);
  }

  handleMouseMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = e.clientX - rect.left;
    this.mouse.y = e.clientY - rect.top;
    this.mouse.active = (
      this.mouse.x >= 0 &&
      this.mouse.x <= this.width &&
      this.mouse.y >= 0 &&
      this.mouse.y <= this.height
    );
  }

  handleMouseLeave() {
    this.mouse.active = false;
    this.mouse.x = -9999;
    this.mouse.y = -9999;
  }

  handleClick(e) {
    if (!this.options.interactive) return;

    // Filter out clicks on navigation, modals, buttons, links, or inputs
    if (e.target && e.target.closest && e.target.closest(this.options.ignoreSelector)) {
      return;
    }

    const rect = this.canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    if (clickX >= 0 && clickX <= this.width && clickY >= 0 && clickY <= this.height) {
      this.emitSparks(clickX, clickY);
    }
  }

  /**
   * Emit 12 glowing particle sparks with velocity drift.
   * Color: rgba(98, 86, 245, life)
   *
   * @param {number} x
   * @param {number} y
   */
  emitSparks(x, y) {
    const sparkCount = 12;
    for (let i = 0; i < sparkCount; i++) {
      const angle = (i / sparkCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const speed = 2.0 + Math.random() * 3.6;

      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2.4 + Math.random() * 1.8,
        life: 1.0,
        decay: 0.018 + Math.random() * 0.012,
      });
    }
  }

  /**
   * Physics update for drifting packets and sparks.
   */
  update() {
    const avoidRadius = 125;
    const avoidStrength = 2.4;

    // Update packets
    for (let i = 0; i < this.packets.length; i++) {
      const p = this.packets[i];

      // Subtle mouse-avoidance physics
      if (this.mouse.active) {
        const dx = (p.x + p.w / 2) - this.mouse.x;
        const dy = (p.y + p.h / 2) - this.mouse.y;
        const dist = Math.hypot(dx, dy);

        if (dist < avoidRadius && dist > 0.001) {
          const force = ((avoidRadius - dist) / avoidRadius) * avoidStrength;
          p.vx += (dx / dist) * force * 0.35;
          p.vy += (dy / dist) * force * 0.35;
        }
      }

      // Smooth restoration to base velocity
      p.vx += (p.baseVx - p.vx) * 0.045;
      p.vy += (p.baseVy - p.vy) * 0.045;

      p.x += p.vx;
      p.y += p.vy;

      // Seamless wrap-around when exiting screen
      if (p.vx > 0 && p.x - p.trailLength > this.width) {
        p.x = -p.w - 10;
        p.y = (Math.floor(Math.random() * this.rows) + 0.25 + Math.random() * 0.5) * this.cellHeight;
      } else if (p.vx < 0 && p.x + p.w + p.trailLength < 0) {
        p.x = this.width + 10;
        p.y = (Math.floor(Math.random() * this.rows) + 0.25 + Math.random() * 0.5) * this.cellHeight;
      }

      // Keep within vertical canvas region
      if (p.y < 0) p.y = this.height - 24;
      if (p.y > this.height) p.y = 24;
    }

    // Update sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vx *= 0.96;
      s.vy *= 0.96;
      s.life -= s.decay;

      if (s.life <= 0) {
        this.sparks[i] = this.sparks[this.sparks.length - 1];
        this.sparks.pop();
      }
    }
  }

  /**
   * Render pass: background tone, dot matrix, skylines, grid, packets, and sparks.
   */
  render() {
    const ctx = this.ctx;

    // 1. Background tone: Soft blueprint paper (#f0eee6)
    ctx.fillStyle = this.options.bgColor;
    ctx.fillRect(0, 0, this.width, this.height);

    // 2. Sub-grid dot matrix: 3x3 pattern (#94a5b6) inside every cell
    ctx.fillStyle = this.options.dotColor;
    for (let c = 0; c < this.cols; c++) {
      const cellX = c * this.cellWidth;
      for (let r = 0; r < this.rows; r++) {
        const cellY = r * this.cellHeight;
        for (let i = 1; i <= 3; i++) {
          const dotX = Math.round(cellX + (i * this.cellWidth) / 4);
          for (let j = 1; j <= 3; j++) {
            const dotY = Math.round(cellY + (j * this.cellHeight) / 4);
            ctx.fillRect(dotX - 0.75, dotY - 0.75, 1.5, 1.5);
          }
        }
      }
    }

    // 3. Retro Circuit Skyline Bands along horizontal rows 1, 3, and 5 (#b0bfcf)
    ctx.fillStyle = this.options.skylineColor;
    for (let b = 0; b < this.skylineBands.length; b++) {
      const band = this.skylineBands[b];
      const baseY = Math.round(band.baseY);

      for (let s = 0; s < band.segments.length; s++) {
        const seg = band.segments[s];
        if (seg.h > 0) {
          // Pixel tower or peak
          ctx.fillRect(seg.x, baseY - seg.h, seg.w, seg.h);
          if (seg.isBridge) {
            // Elevated bridge link
            ctx.fillRect(seg.x, baseY - seg.h - 3, seg.w, 3);
          }
        } else if (seg.h < 0) {
          // Recessed notch
          ctx.fillRect(seg.x, baseY, seg.w, Math.abs(seg.h));
        } else {
          // Baseline circuit trace
          ctx.fillRect(seg.x, baseY - 1, seg.w, 2);
        }
      }
    }

    // 4. Major Grid Lines: Crisp blue-grey (rgba(185, 201, 216, 0.72))
    ctx.strokeStyle = this.options.gridColor;
    ctx.lineWidth = 1;
    ctx.beginPath();

    // Vertical lines
    for (let c = 0; c <= this.cols; c++) {
      const x = Math.round(c * this.cellWidth) + 0.5;
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
    }

    // Horizontal lines
    for (let r = 0; r <= this.rows; r++) {
      const y = Math.round(r * this.cellHeight) + 0.5;
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
    }
    ctx.stroke();

    // 5. Animated Data Packets & Motion-Blur Trails
    for (let i = 0; i < this.packets.length; i++) {
      const p = this.packets[i];
      const px = Math.round(p.x);
      const py = Math.round(p.y);

      // Smooth horizontal alpha-gradient motion-blur trail extending backward
      if (p.vx >= 0) {
        const trailGrad = ctx.createLinearGradient(px - p.trailLength, py, px, py);
        trailGrad.addColorStop(0, 'rgba(176, 191, 207, 0)');
        trailGrad.addColorStop(0.5, 'rgba(176, 191, 207, 0.16)');
        trailGrad.addColorStop(1, 'rgba(160, 178, 196, 0.45)');

        ctx.fillStyle = trailGrad;
        ctx.fillRect(px - p.trailLength, py + 2, p.trailLength, Math.max(2, p.h - 4));
      } else {
        const trailGrad = ctx.createLinearGradient(px + p.w + p.trailLength, py, px + p.w, py);
        trailGrad.addColorStop(0, 'rgba(176, 191, 207, 0)');
        trailGrad.addColorStop(0.5, 'rgba(176, 191, 207, 0.16)');
        trailGrad.addColorStop(1, 'rgba(160, 178, 196, 0.45)');

        ctx.fillStyle = trailGrad;
        ctx.fillRect(px + p.w, py + 2, p.trailLength, Math.max(2, p.h - 4));
      }

      // Draw Packet Body based on type
      if (p.type === 'hollow') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(px + 0.5, py + 0.5, p.w, p.h);
      } else if (p.type === 'solid') {
        ctx.fillStyle = p.color;
        ctx.fillRect(px, py, p.w, p.h);
      } else if (p.type === 'cluster') {
        // Grouped box cluster: outer stroked frame + inner core + satellite
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(px + 0.5, py + 0.5, p.w, p.h);

        const pad = 4;
        ctx.fillStyle = p.color;
        ctx.fillRect(px + pad, py + pad, p.w - pad * 2, p.h - pad * 2);

        // Trailing companion mini-packet
        ctx.fillRect(px - 6, py + Math.floor(p.h / 2) - 3, 4, 6);
      }
    }

    // 6. Interactive Click Sparks: 12 glowing particle sparks (rgba(98, 86, 245, life))
    if (this.sparks.length > 0) {
      ctx.save();
      for (let i = 0; i < this.sparks.length; i++) {
        const s = this.sparks[i];
        const alpha = Math.max(0, Math.min(1, s.life));

        // Outer glow
        ctx.shadowColor = `rgba(98, 86, 245, ${alpha * 0.8})`;
        ctx.shadowBlur = 8;

        // Violet spark body
        ctx.fillStyle = `rgba(98, 86, 245, ${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();

        // Hot white core
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.95})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, Math.max(1, s.size * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  /**
   * Main requestAnimationFrame simulation loop.
   */
  loop() {
    if (!this.isRunning) return;
    this.update();
    this.render();
    this.animId = requestAnimationFrame(this.loop);
  }

  /**
   * Start engine animation loop.
   */
  start() {
    if (!this.isRunning) {
      this.isRunning = true;
      this.animId = requestAnimationFrame(this.loop);
    }
  }

  /**
   * Pause engine animation loop.
   */
  stop() {
    if (this.isRunning) {
      this.isRunning = false;
      if (this.animId) {
        cancelAnimationFrame(this.animId);
        this.animId = null;
      }
    }
  }

  /**
   * Clean up event listeners, halt animation, and release memory.
   */
  destroy() {
    this.stop();
    this.detachEvents();
    this.packets = [];
    this.sparks = [];
    this.skylineBands = [];
    if (this.canvas && this.canvas.__blueprintEngine === this) {
      delete this.canvas.__blueprintEngine;
    }
  }
}

// Auto-initialize on DOM load if target canvas is present in document
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  window.BlueprintEngine = BlueprintEngine;

  const autoInit = () => {
    const candidates = document.querySelectorAll(
      'canvas[data-blueprint-canvas], canvas#blueprint-canvas, .blueprint-canvas'
    );
    candidates.forEach((canvas) => {
      if (canvas instanceof HTMLCanvasElement && !canvas.__blueprintEngine) {
        canvas.__blueprintEngine = new BlueprintEngine(canvas);
      }
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoInit);
  } else {
    autoInit();
  }
}

export default BlueprintEngine;
