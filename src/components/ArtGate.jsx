import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, useAnimationControls } from "framer-motion";

/**
 * ART-mode gate: a slightly worn whiteboard with a post-it, a marker tray
 * and a pencil sketch of "HM" to trace over with a felt-tip marker.
 * When enough of the letters are traced (and the marker stayed near them)
 * a watercolor wash bleeds through the letters, a hand-drawn underline
 * finishes the signature, and scroll unlocks.
 *
 * Layers (bottom -> top): paper (guide), wash (multiply), ink, fx.
 *
 * Handwriting font: add this to the top of index.css (next to the other @imports)
 *   @import url("https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&display=swap");
 */
const INK = "#1c1e2b";
const HAND = "'Caveat', 'Segoe Print', 'Bradley Hand', cursive";
const PASS_COVERAGE = 0.78; // share of the letter skeleton that must be traced
const PASS_PRECISION = 0.55; // share of marker ink that must stay near the letters

// wash colors per stroke: H left, H right, H bar, M
const WASH = [[255, 107, 74], [255, 107, 74], [232, 162, 62], [162, 89, 255]];
const DROP_COLORS = ["#ff6b4a", "#e8a23e", "#a259ff", "#18c8ff"];
const MARKERS = ["#1c1e2b", "#ff6b4a", "#18c8ff"];

const SHAKE = { x: [0, -8, 8, -5, 5, 0], transition: { duration: 0.4 } };
const INITIAL_MSG = { t: "sign here", s: "H first, then M. Follow the pencil lines." };

/* ------------------------------ helpers ------------------------------- */

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const pathLength = (p) => {
  let l = 0;
  for (let i = 1; i < p.length; i++) l += dist(p[i - 1], p[i]);
  return l;
};
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// small seeded random so the "worn board" looks the same on every visit
const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const densify = (p, step) => {
  const out = [p[0]];
  for (let i = 1; i < p.length; i++) {
    const n = Math.max(1, Math.round(dist(p[i - 1], p[i]) / step));
    for (let k = 1; k <= n; k++) {
      const t = k / n;
      out.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t]);
    }
  }
  return out;
};

const smoothStroke = (ctx, pts) => {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  if (pts.length < 3) {
    pts.slice(1).forEach((q) => ctx.lineTo(q[0], q[1]));
    return;
  }
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  const l = pts[pts.length - 1];
  ctx.lineTo(l[0], l[1]);
};

const clear = (ctx) => {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
};

/* ------------------------------ geometry ------------------------------ */

const buildLayout = (w, h) => {
  const hh = Math.min(h * 0.52, w * 0.46); // letter height
  const ww = hh * 0.68;
  const gap = hh * 0.28;
  const x0 = (w - (ww * 2 + gap)) / 2;
  const y0 = (h - hh) / 2 + h * 0.06;
  const x1 = x0 + ww + gap;

  const paths = [
    [[x0, y0], [x0, y0 + hh]], // H left
    [[x0 + ww, y0], [x0 + ww, y0 + hh]], // H right
    [[x0, y0 + hh / 2], [x0 + ww, y0 + hh / 2]], // H bar
    [[x1, y0 + hh], [x1, y0], [x1 + ww / 2, y0 + hh * 0.58], [x1 + ww, y0], [x1 + ww, y0 + hh]], // M
  ];

  const tol = hh * 0.12; // how far from the line still counts
  const samples = [];
  paths.forEach((p) => {
    for (let i = 1; i < p.length; i++) {
      const n = Math.max(1, Math.ceil(dist(p[i - 1], p[i]) / (tol * 0.6)));
      for (let k = 0; k <= n; k++) {
        const t = k / n;
        samples.push([
          p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t,
          p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t,
        ]);
      }
    }
  });

  return { paths, tol, samples, x0, x1, y0, ww, hh };
};

/* ------------------------- the worn whiteboard ------------------------ */

const scribble = (ctx, kind, x, y, r) => {
  let pts;
  if (kind === 0) {
    // underline
    const len = 60 + r() * 70;
    pts = densify([[x, y], [x + len, y + (r() - 0.5) * 12]], 9).map(([a, b]) => [a, b + (r() - 0.5) * 4]);
  } else if (kind === 1) {
    // arrow
    const len = 50 + r() * 50;
    const ang = (r() - 0.5) * 0.8;
    const ex = x + Math.cos(ang) * len;
    const ey = y + Math.sin(ang) * len;
    smoothStroke(ctx, densify([[x, y], [ex, ey]], 10));
    ctx.stroke();
    pts = [[ex - 12, ey - 8], [ex, ey], [ex - 12, ey + 8]];
  } else {
    // circled something
    const rx = 22 + r() * 18;
    const ry = 14 + r() * 10;
    pts = [];
    for (let a = 0; a <= 6.6; a += 0.4) {
      pts.push([x + Math.cos(a) * rx + (r() - 0.5) * 3, y + Math.sin(a) * ry + (r() - 0.5) * 3]);
    }
  }
  smoothStroke(ctx, pts);
  ctx.stroke();
};

const drawPaper = (ctx, w, h) => {
  const r = rng(11);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.setLineDash([]);

  // ghosts of old eraser swipes
  for (let i = 0; i < 5; i++) {
    const y = h * (0.12 + r() * 0.76);
    const x = w * (0.05 + r() * 0.5);
    const pts = densify([[x, y], [x + w * (0.25 + r() * 0.35), y + (r() - 0.5) * 60]], 30).map(([px, py]) => [
      px,
      py + (r() - 0.5) * 14,
    ]);
    ctx.strokeStyle = "rgba(70,78,95,0.045)";
    ctx.lineWidth = 40 + r() * 40;
    smoothStroke(ctx, pts);
    ctx.stroke();
  }

  // half-erased notes from "someone else's meeting"
  const colors = ["rgba(48,102,178,0.16)", "rgba(48,140,100,0.15)", "rgba(190,80,56,0.14)"];
  for (let i = 0; i < 7; i++) {
    ctx.strokeStyle = colors[i % 3];
    ctx.lineWidth = 2.2 + r() * 1.2;
    const left = r() < 0.5;
    const x = left ? w * (0.03 + r() * 0.1) : w * (0.78 + r() * 0.12);
    const y = h * (0.28 + r() * 0.6);
    scribble(ctx, i % 3, x, y, r);
  }
};

// a sketchy blue pencil underdrawing of the letters
const drawPencil = (ctx, { paths }) => {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.setLineDash([]);
  for (let pass = 0; pass < 2; pass++) {
    const r = rng(100 + pass * 17);
    ctx.strokeStyle = pass ? "rgba(72,104,168,0.30)" : "rgba(72,104,168,0.48)";
    ctx.lineWidth = pass ? 1.1 : 1.8;
    paths.forEach((p) => {
      const pts = densify(p, 16).map((q, i, arr) =>
        i === 0 || i === arr.length - 1 ? q : [q[0] + (r() - 0.5) * 3.2, q[1] + (r() - 0.5) * 3.2]
      );
      smoothStroke(ctx, pts);
      ctx.stroke();
    });
  }
};

/* --------------------------- watercolor wash -------------------------- */

const buildWash = ({ paths, tol }) => {
  const total = paths.reduce((s, p) => s + pathLength(p), 0);
  const blobs = [];
  let acc = 0;
  paths.forEach((p, pi) => {
    for (let i = 1; i < p.length; i++) {
      const len = dist(p[i - 1], p[i]);
      const n = Math.max(1, Math.ceil(len / (tol * 0.45)));
      for (let k = 0; k < n; k++) {
        const t = k / n;
        blobs.push({
          x: p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t + (Math.random() - 0.5) * tol * 0.5,
          y: p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t + (Math.random() - 0.5) * tol * 0.5,
          r: tol * (0.9 + Math.random() * 0.7),
          a: 0.35 + Math.random() * 0.25,
          rgb: WASH[pi],
          start: (0.84 * (acc + t * len)) / total,
        });
      }
      acc += len;
    }
  });
  return blobs;
};

const paintWash = (ctx, blobs, e) => {
  clear(ctx);
  let tip = null;
  for (const b of blobs) {
    if (b.start > e) break;
    const g = clamp((e - b.start) / 0.16, 0, 1);
    const rad = b.r * (1 - Math.pow(1 - g, 3));
    if (rad < 0.5) continue;
    const [r, gc, bl] = b.rgb;
    const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, rad);
    grad.addColorStop(0, `rgba(${r},${gc},${bl},${b.a})`);
    grad.addColorStop(0.55, `rgba(${r},${gc},${bl},${b.a * 0.7})`);
    grad.addColorStop(1, `rgba(${r},${gc},${bl},0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(b.x, b.y, rad, 0, Math.PI * 2);
    ctx.fill();
    tip = b;
  }
  return tip;
};

/* ----------------------------- component ------------------------------ */

const ArtGate = ({ unlocked, onComplete, onSkip, nudge }) => {
  const wrapRef = useRef(null);
  const paperRef = useRef(null);
  const washRef = useRef(null);
  const inkRef = useRef(null);
  const fxRef = useRef(null);
  const controls = useAnimationControls();

  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  });

  const [msg, setMsg] = useState(INITIAL_MSG);
  const [signed, setSigned] = useState(false);
  const [started, setStarted] = useState(false);
  const [anchor, setAnchor] = useState(null);

  // Mutable drawing state lives in a ref: pointermove must never re-render.
  const S = useRef({
    w: 0, h: 0, layout: null, covered: null,
    count: 0, userPts: 0, nearPts: 0,
    last: null, particles: [],
    raf: 0, anim: null, done: false,
  });

  useEffect(() => {
    if (nudge) controls.start(SHAKE);
  }, [nudge, controls]);

  const resetProgress = useCallback(() => {
    const s = S.current;
    s.covered = new Uint8Array(s.layout.samples.length);
    s.count = 0;
    s.userPts = 0;
    s.nearPts = 0;
    s.last = null;
    s.done = false;
    setSigned(false);
    setStarted(false);
    setMsg(INITIAL_MSG);
  }, []);

  const setup = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const { width: w, height: h } = wrap.getBoundingClientRect();
    const s = S.current;
    if (w < 50 || h < 50 || (s.w === w && s.h === h)) return;

    cancelAnimationFrame(s.raf);
    s.raf = 0;
    s.anim = null;
    s.particles = [];

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    [paperRef, washRef, inkRef, fxRef].forEach((ref) => {
      const c = ref.current;
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      c.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
    });

    s.w = w;
    s.h = h;
    s.layout = buildLayout(w, h);
    setAnchor({ x: s.layout.x0, y: s.layout.y0 });
    resetProgress();

    const paper = paperRef.current.getContext("2d");
    clear(paper);
    drawPaper(paper, w, h);
    drawPencil(paper, s.layout);
  }, [resetProgress]);

  useEffect(() => {
    setup();
    const ro = new ResizeObserver(() => {
      if (!S.current.done) setup(); // resizing wipes the board, unless it's already signed
    });
    ro.observe(wrapRef.current);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(S.current.raf);
      S.current.raf = 0;
    };
  }, [setup]);

  /* ---- animation loop: paint droplets + the success sequence ---- */
  const tick = useCallback((now) => {
    const s = S.current;
    s.raf = 0;
    const fx = fxRef.current.getContext("2d");
    const ink = inkRef.current.getContext("2d");
    clear(fx);

    s.particles = s.particles.filter((p) => {
      p.vy += 0.22;
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.014;
      fx.fillStyle = p.color;
      fx.beginPath();
      fx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      fx.fill();
      if (p.life <= 0 || p.y > s.h) {
        ink.globalAlpha = 0.8;
        ink.fillStyle = p.color;
        ink.beginPath();
        ink.arc(p.x, Math.min(p.y, s.h - 2), p.r * 1.25, 0, Math.PI * 2);
        ink.fill();
        ink.globalAlpha = 1;
        return false;
      }
      return true;
    });

    if (s.anim && !s.anim(now)) s.anim = null;
    if (s.particles.length || s.anim) s.raf = requestAnimationFrame(tick);
  }, []);

  const ensureLoop = useCallback(() => {
    const s = S.current;
    if (!s.raf) s.raf = requestAnimationFrame(tick);
  }, [tick]);

  /* ---- success: wash bleeds through the letters, then a quick underline ---- */
  const success = useCallback(() => {
    const s = S.current;
    s.done = true;
    setSigned(true);
    setMsg({ t: "nice one!", s: "Scroll's open now." });

    const wash = washRef.current.getContext("2d");
    const ink = inkRef.current.getContext("2d");
    const { x0, x1, y0, ww, hh, tol } = s.layout;
    const blobs = buildWash(s.layout);

    const WASH_MS = 1700;
    const LINE_MS = 550;
    const N = 46;
    const uy = y0 + hh + tol * 1.15;
    const ux0 = x0 - ww * 0.12;
    const ux1 = x1 + ww * 1.12;
    const line = Array.from({ length: N + 1 }, (_, i) => {
      const u = i / N;
      return [ux0 + (ux1 - ux0) * u, uy + Math.sin(u * 15) * 3.2 - u * 9];
    });

    const start = performance.now();
    let washDone = false;
    let drawnTo = 0;
    let completed = false;

    s.anim = (now) => {
      const el = now - start;

      if (!washDone) {
        const p = clamp(el / WASH_MS, 0, 1);
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const tip = paintWash(wash, blobs, e);
        if (p < 1) {
          if (tip && Math.random() < 0.6) {
            s.particles.push({
              x: tip.x, y: tip.y,
              vx: (Math.random() - 0.5) * 3,
              vy: -Math.random() * 3.5,
              r: 2 + Math.random() * 3.5,
              life: 1,
              color: DROP_COLORS[Math.floor(Math.random() * DROP_COLORS.length)],
            });
          }
          return true;
        }
        washDone = true;
      }

      const u = clamp((el - WASH_MS) / LINE_MS, 0, 1);
      const upto = Math.floor(u * N);
      if (upto > drawnTo) {
        ink.strokeStyle = INK;
        ink.lineWidth = 5;
        ink.lineCap = "round";
        ink.lineJoin = "round";
        ink.beginPath();
        ink.moveTo(line[drawnTo][0], line[drawnTo][1]);
        for (let i = drawnTo + 1; i <= upto; i++) ink.lineTo(line[i][0], line[i][1]);
        ink.stroke();
        drawnTo = upto;
      }
      if (u < 1) return true;

      if (!completed) {
        completed = true;
        setTimeout(() => onCompleteRef.current?.(), 450);
      }
      return false;
    };
    ensureLoop();
  }, [ensureLoop]);

  /* ---- tracing bookkeeping ---- */
  const register = useCallback((x, y) => {
    const s = S.current;
    const { samples, tol } = s.layout;
    let near = Infinity;
    for (let i = 0; i < samples.length; i++) {
      const d = Math.hypot(samples[i][0] - x, samples[i][1] - y);
      if (d < near) near = d;
      if (d < tol && !s.covered[i]) {
        s.covered[i] = 1;
        s.count++;
      }
    }
    s.userPts++;
    if (near < tol * 1.5) s.nearPts++;
  }, []);

  const getPos = (e) => {
    const r = fxRef.current.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() };
  };

  const onDown = (e) => {
    const s = S.current;
    if (s.done || !s.layout) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = getPos(e);
    s.last = { ...p, w: 7 };
    const ink = inkRef.current.getContext("2d");
    ink.fillStyle = INK;
    ink.beginPath();
    ink.arc(p.x, p.y, 3.8, 0, Math.PI * 2);
    ink.fill();
    register(p.x, p.y);
    setStarted(true);
    setMsg({ t: "good", s: "Keep going, stay close to the pencil." });
  };

  const onMove = (e) => {
    const s = S.current;
    if (!s.last || s.done) return;
    const p = getPos(e);
    const d = Math.hypot(p.x - s.last.x, p.y - s.last.y);
    if (d < 1.5) return;

    // felt-tip: fairly constant, a touch fatter when you slow down
    const speed = d / Math.max(1, p.t - s.last.t);
    const w = s.last.w * 0.7 + clamp(9 - speed * 1.6, 5.5, 9) * 0.3;

    const ink = inkRef.current.getContext("2d");
    ink.strokeStyle = INK;
    ink.lineCap = "round";
    ink.lineWidth = w;
    ink.beginPath();
    ink.moveTo(s.last.x, s.last.y);
    ink.lineTo(p.x, p.y);
    ink.stroke();
    // rough edge, like the marker is running a bit dry
    ink.globalAlpha = 0.25;
    ink.lineWidth = w * 0.55;
    ink.beginPath();
    ink.moveTo(s.last.x + 0.7, s.last.y - 0.5);
    ink.lineTo(p.x + 0.7, p.y - 0.5);
    ink.stroke();
    ink.globalAlpha = 1;

    const steps = Math.ceil(d / 6);
    for (let i = 1; i <= steps; i++) {
      register(
        s.last.x + ((p.x - s.last.x) * i) / steps,
        s.last.y + ((p.y - s.last.y) * i) / steps
      );
    }
    s.last = { ...p, w };
  };

  const onUp = () => {
    const s = S.current;
    if (!s.last) return;

    // the marker pools a little when you lift it
    const ink = inkRef.current.getContext("2d");
    ink.globalAlpha = 0.3;
    ink.fillStyle = INK;
    ink.beginPath();
    ink.arc(s.last.x, s.last.y, s.last.w * 0.75, 0, Math.PI * 2);
    ink.fill();
    ink.globalAlpha = 1;
    s.last = null;

    const cov = s.count / s.layout.samples.length;
    const prec = s.userPts ? s.nearPts / s.userPts : 0;
    if (cov >= PASS_COVERAGE && prec >= PASS_PRECISION) {
      success();
    } else if (cov >= PASS_COVERAGE) {
      setMsg({ t: "a bit messy", s: "Erase and try a cleaner pass. The eraser is on the tray." });
    } else {
      setMsg({ t: "keep going", s: `About ${Math.round(cov * 100)}% there. Fill in the gaps.` });
    }
  };

  const handleClear = () => {
    const s = S.current;
    if (!s.layout) return;
    cancelAnimationFrame(s.raf);
    s.raf = 0;
    s.anim = null;
    s.particles = [];
    [washRef, inkRef, fxRef].forEach((r) => clear(r.current.getContext("2d")));
    resetProgress();
  };

  const shownMsg =
    unlocked && !signed && !started
      ? { t: "already open", s: "Scroll's unlocked. Doodle if you like." }
      : msg;

  return (
    <motion.div animate={controls} data-cursor="art" className="relative w-full h-full flex flex-col">
      {/* aluminium frame + board */}
      <div
        className="flex-1 min-h-0 rounded-t-md p-[7px]"
        style={{
          background: "linear-gradient(180deg,#d3d5da,#a4a7ae 60%,#8f9299)",
          boxShadow: "0 30px 70px -25px rgba(0,0,0,0.85)",
        }}
      >
        <div
          ref={wrapRef}
          className="relative w-full h-full overflow-hidden rounded-[3px]"
          style={{
            backgroundColor: "#f4f2ec",
            backgroundImage:
              "radial-gradient(120% 90% at 30% 20%, #fbfaf6 0%, #f1efe8 60%, #e8e5dc 100%)",
            boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.08), inset 0 3px 24px rgba(0,0,0,0.08)",
          }}
        >
          <canvas ref={paperRef} className="absolute inset-0 w-full h-full pointer-events-none" />
          <canvas
            ref={washRef}
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ mixBlendMode: "multiply" }}
          />
          <canvas ref={inkRef} className="absolute inset-0 w-full h-full pointer-events-none" />
          <canvas
            ref={fxRef}
            className="absolute inset-0 w-full h-full"
            style={{ cursor: "none", touchAction: "none" }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          />

          {/* light reflection across the board */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(115deg, transparent 32%, rgba(255,255,255,0.28) 42%, transparent 52%)",
            }}
          />

          {/* "start here" scribble, gone after the first stroke */}
          {anchor && !started && !signed && !unlocked && (
            <div
              className="absolute pointer-events-none flex items-start"
              style={{
                left: Math.max(6, anchor.x - 132),
                top: Math.max(6, anchor.y - 40),
                color: "#3f5f9e",
                fontFamily: HAND,
              }}
            >
              <span style={{ fontSize: 22, lineHeight: 1, transform: "rotate(-4deg)", display: "block" }}>
                start here
              </span>
              <svg width="46" height="30" viewBox="0 0 46 30" fill="none" aria-hidden="true">
                <path d="M2 4 C 18 2, 34 10, 40 24" stroke="#3f5f9e" strokeWidth="2" strokeLinecap="round" />
                <path d="M32 22 L40 25 L42 16" stroke="#3f5f9e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          )}

          {/* post-it that talks to the visitor */}
          <div
            className="absolute top-4 left-4 w-[180px] sm:w-[216px] pointer-events-none select-none"
            style={{
              background: "#f4de74",
              padding: "16px 14px 16px",
              transform: "rotate(-3deg)",
              boxShadow: "0 12px 18px -8px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.4)",
              fontFamily: HAND,
              color: "#3b3320",
            }}
          >
            <span
              className="absolute -top-2 left-1/2 w-16 h-4"
              style={{ background: "rgba(255,255,255,0.45)", transform: "translateX(-50%) rotate(2deg)" }}
            />
            <p style={{ fontSize: 28, lineHeight: 1, fontWeight: 700 }}>{shownMsg.t}</p>
            <p style={{ fontSize: 19, lineHeight: 1.15, marginTop: 6 }}>{shownMsg.s}</p>
          </div>
        </div>
      </div>

      {/* marker tray */}
      <div
        className="relative h-10 rounded-b-md flex items-end gap-3 px-5 pb-1.5"
        style={{
          background: "linear-gradient(180deg,#9a9da5,#7f828a)",
          boxShadow: "0 14px 30px -12px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.35)",
        }}
      >
        {MARKERS.map((c, i) => (
          <span
            key={c}
            aria-hidden="true"
            className="block h-3.5 w-[68px] rounded-[7px]"
            style={{
              background: `linear-gradient(90deg, ${c} 0 26%, #f0efeb 26% 100%)`,
              boxShadow: "0 2px 3px rgba(0,0,0,0.35)",
              transform: `rotate(${[-1.5, 1, -0.5][i]}deg)`,
            }}
          />
        ))}

        <div className="ml-auto flex items-center gap-4">
          <button
            onClick={handleClear}
            data-cursor="link"
            aria-label="Erase the board"
            className="flex items-center gap-2"
          >
            <span className="flex flex-col w-11 h-[18px] rounded-[3px] overflow-hidden shadow-[0_2px_3px_rgba(0,0,0,0.35)]">
              <span className="flex-1 bg-[#2b2d36]" />
              <span className="h-[7px] bg-[#e7e2d2]" />
            </span>
            <span style={{ fontFamily: HAND, fontSize: 17 }} className="text-[#20222a]/80">
              erase
            </span>
          </button>
          {onSkip && !unlocked && !signed && (
            <button
              onClick={onSkip}
              data-cursor="link"
              style={{ fontFamily: HAND, fontSize: 17 }}
              className="text-[#20222a]/55 hover:text-[#20222a] transition-colors"
            >
              skip
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export { ArtGate };
export default ArtGate;