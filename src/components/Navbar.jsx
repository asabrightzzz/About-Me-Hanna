import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const LINKS = [
  ["About", "about"],
  ["Expertise", "expertise"],
  ["Works", "works"],
  ["Stack", "tech"],
  ["Documentations", "documentation"],
  ["Certificates", "certificates"],
  ["Contact", "contact"],
];

const Navbar = () => {
  const [active, setActive] = useState("");
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > last && y > window.innerHeight * 0.6);
      last = y;
      let cur = "";
      for (const [, id] of LINKS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) cur = id;
      }
      setActive(cur);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <nav
        className={`fixed inset-x-0 top-0 z-50 flex items-center justify-between px-[28px] pt-[28px] text-white mix-blend-difference transition-transform duration-500 sm:px-[44px] ${
          hidden && !open ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <a href="#hero" data-cursor="link" className="text-[18px] font-black tracking-tight" onClick={() => setOpen(false)}>
          HM.
        </a>

        <ul className="hidden list-none gap-7 lg:flex">
          {LINKS.map(([label, id]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                data-cursor="link"
                className={`relative font-mono text-[11px] uppercase tracking-[0.08em] transition-opacity ${
                  active === id ? "opacity-100" : "opacity-60 hover:opacity-100"
                }`}
              >
                {label}
                {active === id && (
                  <motion.span layoutId="nav-dot" className="absolute -bottom-2 left-0 right-0 h-px bg-white" />
                )}
              </a>
            </li>
          ))}
        </ul>

        <button
          className="font-mono text-[11px] uppercase tracking-[0.1em] lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Menu"
        >
          {open ? "Close" : "Menu"}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.55, ease: [0.7, 0, 0.2, 1] }}
            className="fixed inset-0 z-[48] flex flex-col justify-center gap-2 bg-[var(--c-panel)] px-8"
          >
            {LINKS.map(([label, id], i) => (
              <motion.a
                key={id}
                href={`#${id}`}
                onClick={() => setOpen(false)}
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1, transition: { delay: 0.25 + i * 0.05 } }}
                className="font-head text-[11vw] text-white"
              >
                {label}
              </motion.a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
