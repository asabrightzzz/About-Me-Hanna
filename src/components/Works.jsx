import React, { useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Slide, SectionHead, CategoryTabs } from "./ui";
import { useLinkedCategory } from "./CategoryContext";
import { projects } from "../constants";
import { norm } from "./works/Shared";
import TechPanel from "./works/TechPanel";
import ArtPanel from "./works/ArtPanel";
import GamePanel from "./works/GamePanel";
import MusicPanel from "./works/MusicPanel";

const PANELS = { tech: TechPanel, art: ArtPanel, game: GamePanel, music: MusicPanel };

const Empty = ({ cat }) => (
  <div className="grid min-h-[320px] place-items-center border border-dashed border-[var(--line)] text-center">
    <div>
      <p className="font-mono text-[12px] uppercase tracking-[0.2em] text-[var(--ink-dim)]">Work in progress</p>
      <p className="mt-3 text-[13px] text-white/60">Still crafting the {cat} showcase. Stay tuned.</p>
    </div>
  </div>
);

const Works = () => {
  const [cat, setCat] = useLinkedCategory();
  const list = useMemo(() => projects.filter((p) => p.category === cat).map(norm), [cat]);
  const Panel = PANELS[cat];

  return (
    <Slide id="works" tone="deep">
      <div className="mx-auto max-w-[1240px] px-5 py-24 sm:px-10 sm:py-32">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHead num="04" tag="Selected work" title="Selected work." />
          <p className="max-w-[260px] text-[12px] leading-relaxed text-white/80">
            Selected projects across code, art, games and music. Open any of them for the full story.
          </p>
        </div>

        <div className="mt-12 border-y border-[var(--line)]">
          <CategoryTabs value={cat} onChange={setCat} className="w-full justify-between" />
        </div>

        <div className="mt-10 min-h-[420px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={cat}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
            >
              {list.length ? <Panel items={list} /> : <Empty cat={cat} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Slide>
  );
};

export default Works;
