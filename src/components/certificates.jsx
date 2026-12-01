import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { Slide, SectionHead, Portal, clamp } from "./ui";
import { certificates } from "../constants";

const CW = 300,
  CH = 212,
  GAP = 40;

/* Fullscreen draggable wall. Every card is positioned each frame from its distance to the
   screen centre: far cards shrink, tilt and fade, so the wall feels curved (fisheye).
   Positions wrap around, so the wall never ends. */
const Wall = ({ items, onClose }) => {
  const root = useRef(null);
  const nodes = useRef([]);
  const s = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    down: false,
    moved: 0,
    lx: 0,
    ly: 0,
    hit: null,
  });
  const [grid, setGrid] = useState({ cols: 7, rows: 5 });
  const [sel, setSel] = useState(null);

  useEffect(() => {
    const f = () =>
      setGrid({
        cols: Math.max(5, Math.ceil((window.innerWidth + CW * 2) / (CW + GAP))),
        rows: Math.max(
          4,
          Math.ceil((window.innerHeight + CH * 2) / (CH + GAP)),
        ),
      });
    f();
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);

  const cells = useMemo(() => {
    const out = [];
    for (let r = 0; r < grid.rows; r++)
      for (let c = 0; c < grid.cols; c++) {
        const k = r * grid.cols + c;
        out.push({
          r,
          c,
          idx: (c + r * 2) % items.length,
          rot: (((k * 9301 + 49297) % 233280) / 233280 - 0.5) * 12,
        });
      }
    return out;
  }, [grid, items.length]);

  useEffect(() => {
    let raf;
    const st = s.current;
    const PX = grid.cols * (CW + GAP),
      PY = grid.rows * (CH + GAP);
    const tick = () => {
      const vw = window.innerWidth,
        vh = window.innerHeight;
      if (!st.down) {
        st.x += st.vx;
        st.y += st.vy;
        st.vx *= 0.95;
        st.vy *= 0.95;
      }
      cells.forEach((cell, k) => {
        const el = nodes.current[k];
        if (!el) return;
        let rx = cell.c * (CW + GAP) + (cell.r % 2) * ((CW + GAP) / 2) + st.x;
        let ry = cell.r * (CH + GAP) + st.y;
        rx = ((((rx + PX / 2) % PX) + PX) % PX) - PX / 2;
        ry = ((((ry + PY / 2) % PY) + PY) % PY) - PY / 2;
        const nx = rx / (vw / 2),
          ny = ry / (vh / 2);
        const d = Math.hypot(nx, ny * 0.9);
        const sc = clamp(1.12 - d * 0.42, 0.42, 1.12);
        el.style.transform = `translate3d(${vw / 2 + rx - CW / 2}px,${vh / 2 + ry - CH / 2}px,0) perspective(1000px) rotateY(${-nx * 28}deg) rotateX(${ny * 22}deg) rotate(${cell.rot * (0.3 + d)}deg) scale(${sc})`;
        el.style.opacity = clamp(1.25 - d * 0.6, 0.15, 1);
        el.style.zIndex = Math.round(sc * 100);
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [cells, grid]);

  // wheel pans the wall; native listener because React's wheel handler is passive
  useEffect(() => {
    const el = root.current;
    const w = (e) => {
      e.preventDefault();
      const st = s.current;
      st.vx = clamp(st.vx - e.deltaX * 0.08, -60, 60);
      st.vy = clamp(st.vy - e.deltaY * 0.08, -60, 60);
    };
    el.addEventListener("wheel", w, { passive: false });
    return () => el.removeEventListener("wheel", w);
  }, []);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const k = (e) => {
      if (e.key === "Escape") sel !== null ? setSel(null) : onClose();
      if (sel !== null && e.key === "ArrowRight")
        setSel((v) => (v + 1) % items.length);
      if (sel !== null && e.key === "ArrowLeft")
        setSel((v) => (v - 1 + items.length) % items.length);
    };
    window.addEventListener("keydown", k);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", k);
    };
  }, [sel, onClose, items.length]);

  const down = (e) => {
    if (e.target.closest("[data-ui]")) return;
    const st = s.current;
    st.down = true;
    st.moved = 0;
    st.lx = e.clientX;
    st.ly = e.clientY;
    st.vx = st.vy = 0;
    st.hit = e.target.closest("[data-i]");
    root.current.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    const st = s.current;
    if (!st.down) return;
    const dx = e.clientX - st.lx,
      dy = e.clientY - st.ly;
    st.lx = e.clientX;
    st.ly = e.clientY;
    st.x += dx;
    st.y += dy;
    st.vx = dx;
    st.vy = dy;
    st.moved += Math.abs(dx) + Math.abs(dy);
  };
  const up = () => {
    const st = s.current;
    if (!st.down) return;
    st.down = false;
    if (st.moved < 6 && st.hit) setSel(Number(st.hit.dataset.i));
  };

  const it = sel !== null ? items[sel] : null;
  const chip =
    "bg-white px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[color:var(--c-base)]";

  return (
    <Portal>
      <motion.div
        ref={root}
        data-lenis-prevent
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        data-cursor="art"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className="fixed inset-0 z-[9000] touch-none select-none overflow-hidden"
        style={{
          background:
            "radial-gradient(90% 80% at 50% 50%, var(--c-mid) 0%, var(--c-panel) 70%, var(--c-overlay) 100%)",
        }}
      >
        {cells.map((cell, k) => (
          <div
            key={k}
            ref={(el) => (nodes.current[k] = el)}
            data-i={cell.idx}
            className="absolute left-0 top-0 overflow-hidden rounded-md border border-white/10 bg-[var(--c-card)] shadow-[0_20px_40px_-15px_rgba(0,0,0,.8)] grayscale brightness-90"
            style={{ width: CW, height: CH, willChange: "transform" }}
          >
            <img
              src={items[cell.idx].image}
              alt={items[cell.idx].name}
              draggable={false}
              className="pointer-events-none h-full w-full object-cover"
            />
          </div>
        ))}

        <div
          data-ui
          className="absolute left-1/2 top-5 z-[500] flex -translate-x-1/2 items-center gap-3"
        >
          <span className={chip}>Certificates ({items.length})</span>
          <button
            onClick={onClose}
            data-cursor="link"
            className={`${chip} flex items-center gap-2`}
          >
            Close <span className="bg-[#171a27]/10 px-1.5">ESC</span>
          </button>
        </div>
        <p
          data-ui
          className="pointer-events-none absolute bottom-5 left-1/2 z-[500] -translate-x-1/2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/50"
        >
          Drag or scroll to explore · click a card
        </p>

        <AnimatePresence>
          {it && (
            <motion.div
              data-ui
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSel(null)}
              className="absolute inset-0 z-[600] flex flex-col items-center justify-center overlay-surface p-4 backdrop-blur-md"
            >
              <motion.img
                key={sel}
                initial={{ scale: 0.92, opacity: 0, filter: "grayscale(1)" }}
                animate={{ scale: 1, opacity: 1, filter: "grayscale(0)" }}
                transition={{
                  duration: 0.4,
                  filter: { duration: 0.9, delay: 0.15 },
                }}
                src={it.image}
                alt={it.name}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[68vh] max-w-full rounded-md border border-white/15 object-contain shadow-2xl"
              />
              <div
                className="mt-6 max-w-2xl text-center"
                onClick={(e) => e.stopPropagation()}
              >
                <h3 className="text-[24px] font-extrabold text-white sm:text-[32px]">
                  {it.name}
                </h3>
                {it.issuer && (
                  <p className="mt-1 font-mono text-[12px] text-[var(--accent)]">
                    {it.issuer}
                  </p>
                )}
                {it.description && (
                  <p className="mt-3 text-[13px] leading-relaxed text-white/70">
                    {it.description}
                  </p>
                )}
                {it.date && (
                  <p className="mt-3 font-mono text-[11px] text-white/40">
                    Issued: {it.date}
                  </p>
                )}
              </div>
              {items.length > 1 && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSel((v) => (v - 1 + items.length) % items.length);
                    }}
                    data-cursor="link"
                    aria-label="Previous"
                    className="absolute left-4 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center border border-white/30 text-white hover:bg-white hover:text-black"
                  >
                    ←
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSel((v) => (v + 1) % items.length);
                    }}
                    data-cursor="link"
                    aria-label="Next"
                    className="absolute right-4 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center border border-white/30 text-white hover:bg-white hover:text-black"
                  >
                    →
                  </button>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </Portal>
  );
};

const Certificates = () => {
  const [open, setOpen] = useState(false);
  const preview = Array.from(
    { length: Math.min(8, Math.max(certificates.length, 1)) },
    (_, i) => certificates[i % certificates.length],
  );
  const mx = useMotionValue(0.5),
    my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [8, -8]), {
    stiffness: 80,
    damping: 15,
  });
  const ry = useSpring(useTransform(mx, [0, 1], [-10, 10]), {
    stiffness: 80,
    damping: 15,
  });

  return (
    <Slide id="certificates" tone="blue">
      <div className="mx-auto max-w-[1100px] px-5 py-24 sm:px-10 sm:py-32">
        <SectionHead
          center
          num="07"
          tag="Certificates"
          title="Certificates"
          desc="Selected certificates and awards. Open the wall, drag it around, and click any card for the full view."
        />

        <div className="mt-14 flex justify-center">
          <span className="mb-[-14px] z-10 bg-white px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[color:var(--c-base)]">
            Open gallery ↗
          </span>
        </div>
        <button
          onClick={() => setOpen(true)}
          data-cursor="art"
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            mx.set((e.clientX - r.left) / r.width);
            my.set((e.clientY - r.top) / r.height);
          }}
          onMouseLeave={() => {
            mx.set(0.5);
            my.set(0.5);
          }}
          className="block w-full border border-[var(--line)] bg-[var(--c-panel-2)] p-5 shadow-[0_30px_80px_-30px_rgba(0,0,0,.9)] sm:p-8"
          aria-label="Open certificates gallery"
        >
          <motion.div
            style={{ rotateX: rx, rotateY: ry, transformPerspective: 1100 }}
            className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"
          >
            {preview.map((c, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="aspect-[300/212] overflow-hidden rounded-sm border border-white/10"
              >
                <img
                  src={c.image}
                  alt={c.name}
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                />
              </motion.div>
            ))}
          </motion.div>
        </button>
      </div>

      <AnimatePresence>
        {open && <Wall items={certificates} onClose={() => setOpen(false)} />}
      </AnimatePresence>
    </Slide>
  );
};

export default Certificates;
