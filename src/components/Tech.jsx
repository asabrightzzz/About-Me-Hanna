import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimationFrame, useMotionValue } from "framer-motion";
import { Slide, SectionHead, CategoryTabs } from "./ui";
import { useLinkedCategory} from "./CategoryContext";
import { technologyStacks } from "../constants";

const SPEED = 38; // px per second

const Row = ({ items, reverse }) => {
  const wrap = useRef(null);
  const track = useRef(null);
  const x = useMotionValue(0);
  const phase = useRef(reverse ? Math.PI : 0);
  const paused = useRef(false);
  const [range, setRange] = useState(0);

  useEffect(() => {
    const measure = () => {
      if (!wrap.current || !track.current) return;
      setRange(Math.max(0, track.current.scrollWidth - wrap.current.clientWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrap.current);
    ro.observe(track.current);
    return () => ro.disconnect();
  }, [items]);

  useAnimationFrame((_, delta) => {
    if (!range) {
      x.set(0);
      return;
    }
    if (paused.current) return;
    phase.current += ((Math.PI * SPEED) / range) * (delta / 1000);
    x.set(-range * (0.5 - 0.5 * Math.cos(phase.current))); // eases at both ends
  });

  const fade = range > 0 ? "linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)" : undefined;

  return (
    <div
      ref={wrap}
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      className="overflow-hidden pb-8 pt-3"
      style={{ maskImage: fade, WebkitMaskImage: fade }}
    >
      <motion.div
        ref={track}
        style={{ x }}
        className={`flex w-max gap-6 ${range === 0 ? "mx-auto" : "px-4"}`}
      >
        {items.map((t) => (
          <div key={t.name} data-cursor="art" className="group relative shrink-0">
            <div className="ticks grid h-[84px] w-[84px] place-items-center tile-surface backdrop-blur transition-all duration-300 group-hover:-translate-y-1 group-hover:bg-[var(--c-form)]">
              <img src={t.icon} alt={t.name} className="h-9 w-9 object-contain transition-transform duration-300 group-hover:scale-110" />
            </div>
            <span className="pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100">
              {t.name}
            </span>
          </div>
        ))}
      </motion.div>
    </div>
  );
};

const Tech = () => {
  const [cat, setCat] = useLinkedCategory();
  const items = useMemo(() => technologyStacks.filter((t) => t.category === cat), [cat]);
  const half = Math.ceil(items.length / 2);
  const split = items.length > 8;

  return (
    <Slide id="tech" tone="blue">
      <div className="mx-auto max-w-[1100px] px-5 py-24 sm:px-10 sm:py-32">
        <SectionHead
          center
          num="05"
          tag="Tech stack"
          title="Tech stack."
          desc="The tools I reach for in each discipline. Hover to pause the belt."
        />
        <div className="mt-12 border-y border-[var(--line)]">
          <CategoryTabs value={cat} onChange={setCat} className="w-full justify-between" />
        </div>

        <div className="relative mt-10 min-h-[190px]">
          <span className="absolute left-0 top-1/2 hidden h-24 w-px -translate-y-1/2 bg-[var(--line-strong)] sm:block" />
          <span className="absolute right-0 top-1/2 hidden h-24 w-px -translate-y-1/2 bg-[var(--line-strong)] sm:block" />
          <AnimatePresence mode="wait">
            <motion.div key={cat} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="px-0 sm:px-6">
              {items.length === 0 ? (
                <p className="py-16 text-center font-mono text-[12px] text-[var(--ink-dim)]">
                  <span className="text-[var(--accent)]">// </span>adding stack entries for {cat}
                </p>
              ) : split ? (
                <>
                  <Row items={items.slice(0, half)} />
                  <Row items={items.slice(half)} reverse />
                </>
              ) : (
                <Row items={items} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Slide>
  );
};

export default Tech;