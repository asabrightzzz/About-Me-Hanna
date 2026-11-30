import React, { useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { Slide, RevealTitle } from "./ui";
import myPhoto from "../assets/hannuy.jpeg";

const workStyles = [
  { title: "Fast Learner" },
  { title: "Multidisciplinary" },
  { title: "Teamwork" },
  { title: "Critical Thinking" },
  { title: "Leadership" },
  { title: "Adaptable" },
];

const P1 =
  "I'm a full-stack developer who also edits video, produces music, and draws not as side hobbies, but as one practice. Writing a clean function and mixing a clean track ask for the same thing: knowing exactly what to cut.";
const P2 =
  "Day to day that means shipping web products end-to-end, cutting and grading footage, designing graphics, engineering sound in the studio, and occasionally building the game those pieces all belong in.";

const Word = ({ w, i, n, p, strong }) => {
  const o = useTransform(p, [i / n, Math.min(1, (i + 3) / n)], [0.16, 1]);
  const u = useTransform(p, [i / n, Math.min(1, (i + 3) / n)], [0, 1]);
  return (
    <span className="relative inline-block">
      <motion.span
        style={{ opacity: o }}
        className={strong ? "font-semibold text-white" : ""}
      >
        {w}&nbsp;
      </motion.span>
      {strong && (
        <motion.span
          aria-hidden="true"
          style={{ scaleX: u }}
          className="absolute -bottom-0.5 left-0 right-1 h-[3px] origin-left bg-[var(--accent)]"
        />
      )}
    </span>
  );
};

// Words light up as you scroll past them, so the paragraph reads itself in.
const ScrubText = ({ text, strong = [] }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.88", "end 0.5"],
  });
  const words = text.split(" ");
  return (
    <p
      ref={ref}
      className="text-[16px] leading-[1.75] text-white/90 sm:text-[17px]"
    >
      {words.map((w, i) => (
        <Word
          key={i}
          w={w}
          i={i}
          n={words.length}
          p={scrollYProgress}
          strong={strong.includes(w.replace(/[.,]/g, ""))}
        />
      ))}
    </p>
  );
};

// Photo frame with a "design tool" crosshair that follows the pointer.
const PhotoFrame = () => {
  const mx = useMotionValue(0.5),
    my = useMotionValue(0.5);
  const [hover, setHover] = useState(false);
  const rx = useSpring(useTransform(my, [0, 1], [5, -5]), {
    stiffness: 120,
    damping: 16,
  });
  const ry = useSpring(useTransform(mx, [0, 1], [-7, 7]), {
    stiffness: 120,
    damping: 16,
  });
  const lx = useTransform(mx, (v) => `${v * 100}%`);
  const ly = useTransform(my, (v) => `${v * 100}%`);
  const coord = useTransform(
    [mx, my],
    ([a, b]) => `x ${Math.round(a * 1000)} · y ${Math.round(b * 1000)}`,
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
      className="relative w-[min(82vw,380px)]"
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="bg-white px-3 py-1 font-mono text-[11px] text-[color:var(--c-base)]">
          Hanna Maria | Bio
        </span>
        <span className="font-mono text-[11px] text-[var(--ink-dim)]">
          Bogor, Indonesia
        </span>
      </div>
      <motion.div
        data-cursor="art"
        style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => {
          setHover(false);
          mx.set(0.5);
          my.set(0.5);
        }}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width);
          my.set((e.clientY - r.top) / r.height);
        }}
        className="ticks relative aspect-[3/4] overflow-visible"
      >
        <div className="absolute inset-0 overflow-hidden">
          <img
            src={myPhoto}
            alt="Hanna Maria"
            className={`h-full w-full object-cover transition-all duration-700 ${hover ? "scale-100 grayscale-0" : "scale-105 grayscale-[60%]"}`}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to top,color-mix(in srgb,var(--c-base) 70%,transparent),transparent)",
            }}
          />
          <motion.span
            style={{ left: lx }}
            className={`absolute top-0 h-full w-px bg-white/50 transition-opacity ${hover ? "opacity-100" : "opacity-0"}`}
          />
          <motion.span
            style={{ top: ly }}
            className={`absolute left-0 h-px w-full bg-white/50 transition-opacity ${hover ? "opacity-100" : "opacity-0"}`}
          />
          <motion.span
            className={`absolute bottom-10 right-3 bg-black/60 px-2 py-1 font-mono text-[10px] text-white transition-opacity ${hover ? "opacity-100" : "opacity-0"}`}
          >
            {coord}
          </motion.span>
          <span className="absolute inset-x-0 bottom-3 text-center font-mono text-[12px] tracking-[0.18em] text-white/70">
            ARTIST &amp; ENGINEER
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
};

const About = () => (
  <Slide id="about" tone="blue">
    <div className="mx-auto max-w-[1180px] px-5 py-24 sm:px-10 sm:py-32">
      <div className="grid items-center gap-16 lg:grid-cols-2">
        <div className="flex justify-center lg:justify-start">
          <PhotoFrame />
        </div>

        <div>
          <div className="mb-5 flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center border border-[var(--line-strong)] font-mono text-[11px] text-[var(--ink-dim)]">
              02
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--ink-dim)]">
              Introduction
            </span>
          </div>
          <RevealTitle className="mb-8 text-[clamp(46px,8vw,110px)] text-white">
            About me
          </RevealTitle>
          <div className="space-y-5">
            <ScrubText text={P1} strong={["full-stack", "developer"]} />
            <ScrubText text={P2} />
          </div>
        </div>
      </div>

      <div className="mt-28 text-center">
        <p className="mb-8 font-mono text-[12px] uppercase tracking-[0.3em] text-[var(--ink-dim)]">
          — Work style —
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {workStyles.map((s, i) => (
            <motion.div
              key={s.title}
              drag
              dragSnapToOrigin
              dragElastic={0.3}
              data-cursor="art"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07 }}
              whileHover={{ y: -4, rotate: i % 2 ? 2 : -2 }}
              whileDrag={{ scale: 1.08, zIndex: 20 }}
              className="flex touch-none items-center gap-3 border border-[var(--line-strong)] btn-surface px-5 py-3 backdrop-blur"
            >
              <span className="text-[20px]">{s.icon}</span>
              <span className="font-mono text-[12px] tracking-wide text-white">
                {s.title}
              </span>
            </motion.div>
          ))}
        </div>
        <p className="mt-5 font-mono text-[10px] text-[var(--ink-dim)]">
          // they're draggable — they snap back
        </p>
      </div>
    </div>
  </Slide>
);

export default About;
