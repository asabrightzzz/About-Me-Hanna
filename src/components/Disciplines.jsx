import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SectionWrapper } from "../hoc";
import { styles } from "../styles";
import { textVariant, fadeIn } from "../utils/motion";
import { technologyStacks } from "../constants";

// Discipline metadata only — the actual tool list is pulled live from
// technologyStacks in constants/index.js, keyed by `category`.
// Add/remove tools there and this section updates automatically.
const DISCIPLINE_META = [
  {
    category: "tech",
    number: "01",
    title: "Full-Stack Development",
    summary:
      "Building end-to-end products — from database and API to the pixel a person actually touches.",
    cursor: "code",
  },
  {
    category: "creative",
    number: "02",
    title: "Illustration & Graphic Design",
    summary:
      "Drawing, compositing, and designing visuals — from fan art to UI/UX layouts that hold up in real products.",
    cursor: "art",
  },
  {
    category: "music",
    number: "03",
    title: "Sound Engineering",
    summary:
      "Producing, mixing, and mastering — shaping beats and instrumentals from a blank session to a finished track.",
    cursor: "art",
  },
  {
    category: "game",
    number: "04",
    title: "Game Development",
    summary:
      "Designing interactive systems where code, art, and sound have to work as one experience.",
    cursor: "code",
  },
];

const DisciplineCard = ({ meta, index, tools, isOpen, onToggle }) => (
  <motion.div
    variants={fadeIn("up", "spring", index * 0.15, 0.7)}
    className="border-t border-[var(--line)] last:border-b"
  >
    <button
      onClick={onToggle}
      data-cursor={meta.cursor}
      className="w-full flex items-center gap-6 py-6 sm:py-8 text-left group"
    >
      <span className="specimen-tag w-8 shrink-0">{meta.number}</span>

      <span className="flex-1 font-display italic text-[22px] sm:text-[32px] text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors duration-300">
        {meta.title}
      </span>

      <span className="font-mono text-[11px] text-[var(--ink-dim)] hidden sm:block">
        {tools.length} tools
      </span>

      <span
        className={`font-mono text-[var(--ink-dim)] text-xl transition-transform duration-300 ${
          isOpen ? "rotate-45 text-[var(--accent)]" : ""
        }`}
      >
        +
      </span>
    </button>

    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.35, ease: "easeInOut" }}
          className="overflow-hidden"
        >
          <div className="pb-8 pl-14 pr-4 sm:pr-20 flex flex-col sm:flex-row sm:items-start gap-6">
            <p className="text-secondary text-[15px] leading-relaxed max-w-md flex-1">
              {meta.summary}
            </p>

            <div className="flex flex-wrap gap-3 sm:justify-end sm:max-w-xs">
              {tools.map((tool) => (
                <div
                  key={tool.name}
                  title={tool.name}
                  className="w-10 h-10 rounded-full bg-[var(--surface)] border border-[var(--line-strong)] flex items-center justify-center"
                >
                  <img
                    src={tool.icon}
                    alt={tool.name}
                    className="w-5 h-5 object-contain"
                  />
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </motion.div>
);

const Disciplines = () => {
  const [openCategory, setOpenCategory] = useState(DISCIPLINE_META[0].category);

  return (
    <>
      <motion.div variants={textVariant()}>
        <p className={styles.sectionSubText}>What I bring to the table</p>
        <h2 className={styles.sectionHeadText}>Disciplines</h2>
      </motion.div>

      <p className="mt-4 text-secondary text-[15px] max-w-2xl">
        Four areas, one habit of mind: figure out how something works, then make it
        feel right. Tap a discipline to see the tools behind it.
      </p>

      <div className="mt-10">
        {DISCIPLINE_META.map((meta, index) => {
          const tools = technologyStacks.filter(
            (t) => t.category === meta.category
          );
          if (tools.length === 0) return null;

          return (
            <DisciplineCard
              key={meta.category}
              meta={meta}
              index={index}
              tools={tools}
              isOpen={openCategory === meta.category}
              onToggle={() =>
                setOpenCategory(
                  openCategory === meta.category ? null : meta.category
                )
              }
            />
          );
        })}
      </div>
    </>
  );
};

export default SectionWrapper(Disciplines, "disciplines");