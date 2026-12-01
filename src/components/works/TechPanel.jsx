import React, { useState } from "react";
import { motion } from "framer-motion";
import { FaGithub } from "react-icons/fa";
import { Modal, Gallery, TagChips } from "../ui";
import { Pagination, usePaged } from "./Pagination";

const PAGE_SIZE = 3;

const TechPanel = ({ items }) => {
  const [open, setOpen] = useState(null);
  const pg = usePaged(items, PAGE_SIZE);
  const p = open !== null ? items[open] : null;

  return (
    <>
      <div className="grid grid-cols-1 gap-8 px-4 py-4 sm:grid-cols-2 lg:grid-cols-3">
        {pg.slice.map((it, j) => {
          const i = pg.offset + j;
          return (
            <motion.button
              key={it.name + i}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: j * 0.08 }}
              onClick={() => setOpen(i)}
              data-cursor="link"
              className="ticks group flex flex-col bg-[var(--c-card)] p-4 text-left"
            >
              <div className="mb-4 aspect-[4/3] overflow-hidden bg-[var(--c-panel-2)]">
                <img src={it.images[0]} alt={it.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-[20px] font-semibold text-white">{it.name}</h3>
                <span className="font-mono text-[10px] uppercase text-[var(--ink-dim)]">{it.tags?.[0]?.name}</span>
              </div>
              <p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-white/65">{it.description}</p>
              <TagChips tags={it.tags?.slice(0, 4)} className="mt-3" />
              <div className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3 font-mono text-[10px] uppercase tracking-wider text-[var(--ink-dim)] transition-colors group-hover:text-white">
                <span>The project's story</span>
                <span className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1">↗</span>
              </div>
            </motion.button>
          );
        })}
      </div>

      <Pagination {...pg} />

      <Modal open={!!p} onClose={() => setOpen(null)} className="max-w-6xl">
        {p && (
          <div className="grid md:grid-cols-[1.4fr_1fr]">
            <Gallery images={p.images} alt={p.name} />
            <div className="flex flex-col p-6 sm:p-8">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ink-dim)]">Project story</span>
              <h3 className="mt-2 text-[28px] font-extrabold leading-tight text-white">{p.name}</h3>
              <p className="mt-4 text-[14px] leading-relaxed text-white/75">{p.story}</p>
              <TagChips tags={p.tags} className="mt-5" />
              {p.link && (
                <a
                  href={p.link}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="link"
                  className="mt-8 inline-flex w-fit items-center gap-3 bg-white px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-[color:var(--c-base)] transition-transform hover:-translate-y-0.5"
                >
                  <FaGithub /> View repository ↗
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};

export default TechPanel;
