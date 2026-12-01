import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
} from "framer-motion";
import { Slide, SectionHead, Modal, clamp } from "./ui";
import { documentations } from "../constants";

// 3D coverflow: drag / swipe / arrow keys. Cards fan out in depth, the centre card is framed,
// and the big title swaps letter-by-letter.
const Card = ({ item, i, pos, cw, ch, gap, onClick }) => {
  const d = useTransform(pos, (p) => i - p);
  const x = useTransform(d, (v) => {
    const a = Math.abs(v);
    return Math.sign(v) * (a < 1 ? a * gap : gap + (a - 1) * gap * 0.58);
  });
  const z = useTransform(d, (v) => -Math.min(Math.abs(v), 3) * 170);
  const rotateY = useTransform(d, (v) => clamp(-v * 42, -62, 62));
  const scale = useTransform(d, (v) => 1 - Math.min(Math.abs(v), 3) * 0.03);
  const opacity = useTransform(d, (v) => 1 - Math.min(Math.abs(v), 3.2) * 0.2);
  const filter = useTransform(
    d,
    (v) => `brightness(${1 - Math.min(Math.abs(v), 2.5) * 0.28})`,
  );

  return (
    <motion.button
      onClick={onClick}
      data-cursor="art"
      style={{
        x,
        z,
        rotateY,
        scale,
        opacity,
        filter,
        width: cw,
        height: ch,
        marginLeft: -cw / 2,
        marginTop: -ch / 2,
      }}
      className="absolute left-1/2 top-[46%] overflow-hidden rounded-xl bg-[var(--c-card)] shadow-[0_30px_60px_-20px_rgba(0,0,0,.9)]"
    >
      <img
        src={item.image}
        alt={item.title}
        draggable={false}
        className="h-full w-full select-none object-cover"
      />
    </motion.button>
  );
};

const Title = ({ text }) => (
  <AnimatePresence mode="wait">
    <motion.h3
      key={text}
      className="font-head flex overflow-hidden pb-[0.08em] text-[clamp(38px,8.2vw,124px)] leading-[0.95] text-white"
    >
      {[...text.toUpperCase()].map((c, i) => (
        <motion.span
          key={i}
          initial={{ y: "115%" }}
          animate={{
            y: 0,
            transition: {
              delay: i * 0.03,
              duration: 0.55,
              ease: [0.2, 0.8, 0.2, 1],
            },
          }}
          exit={{ y: "-115%", transition: { delay: i * 0.012, duration: 0.3 } }}
          className="inline-block whitespace-pre"
        >
          {c}
        </motion.span>
      ))}
    </motion.h3>
  </AnimatePresence>
);

const Documentations = () => {
  const items = documentations;
  const n = items.length;
  const stageRef = useRef(null);
  const pos = useMotionValue(0);
  const ctrl = useRef(null);
  const drag = useRef({ down: false, x: 0, t: 0, v: 0, moved: 0 });
  const [active, setActive] = useState(0);
  const [W, setW] = useState(1200);
  const [open, setOpen] = useState(null);

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(stageRef.current);
    return () => ro.disconnect();
  }, []);
  useMotionValueEvent(pos, "change", (v) => {
    const r = clamp(Math.round(v), 0, n - 1);
    setActive((a) => (a === r ? a : r));
  });

  const cw = clamp(W * 0.21, 160, 300);
  const ch = cw * 1.42;
  const gap = cw * 0.86;

  const snap = (t) => {
    ctrl.current?.stop();
    ctrl.current = animate(pos, clamp(Math.round(t), 0, n - 1), {
      type: "spring",
      stiffness: 110,
      damping: 19,
      mass: 0.9,
    });
  };

  const onDown = (e) => {
    const d = drag.current;
    d.down = true;
    d.x = e.clientX;
    d.t = performance.now();
    d.v = 0;
    d.moved = 0;
    ctrl.current?.stop();
    const move = (ev) => {
      const now = performance.now();
      const dx = ev.clientX - d.x;
      d.v = d.v * 0.6 + (dx / Math.max(1, now - d.t)) * 0.4;
      d.x = ev.clientX;
      d.t = now;
      d.moved += Math.abs(dx);
      pos.set(clamp(pos.get() - dx / gap, -0.4, n - 0.6));
    };
    const up = () => {
      d.down = false;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      snap(pos.get() - (d.v * 180) / gap);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const clickCard = (i) => {
    if (drag.current.moved > 6) return;
    if (i === Math.round(pos.get())) setOpen(i);
    else snap(i);
  };

  if (!n) return null;
  const cur = items[active];
  const pad = (v) => String(v).padStart(2, "0");

  return (
    <Slide id="documentation" tone="deep">
      <div className="mx-auto max-w-[1400px] px-4 py-24 sm:px-8 sm:py-32">
        <div className="mb-6 flex items-center justify-end gap-4 border-b border-[var(--line)] pb-4">
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--ink-dim)]">
            Swipe to explore moment
          </span>
        </div>

        <div
          ref={stageRef}
          tabIndex={0}
          onPointerDown={onDown}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") snap(active + 1);
            if (e.key === "ArrowLeft") snap(active - 1);
          }}
          onWheel={(e) =>
            Math.abs(e.deltaX) > Math.abs(e.deltaY) &&
            snap(pos.get() + Math.sign(e.deltaX))
          }
          className="relative h-[78vh] min-h-[520px] touch-pan-y select-none overflow-hidden rounded-[28px] outline-none"
          style={{
            perspective: 1500,
            background:
              "radial-gradient(120% 90% at 50% 112%, var(--c-mid) 0%, var(--c-panel) 48%, var(--c-overlay) 100%)",
          }}
        >
          <div
            className="absolute inset-0"
            style={{ transformStyle: "preserve-3d" }}
          >
            {items.map((it, i) => (
              <Card
                key={i}
                item={it}
                i={i}
                pos={pos}
                cw={cw}
                ch={ch}
                gap={gap}
                onClick={() => clickCard(i)}
              />
            ))}
          </div>

          {/* selection frame on the centre card */}
          <div
            className="pointer-events-none absolute left-1/2 top-[46%] border border-white/70"
            style={{
              width: cw + 16,
              height: ch + 16,
              transform: "translate(-50%,-50%)",
            }}
          >
            {[
              "-left-1 -top-1",
              "-right-1 -top-1",
              "-left-1 -bottom-1",
              "-right-1 -bottom-1",
            ].map((c) => (
              <span key={c} className={`absolute h-2 w-2 bg-white ${c}`} />
            ))}
            <span className="absolute -top-7 left-0 bg-white px-2 py-0.5 font-mono text-[10px] text-[color:var(--c-base)]">
              FIG. {pad(active + 1)}
            </span>
          </div>

          <div className="pointer-events-none absolute bottom-5 left-5 z-30 sm:bottom-8 sm:left-10">
            <Title text={cur.title} />
            <p className="mt-2 max-w-md font-mono text-[11px] leading-relaxed text-white/60">
              {cur.caption}
            </p>
          </div>

          <div className="absolute bottom-5 right-5 z-30 flex items-center gap-4 sm:bottom-8 sm:right-10">
            <span className="font-mono text-[11px] text-white/60">
              {pad(active + 1)} / {pad(n)}
            </span>
            <button
              onClick={() => snap(active - 1)}
              aria-label="Previous"
              data-cursor="link"
              className="grid h-9 w-9 place-items-center border border-white/30 text-white transition-colors hover:bg-white hover:text-black"
            >
              ←
            </button>
            <button
              onClick={() => snap(active + 1)}
              aria-label="Next"
              data-cursor="link"
              className="grid h-9 w-9 place-items-center border border-white/30 text-white transition-colors hover:bg-white hover:text-black"
            >
              →
            </button>
          </div>
        </div>

        <div className="mt-14">
          <SectionHead num="06" tag="Moments & events" title="Documentations" />
        </div>
      </div>

      <Modal
        open={open !== null}
        onClose={() => setOpen(null)}
        className="max-w-4xl"
      >
        {open !== null && (
          <>
            <img
              src={items[open].image}
              alt={items[open].title}
              className="max-h-[72vh] w-full object-contain bg-black/40"
            />
            <div className="p-6 sm:p-8">
              <h3 className="text-[26px] font-extrabold text-white">
                {items[open].title}
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-white/75">
                {items[open].caption}
              </p>
            </div>
          </>
        )}
      </Modal>
    </Slide>
  );
};

export default Documentations;
