/* =========================================================
   confetti.js — vibrant iOS-style confetti burst via canvas.
   No external libraries/CDNs; hand-rolled particle system,
   consistent with audio.js's synthesized-sound approach.
   Exposes: window.OKOConfetti.burst(originEl)
   ========================================================= */
(function () {
  "use strict";

  const COLORS = [
    "#ff5a5f", "#ffb400", "#ffe066", "#4ade80",
    "#22d3ee", "#60a5fa", "#a78bfa", "#f472b6",
  ];

  let canvas = null;
  let ctx = null;
  let particles = [];
  let running = false;
  let dpr = 1;

  function ensureCanvas() {
    if (canvas) return;
    canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    Object.assign(canvas.style, {
      position: "fixed",
      inset: "0",
      width: "100vw",
      height: "100vh",
      pointerEvents: "none",
      zIndex: "9999",
    });
    document.body.appendChild(canvas);
    ctx = canvas.getContext("2d");
    resize();
    window.addEventListener("resize", resize);
  }

  function resize() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
  }

  function reducedMotion() {
    return (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function spawn(x, y, count) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.6;
      const speed = 4 + Math.random() * 7;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.35,
        size: 5 + Math.random() * 5,
        color: COLORS[(Math.random() * COLORS.length) | 0],
        shape: Math.random() < 0.5 ? "rect" : "circle",
        life: 1,
        decay: 0.008 + Math.random() * 0.006,
      });
    }
  }

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    for (const p of particles) {
      if (p.life <= 0) continue;
      p.vy += 0.18; // gravity
      p.vx *= 0.995; // light air drag
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= p.decay;
      if (p.life > 0) {
        alive = true;
        ctx.save();
        ctx.globalAlpha = Math.max(p.life, 0);
        ctx.translate(p.x * dpr, p.y * dpr);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        const s = p.size * dpr;
        if (p.shape === "rect") {
          ctx.fillRect(-s / 2, -s / 3, s, s * 0.6);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, s / 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
    particles = particles.filter((p) => p.life > 0);
    if (alive) {
      requestAnimationFrame(tick);
    } else {
      running = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function burst(originEl) {
    ensureCanvas();
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 3;
    if (originEl && originEl.getBoundingClientRect) {
      const r = originEl.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    }
    spawn(x, y, reducedMotion() ? 10 : 42);
    if (!running) {
      running = true;
      requestAnimationFrame(tick);
    }
  }

  window.OKOConfetti = { burst };
})();
