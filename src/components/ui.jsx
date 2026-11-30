import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
import { CATEGORIES, useCategory } from "./CategoryContext";

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const TONES = {
  dark: "var(--c-base)",
  blue: "linear-gradient(180deg,var(--c-base) 0%,var(--c-mid) 50%,var(--c-base) 100%)",
  deep: "linear-gradient(180deg,var(--c-deep-a) 0%,var(--c-deep-b) 100%)",
};

export const ThemeSync = () => {
  const { category } = useCategory();
  useEffect(() => {
    document.documentElement.dataset.theme =
      category === "art" ? "art" : "dark";
  }, [category]);
  return null;
};

const fade = (s) => ({ maskImage: s, WebkitMaskImage: s });

const Cross = ({ className }) => (
  <svg
    aria-hidden="true"
    width="17"
    height="17"
    viewBox="0 0 17 17"
    className={`absolute text-white/30 ${className}`}
  >
    <path d="M8.5 0v17M0 8.5h17" stroke="currentColor" strokeWidth="1" />
  </svg>
);

/** Decorative layer behind a Slide's content. variant: grid | dots | hatch | rings */
export const Backdrop = ({ variant = "grid", num }) => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
  >
    {/* soft colour glows */}
    <div
      className="absolute -right-48 -top-24 h-[520px] w-[520px] rounded-full"
      style={{
        background: "radial-gradient(closest-side, var(--glow-a), transparent)",
      }}
    />
    <div
      className="absolute -bottom-40 -left-40 h-[460px] w-[460px] rounded-full"
      style={{
        background: "radial-gradient(closest-side, var(--glow-b), transparent)",
      }}
    />

    {/* pattern */}
    {variant === "grid" && (
      <div
        className="bg-grid absolute inset-0 opacity-30"
        style={fade(
          "radial-gradient(75% 60% at 50% 35%, #000 0%, transparent 100%)",
        )}
      />
    )}
    {variant === "dots" && (
      <div
        className="bg-dots absolute inset-0"
        style={fade(
          "linear-gradient(180deg, transparent, #000 25%, #000 75%, transparent)",
        )}
      />
    )}
    {variant === "hatch" && (
      <div
        className="bg-hatch absolute inset-0"
        style={fade(
          "linear-gradient(90deg, #000, transparent 45%, transparent 55%, #000)",
        )}
      />
    )}
    {variant === "rings" && (
      <svg
        viewBox="0 0 800 800"
        className="absolute -left-48 top-1/2 h-[900px] w-[900px] -translate-y-1/2 text-white/[0.09]"
        fill="none"
        stroke="currentColor"
      >
        <circle cx="400" cy="400" r="120" />
        <circle cx="400" cy="400" r="220" strokeDasharray="4 8" />
        <circle cx="400" cy="400" r="320" />
        <g className="orbit">
          <circle cx="400" cy="80" r="6" stroke="none" style={{ fill: "var(--dot)" }} />
        </g>
      </svg>
    )}

    {/* ruler along the left edge (lines up with the Hero frame) */}
    <div
      className="absolute bottom-24 left-[18px] top-24 hidden w-3 sm:block"
      style={{
        backgroundImage:
          "repeating-linear-gradient(to bottom, rgba(255,255,255,.28) 0 1px, transparent 1px 60px), repeating-linear-gradient(to bottom, rgba(255,255,255,.14) 0 1px, transparent 1px 12px)",
        backgroundSize: "12px 100%, 6px 100%",
        backgroundRepeat: "no-repeat",
      }}
    />

    {/* registration marks */}
    <Cross className="left-6 top-6" />
    <Cross className="right-6 top-6" />
    <Cross className="bottom-6 left-6" />
    <Cross className="bottom-6 right-6" />

    {/* ghost outline number / mark */}
    {num && (
      <span
        className="font-head absolute -right-4 top-6 select-none text-[clamp(160px,28vw,420px)] leading-none"
        style={{
          color: "transparent",
          WebkitTextStroke: "1px rgba(255,255,255,.07)",
        }}
      >
        {num}
      </span>
    )}
  </div>
);
/** A page "slide": it rises over the previous one, starting small + rounded and
 *  expanding to full width as you scroll (driven by wheel / trackpad / drag). */
export const Slide = ({
  id,
  tone = "dark",
  deco,
  num,
  className = "",
  children,
}) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 0.1"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [64, 0]);
  const shade = useTransform(scrollYProgress, [0, 1], [0.6, 0]);
  return (
    <motion.section
      id={id}
      ref={ref}
      style={{
        scale,
        borderTopLeftRadius: radius,
        borderTopRightRadius: radius,
        background: TONES[tone],
        transformOrigin: "50% 0%",
      }}
      className={`relative z-10 w-full overflow-hidden ${className}`}
    >
      {deco && <Backdrop variant={deco} num={num} />}
      {children}
      <motion.div
        aria-hidden="true"
        style={{ opacity: shade }}
        className="pointer-events-none absolute inset-0 z-[5] bg-black"
      />
    </motion.section>
  );
};

/** Inertial wheel scrolling (the "mouse-controlled swipe" feel). */
export const SmoothScroll = () => {
  useEffect(() => {
    const m = window.matchMedia;
    if (
      m("(pointer: coarse)").matches ||
      m("(prefers-reduced-motion: reduce)").matches
    )
      return;
    let target = window.scrollY,
      current = target,
      raf = 0;
    const max = () =>
      document.documentElement.scrollHeight - window.innerHeight;
    const loop = () => {
      current += (target - current) * 0.09;
      if (Math.abs(target - current) < 0.5) {
        window.scrollTo({ top: target, behavior: "instant" });
        raf = 0;
        return;
      }
      window.scrollTo({ top: current, behavior: "instant" });
      raf = requestAnimationFrame(loop);
    };
    const onWheel = (e) => {
      if (e.defaultPrevented || e.ctrlKey) return;
      if (document.body.style.overflow === "hidden") return;
      if (e.target.closest?.("[data-lenis-prevent]")) return;
      e.preventDefault();
      target = clamp(
        target + e.deltaY * (e.deltaMode === 1 ? 32 : 1),
        0,
        max(),
      );
      if (!raf) {
        current = window.scrollY;
        raf = requestAnimationFrame(loop);
      }
    };
    const onScroll = () => {
      if (!raf) target = current = window.scrollY;
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return null;
};

export const RevealTitle = ({ children, className = "", as: Tag = "h2" }) => {
  const text = String(children);
  return (
    <Tag className={`font-head ${className}`} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="mr-[0.2em] inline-block overflow-hidden pb-[0.05em] align-bottom"
        >
          <motion.span
            className="inline-block"
            initial={{ y: "105%" }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, margin: "-8%" }}
            transition={{
              duration: 0.85,
              delay: i * 0.08,
              ease: [0.2, 0.8, 0.2, 1],
            }}
          >
            {w}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
};

export const SectionHead = ({ num, tag, title, desc, center = false }) => (
  <div className={`flex flex-col ${center ? "items-center text-center" : ""}`}>
    <div className="mb-5 flex items-center gap-3">
      <span className="grid h-9 w-9 place-items-center border border-[var(--line-strong)] font-mono text-[11px] text-[var(--ink-dim)]">
        {num}
      </span>
      <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--ink-dim)]">
        {tag}
      </span>
    </div>
    <RevealTitle className="text-[clamp(46px,9vw,136px)] text-white">
      {title}
    </RevealTitle>
    {desc && (
      <p className="mt-6 max-w-md text-[13px] leading-relaxed text-white/80">
        {desc}
      </p>
    )}
  </div>
);

export const CategoryTabs = ({
  value,
  onChange,
  className = "",
  size = "md",
}) => (
  <div className={`flex items-center ${className}`} role="tablist">
    {CATEGORIES.map((c) => (
      <button
        key={c}
        role="tab"
        aria-selected={value === c}
        data-cursor="link"
        onClick={() => onChange(c)}
        className={`font-mono uppercase tracking-[0.12em] transition-colors ${
          size === "sm" ? "px-3 py-1 text-[11px]" : "px-5 py-4 text-[12px]"
        } ${value === c ? "text-white" : "text-[var(--ink-dim)] hover:text-white"}`}
      >
        <span className={value === c ? "bracket" : ""}>/ {c}</span>
      </button>
    ))}
  </div>
);

export const Portal = ({ children }) => createPortal(children, document.body);

/** Modal: portal + Esc + body lock. z is below the custom cursor (9999) on purpose. */
export const Modal = ({ open, onClose, children, className = "max-w-5xl" }) => {
  useEffect(() => {
    if (!open) return;
    const k = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  return (
    <Portal>
      <AnimatePresence>
        {open && (
          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9000] flex items-center justify-center bg-[#0a0c16]/90 p-4 backdrop-blur-md md:p-8"
            onClick={onClose}
          >
            <motion.div
              initial={{ y: 30, scale: 0.96, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 20, scale: 0.97, opacity: 0 }}
              transition={{ type: "spring", damping: 26, stiffness: 280 }}
              onClick={(e) => e.stopPropagation()}
              className={`thin-scroll relative max-h-[92vh] w-full overflow-y-auto border border-[var(--line-strong)] bg-[var(--surface)] ${className}`}
            >
              <button
                onClick={onClose}
                data-cursor="link"
                className="absolute right-3 top-3 z-20 flex items-center gap-2 bg-white px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#171a27]"
              >
                Close <span className="bg-[#171a27]/10 px-1.5">ESC</span>
              </button>
              {children}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Portal>
  );
};

/** Image gallery with prev / next (buttons, thumbnails, arrow keys). */
export const Gallery = ({ images, alt = "" }) => {
  const [i, setI] = useState(0);
  const n = images.length;
  const go = (d) => setI((v) => (v + d + n) % n);
  useEffect(() => {
    if (n < 2) return;
    const k = (e) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [n]);

  const btn =
    "absolute top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center border border-white/30 bg-black/50 text-white backdrop-blur transition-colors hover:bg-white hover:text-black";
  return (
    <div>
      <div className="relative aspect-video overflow-hidden bg-black/40">
        <AnimatePresence mode="wait" initial={false}>
          <motion.img
            key={i}
            src={images[i]}
            alt={`${alt} ${i + 1}`}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 h-full w-full object-contain"
            draggable={false}
          />
        </AnimatePresence>
        {n > 1 && (
          <>
            <button
              onClick={() => go(-1)}
              className={`${btn} left-3`}
              aria-label="Previous image"
              data-cursor="link"
            >
              ←
            </button>
            <button
              onClick={() => go(1)}
              className={`${btn} right-3`}
              aria-label="Next image"
              data-cursor="link"
            >
              →
            </button>
            <span className="absolute bottom-3 left-3 bg-black/60 px-2 py-1 font-mono text-[10px] text-white">
              {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </span>
          </>
        )}
      </div>
      {n > 1 && (
        <div className="flex gap-2 overflow-x-auto p-3">
          {images.map((src, k) => (
            <button
              key={k}
              onClick={() => setI(k)}
              className={`h-14 w-24 shrink-0 overflow-hidden border transition-opacity ${
                k === i
                  ? "border-white opacity-100"
                  : "border-white/10 opacity-50 hover:opacity-80"
              }`}
            >
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const hostLabel = (url = "", fallback = "the platform") => {
  const u = url.toLowerCase();
  if (u.includes("instagram")) return "Instagram";
  if (u.includes("behance")) return "Behance";
  if (u.includes("github")) return "GitHub";
  if (u.includes("spotify")) return "Spotify";
  if (u.includes("youtube") || u.includes("youtu.be")) return "YouTube";
  if (u.includes("soundcloud")) return "SoundCloud";
  if (u.includes("music.apple")) return "Apple Music";
  if (u.includes("itch.io")) return "itch.io";
  if (u.includes("steampowered")) return "Steam";
  if (u.includes("epicgames")) return "Epic Games";
  if (u.includes("play.google")) return "Google Play";
  return fallback;
};

export const TagChips = ({ tags = [], className = "" }) => (
  <div className={`flex flex-wrap gap-2 ${className}`}>
    {tags.map((t) => (
      <span
        key={t.name}
        className="border border-[var(--line)] px-2 py-1 font-mono text-[9px] uppercase tracking-wider text-white/70"
      >
        {t.name}
      </span>
    ))}
  </div>
);
