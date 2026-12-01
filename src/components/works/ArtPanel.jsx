import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Modal, TagChips, hostLabel } from "../ui";
import { Pagination, usePaged } from "./Pagination";

const PAGE_SIZE = 15;

// Masonry keeps each piece's own aspect ratio (no cropping). 15 per page; the lightbox
// walks through ALL artworks (prev/next buttons + arrow keys), not just the current page.
const ArtPanel = ({ items }) => {
  const [open, setOpen] = useState(null);
  const pg = usePaged(items, PAGE_SIZE);
  const n = items.length;
  const p = open !== null ? items[open] : null;
  const go = (d) => setOpen((v) => (v + d + n) % n);

  useEffect(() => {
    if (open === null || n < 2) return;
    const k = (e) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, n]);

  const nav =
    "absolute top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center border border-white/30 bg-black/50 text-white backdrop-blur transition-colors hover:bg-white hover:text-[color:var(--c-base)]";

  return (
    <>
      <div className="columns-2 gap-4 md:columns-3 lg:columns-4 [&>*]:mb-4">
        {pg.slice.map((it, j) => {
          const i = pg.offset + j;
          return (
            <motion.button
              key={it.name + i}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: (j % 5) * 0.06 }}
              onClick={() => setOpen(i)}
              data-cursor="art"
              className="group relative block w-full break-inside-avoid overflow-hidden bg-[var(--c-card)] text-left"
            >
              <img src={it.images[0]} alt={it.name} loading="lazy" className="block h-auto w-full transition-transform duration-700 group-hover:scale-[1.04]" />
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 via-black/10 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <h3 className="text-[15px] font-semibold text-white">{it.name}</h3>
                <span className="mt-1 font-mono text-[10px] uppercase tracking-wider text-white/70">View details ↗</span>
              </div>
            </motion.button>
          );
        })}
      </div>

      <Pagination {...pg} />

      <Modal open={!!p} onClose={() => setOpen(null)} className="max-w-6xl">
        {p && (
          <div className="grid lg:grid-cols-[1fr_320px]">
            <div className="relative flex items-center justify-center bg-black/40 p-4">
              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={open}
                  src={p.images[0]}
                  alt={p.name}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="max-h-[82vh] w-auto max-w-full object-contain"
                />
              </AnimatePresence>
              {n > 1 && (
                <>
                  <button onClick={() => go(-1)} aria-label="Previous artwork" data-cursor="link" className={`${nav} left-3`}>←</button>
                  <button onClick={() => go(1)} aria-label="Next artwork" data-cursor="link" className={`${nav} right-3`}>→</button>
                </>
              )}
            </div>
            <div className="flex flex-col p-6 sm:p-8">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ink-dim)]">
                Artwork · {String(open + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
              </span>
              <h3 className="mt-2 text-[26px] font-extrabold leading-tight text-white">{p.name}</h3>
              <p className="mt-4 text-[14px] leading-relaxed text-white/75">{p.story}</p>
              <TagChips tags={p.tags} className="mt-5" />
              {p.link && (
                <a
                  href={p.link}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="link"
                  className="mt-8 inline-block w-fit border-b border-white pb-1 font-mono text-[12px] uppercase tracking-wider text-white transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  See it on {hostLabel(p.link, "the original post")} ↗
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};

export default ArtPanel;
