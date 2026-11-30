import React, { useEffect, useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { Typewriter } from "react-simple-typewriter";
import {
  FaDesktop,
  FaGamepad,
  FaPaintBrush,
  FaMusic,
  FaPhoneAlt,
} from "react-icons/fa";
import heroCutout from "../assets/hero-cutout.png"; // transparent PNG cut-out; only its SHAPE is shown
import { useCategory } from "./CategoryContext";
import { CategoryTabs, ThemeSync } from "./ui";

// Different radii + speeds so the cards drift past each other instead of marching in a ring.
const CARDS = [
  {
    id: "tech",
    label: "Tech",
    Icon: FaDesktop,
    phase: 3.9,
    rx: 0.4,
    ry: 0.33,
    speed: 0.2,
  },
  {
    id: "game",
    label: "Game",
    Icon: FaGamepad,
    phase: 5.3,
    rx: 0.34,
    ry: 0.4,
    speed: 0.17,
  },
  {
    id: "art",
    label: "Art",
    Icon: FaPaintBrush,
    phase: 0.2,
    rx: 0.43,
    ry: 0.36,
    speed: 0.24,
  },
  {
    id: "music",
    label: "Music",
    Icon: FaMusic,
    phase: 2.1,
    rx: 0.37,
    ry: 0.31,
    speed: 0.19,
  },
];

const FloatCard = ({ card, stageRef, paused, active, onPick }) => {
  const x = useMotionValue(-300);
  const y = useMotionValue(-300);
  const s = useMotionValue(1);
  const t = useRef(card.phase);
  const dragging = useRef(false);
  const moved = useRef(false);

  useAnimationFrame((_, delta) => {
    const st = stageRef.current;
    if (!st || paused.current) return;
    if (!dragging.current) t.current += (delta / 1000) * card.speed;
    const W = st.clientWidth,
      H = st.clientHeight;
    const size = W < 620 ? 84 : 124;
    const a = t.current;
    x.set(W / 2 + Math.cos(a) * card.rx * W - size / 2);
    y.set(H * 0.46 + Math.sin(a) * card.ry * H - size / 2);
    s.set(0.86 + 0.24 * ((Math.sin(a) + 1) / 2)); // closer = bigger
  });

  const { Icon } = card;
  return (
    <motion.div
      style={{ x, y }}
      className="absolute left-0 top-0 z-30 h-[84px] w-[84px] sm:h-[124px] sm:w-[124px]"
    >
      {/* the draggable hit-area is un-scaled so it tracks the pointer 1:1; only the visual scales */}
      <motion.button
        drag
        dragSnapToOrigin
        dragElastic={0.15}
        dragMomentum={false}
        data-cursor="art"
        onPointerDown={() => (moved.current = false)}
        onDragStart={() => {
          dragging.current = true;
          moved.current = true;
        }}
        onDragEnd={() => (dragging.current = false)}
        onClick={() => {
          if (moved.current) return;
          onPick(card.id);
        }}
        whileHover={{ scale: 1.06 }}
        whileDrag={{ scale: 1.12 }}
        className="h-full w-full touch-none"
        aria-label={`${card.label} — switch mode`}
      >
        <motion.div
          style={{ scale: s }}
          className={`card-surface relative flex h-full w-full flex-col items-center justify-center gap-2 border text-white backdrop-blur-sm transition-colors duration-300 ${
            active ? "border-[var(--accent)]" : "border-white/25"
          }`}
        >
          <span className="absolute left-2 top-1.5 font-mono text-[8px] text-white/40">
            Skills
          </span>
          <span
            className={`absolute right-2 top-2 h-1.5 w-1.5 transition-colors ${
              active ? "bg-[var(--accent)]" : "bg-white/25"
            }`}
          />
          <Icon className="text-[26px] sm:text-[38px]" />
          <span className="text-[11px] font-medium sm:text-[15px]">
            {card.label}
          </span>
        </motion.div>
      </motion.button>
    </motion.div>
  );
};

const Hero = () => {
  const { category, setCategory } = useCategory();
  const isArt = category === "art";
  const stageRef = useRef(null);
  const paused = useRef(false);

  // tiny pointer parallax on the silhouette
  const mx = useMotionValue(0),
    my = useMotionValue(0);
  const px = useSpring(useTransform(mx, [-1, 1], [-14, 14]), {
    stiffness: 60,
    damping: 18,
  });
  const py = useSpring(useTransform(my, [-1, 1], [-8, 8]), {
    stiffness: 60,
    damping: 18,
  });

  useEffect(() => {
    const f = () =>
      (paused.current = window.scrollY > window.innerHeight * 1.05);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  // tapping Art twice flips back to the dark theme
  const pick = (id) => setCategory(id === "art" && isArt ? "tech" : id);

  const blend = isArt ? "" : "mix-blend-difference";

  // the cut-out PNG is used as a mask, so the gradient takes exactly its shape
  const silhouetteMask = {
    maskImage: `url(${heroCutout})`,
    WebkitMaskImage: `url(${heroCutout})`,
    maskSize: "100% 100%",
    WebkitMaskSize: "100% 100%",
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
  };

  return (
    <div
      id="hero"
      ref={stageRef}
      className="relative h-full w-full overflow-hidden"
      style={{
        background:
          "linear-gradient(180deg,var(--c-top) 0%,var(--c-base) 38%,var(--c-base) 100%)",
      }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
        my.set(((e.clientY - r.top) / r.height) * 2 - 1);
      }}
    >
      {/* sets <html data-theme="art|dark"> so the whole site changes colour */}
      <ThemeSync />

      {/* colourful aurora, only visible in the Art theme */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-1000"
        style={{
          opacity: isArt ? 1 : 0,
          background:
            "radial-gradient(40% 35% at 18% 25%, rgba(255,107,74,.38), transparent), radial-gradient(35% 40% at 85% 30%, rgba(34,211,238,.30), transparent), radial-gradient(45% 40% at 60% 95%, rgba(236,72,153,.34), transparent)",
        }}
      />

      <div
        aria-hidden="true"
        className="bg-grid pointer-events-none absolute inset-[18px] opacity-[.12]"
        style={{
          maskImage: "linear-gradient(180deg,#000,transparent 70%)",
          WebkitMaskImage: "linear-gradient(180deg,#000,transparent 70%)",
        }}
      />
      <div className="pointer-events-none absolute inset-[18px] border border-[var(--line)]" />

      <CategoryTabs
        size="sm"
        value={category}
        onChange={setCategory}
        className="absolute left-[34px] top-[78px] z-40 flex-wrap sm:left-[50px]"
      />

      {/* silhouette: white in dark theme, colour gradient in Art theme (no real photo shown) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[9%] flex items-end justify-center">
        <motion.div
          style={{ x: px, y: py }}
          className="relative h-full max-w-none shrink-0"
        >
          {/* base: white silhouette (also defines the box size) */}
          <img
            src={heroCutout}
            alt=""
            draggable={false}
            className="block h-full w-auto max-w-none select-none"
            style={{ filter: "brightness(0) invert(1)" }}
          />
          {/* overlay: gradient clipped to the exact same shape, fades in for Art */}
          <motion.div
            aria-hidden="true"
            className="absolute inset-0"
            initial={false}
            animate={{ opacity: isArt ? 1 : 0 }}
            transition={{ duration: 0.9, ease: "easeInOut" }}
            style={{
              ...silhouetteMask,
              background:
                "linear-gradient(160deg,#ffb347 0%,#ff6b4a 25%,#ec4899 50%,#8b5cf6 75%,#22d3ee 100%)",
            }}
          />
        </motion.div>
      </div>

      {/* title */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-[40%] z-20 flex justify-center text-white ${blend}`}
      >
        <div className="relative px-2">
          <span className="absolute -top-[1.1em] left-0 text-[clamp(14px,2vw,26px)] font-extrabold">
            I'M
          </span>
          <h1 className="font-head bracket bracket-lg relative text-[clamp(42px,9.4vw,150px)] leading-[0.95]">
            Hanna Maria
          </h1>
        </div>
      </div>
      <span className="absolute left-[7%] top-[50%] z-20 hidden h-9 w-9 place-items-center border border-white/30 font-mono text-[11px] text-white/60 md:grid">
        01
      </span>

      {CARDS.map((c) => (
        <FloatCard
          key={c.id}
          card={c}
          stageRef={stageRef}
          paused={paused}
          active={category === c.id}
          onPick={pick}
        />
      ))}

      {/* bottom bar */}
      <div className="absolute inset-x-[34px] bottom-[44px] z-30 flex flex-col justify-between gap-5 sm:inset-x-[50px] md:flex-row md:items-end">
        <div className={`max-w-[340px] text-white ${blend}`}>
          <p className="text-[14px] font-bold leading-snug">
            I am a Creative Developer and Digital Artist who lives at the
            intersection of logic and design.
          </p>
          <p className="mt-1 font-mono text-[11px] uppercase tracking-wider opacity-70">
            <Typewriter
              words={[
                "Full-Stack Developer",
                "Digital Illustrator",
                "Sound Engineer",
                "Video & Motion Designer",
                "Game Developer",
              ]}
              loop={0}
              cursor
              cursorStyle="_"
              typeSpeed={50}
              deleteSpeed={30}
              delaySpeed={1500}
            />
          </p>
        </div>
        <div className="flex gap-3">
          <a
            href="#works"
            data-cursor="link"
            className="flex items-center gap-3 bg-white px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-[color:var(--c-base)] transition-transform hover:-translate-y-0.5"
          >
            See the work <span>↓</span>
          </a>
          <a
            href="#contact"
            data-cursor="link"
            className="btn-surface flex items-center gap-3 border border-white/30 px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-white/80 backdrop-blur transition-colors hover:border-white hover:text-white"
          >
            <FaPhoneAlt className="text-[10px]" /> Contact me
          </a>
        </div>
      </div>
      <div className="absolute inset-x-[34px] bottom-[34px] z-30 h-px bg-white/15 sm:inset-x-[50px]">
        <motion.span
          className="absolute left-0 top-0 h-px w-[12%] bg-white"
          animate={{ x: ["0%", "700%", "0%"] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
    </div>
  );
};

export default Hero;