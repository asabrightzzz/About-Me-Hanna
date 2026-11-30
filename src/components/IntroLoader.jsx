import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FaDesktop, FaGamepad, FaPaintBrush, FaMusic } from "react-icons/fa";

const SESSION_KEY = "studio-intro-seen";
const DURATION = 2800;

const STAGES = [
  { id: "tech", label: "Tech", Icon: FaDesktop },
  { id: "game", label: "Game", Icon: FaGamepad },
  { id: "art", label: "Art", Icon: FaPaintBrush },
  { id: "music", label: "Music", Icon: FaMusic },
];

const IntroLoader = () => {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  const close = () => {
    sessionStorage.setItem(SESSION_KEY, "1");
    setVisible(false);
  };

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY)) return;
    setVisible(true);
  }, []);

  // lock scroll while visible
  useEffect(() => {
    if (!visible) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev === "hidden" ? "" : prev;
    };
  }, [visible]);

  // eased progress 0 -> 100, then auto close
  useEffect(() => {
    if (!visible) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dur = reduce ? 600 : DURATION;
    const start = performance.now();
    let raf, to;
    const loop = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      setProgress(Math.round(e * 100));
      if (p < 1) raf = requestAnimationFrame(loop);
      else to = setTimeout(close, 450);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(to);
    };
  }, [visible]);

  const stage = Math.min(STAGES.length - 1, Math.floor(progress / 25));
  const words = ["Hanna", "Maria"];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.8, ease: [0.7, 0, 0.2, 1] }}
          className="fixed inset-0 z-[100000] flex flex-col items-center justify-center overflow-hidden px-6 text-white"
          style={{ background: "linear-gradient(180deg,#232a47 0%,#171a27 40%,#171a27 100%)" }}
        >
          {/* frame, same as Hero */}
          <div className="pointer-events-none absolute inset-[18px] border border-[var(--line)]" />

          {/* top bar */}
          <div className="absolute inset-x-[34px] top-[34px] flex items-center justify-between sm:inset-x-[50px]">
            <span className="text-[18px] font-black tracking-tight">HM.</span>
            <button
              onClick={close}
              data-cursor="link"
              className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ink-dim)] transition-colors hover:text-white"
            >
              Skip ↗
            </button>
          </div>

          {/* title */}
          <div className="relative">
            <span className="absolute -top-[1.4em] left-0 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--ink-dim)]">
              Portfolio · 2025
            </span>
            <h1 className="font-head bracket bracket-lg flex gap-[0.2em] px-2 text-[clamp(40px,10vw,150px)] leading-[0.95]">
              {words.map((w, i) => (
                <span key={w} className="inline-block overflow-hidden pb-[0.05em]">
                  <motion.span
                    className="inline-block"
                    initial={{ y: "105%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.85, delay: 0.15 + i * 0.1, ease: [0.2, 0.8, 0.2, 1] }}
                  >
                    {w}
                  </motion.span>
                </span>
              ))}
            </h1>
          </div>

          {/* discipline cards light up one by one */}
          <div className="mt-14 flex flex-wrap justify-center gap-3">
            {STAGES.map(({ id, label, Icon }, i) => {
              const on = i <= stage;
              return (
                <motion.div
                  key={id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + i * 0.08 }}
                  className={`relative flex h-[84px] w-[84px] flex-col items-center justify-center gap-2 border bg-[#171a27]/90 transition-colors duration-300 sm:h-[104px] sm:w-[104px] ${
                    on ? "border-[var(--accent)] text-white" : "border-white/20 text-white/35"
                  }`}
                >
                  <span className="absolute left-2 top-1.5 font-mono text-[8px] text-white/40">0{i + 1}</span>
                  <span className={`absolute right-2 top-2 h-1.5 w-1.5 transition-colors ${on ? "bg-[var(--accent)]" : "bg-white/25"}`} />
                  <Icon className="text-[24px] sm:text-[30px]" />
                  <span className="text-[11px] font-medium sm:text-[13px]">{label}</span>
                </motion.div>
              );
            })}
          </div>

          {/* bottom: status + progress line */}
          <div className="absolute inset-x-[34px] bottom-[44px] sm:inset-x-[50px]">
            <div className="mb-3 flex items-end justify-between font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--ink-dim)]">
              <span>
                <span className="text-[var(--accent)]">// </span>
                loading {STAGES[stage].label.toLowerCase()}
              </span>
              <span className="text-[clamp(28px,5vw,56px)] font-black leading-none tracking-tight text-white tabular-nums">
                {String(progress).padStart(3, "0")}
              </span>
            </div>
            <div className="h-px w-full bg-white/15">
              <div className="h-px bg-white" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default IntroLoader;