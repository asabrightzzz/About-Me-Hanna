import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion } from "framer-motion";

const THRESHOLD = 240; // jarak dari dasar halaman (px) saat tombol mulai muncul

const BackToTop = () => {
  const [show, setShow] = useState(false);
  const ctrl = useRef(null);

  useEffect(() => {
    const check = () => {
      const bottom = window.scrollY + window.innerHeight;
      const total = document.documentElement.scrollHeight;
      setShow(total - bottom <= THRESHOLD && window.scrollY > window.innerHeight);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  useEffect(() => () => ctrl.current?.stop(), []);

  const goTop = () => {
    ctrl.current?.stop();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    const from = window.scrollY;
    ctrl.current = animate(from, 0, {
      duration: Math.min(2, Math.max(0.9, from / 4000)), // makin jauh makin lama, dibatasi 0.9–2 detik
      ease: [0.7, 0, 0.2, 1],
      onUpdate: (v) => window.scrollTo({ top: v, behavior: "instant" }),
    });
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
          onClick={goTop}
          data-cursor="link"
          aria-label="Back to top"
          className="group fixed bottom-5 right-5 z-[55] flex items-center gap-3 bg-white px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-[color:var(--c-base)] shadow-[0_18px_40px_-14px_rgba(0,0,0,.9)] transition-transform hover:-translate-y-1 sm:bottom-8 sm:right-8"
        >
          <span className="hidden sm:inline">Back to top</span>
          <span className="grid h-5 w-5 place-items-center bg-[var(--c-base)] text-white transition-transform duration-300 group-hover:-translate-y-0.5">
            ↑
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
};

export default BackToTop;