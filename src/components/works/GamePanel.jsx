import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Modal, Gallery, TagChips, hostLabel } from "../ui";
import { Pagination, usePaged } from "./Pagination";

// Storefront-style: auto-rotating featured capsule + info rail, then the full capsule grid.
const GamePanel = ({ items }) => {
  const [f, setF] = useState(0);
  const [hover, setHover] = useState(false);
  const [open, setOpen] = useState(null);
  const pg = usePaged(items, 6);
  const cur = items[f] || items[0];
  const p = open !== null ? items[open] : null;

  useEffect(() => {
    if (hover || items.length < 2) return;
    const t = setTimeout(() => setF((v) => (v + 1) % items.length), 5500);
    return () => clearTimeout(t);
  }, [f, hover, items.length]);

  return (
    <>
      <div
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        className="grid gap-4 border border-[var(--line)] bg-[var(--c-panel)] p-4 lg:grid-cols-[1fr_330px]"
      >
        <div>
          <button
            onClick={() => setOpen(f)}
            data-cursor="art"
            className="relative block aspect-[16/9] w-full overflow-hidden bg-black"
          >
            <AnimatePresence mode="popLayout">
              <motion.img
                key={f}
                src={cur.images[0]}
                alt={cur.name}
                initial={{ opacity: 0, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7 }}
                className="absolute inset-0 h-full w-full object-cover"
              />
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <span className="absolute bottom-4 left-4 bg-white px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[color:var(--c-base)]">Featured</span>
          </button>

          <div className="mt-3 grid auto-cols-fr grid-flow-col gap-2">
            {items.map((it, i) => (
              <button
                key={it.name + i}
                onClick={() => setF(i)}
                data-cursor="link"
                className={`relative aspect-[460/215] overflow-hidden border transition-opacity ${
                  i === f ? "border-white opacity-100" : "border-transparent opacity-50 hover:opacity-90"
                }`}
              >
                <img src={it.images[0]} alt="" className="h-full w-full object-cover" />
                {i === f && !hover && items.length > 1 && (
                  <motion.span
                    key={f}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 5.5, ease: "linear" }}
                    className="absolute bottom-0 left-0 h-[3px] w-full origin-left bg-[var(--accent)]"
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col bg-gradient-to-b from-[color:var(--c-mid)] to-[color:var(--c-side)] p-6">
          <AnimatePresence mode="wait">
            <motion.div key={f} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }} className="flex flex-1 flex-col">
              <h3 className="text-[26px] font-extrabold leading-tight text-white">{cur.name}</h3>
              <TagChips tags={cur.tags} className="mt-3" />
              <p className="mt-4 line-clamp-6 text-[13px] leading-relaxed text-white/75">{cur.description}</p>
              <div className="mt-auto flex flex-col gap-2 pt-6">
                <button
                  onClick={() => setOpen(f)}
                  data-cursor="link"
                  className="bg-white px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-[color:var(--c-base)] transition-transform hover:-translate-y-0.5"
                >
                  View details
                </button>
                {cur.link && (
                  <a
                    href={cur.link}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="link"
                    className="border border-white/30 px-4 py-3 text-center font-mono text-[11px] uppercase tracking-wider text-white transition-colors hover:border-white"
                  >
                    Open on {hostLabel(cur.link)} ↗
                  </a>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <p className="mb-4 mt-10 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--ink-dim)]">All games</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {pg.slice.map((it, j) => { const i = pg.offset + j; return (
          <motion.button
            key={it.name + i}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: (i % 3) * 0.08 }}
            whileHover={{ y: -6 }}
            onClick={() => setOpen(i)}
            data-cursor="art"
            className="group relative aspect-[460/215] overflow-hidden bg-[var(--c-panel)] text-left shadow-[0_10px_30px_-12px_rgba(0,0,0,.8)]"
          >
            <img src={it.images[0]} alt={it.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/85 to-transparent p-4">
              <h4 className="text-[16px] font-bold text-white">{it.name}</h4>
              <span className="font-mono text-[9px] uppercase tracking-wider text-white/60">{it.tags?.map((t) => t.name).join(" · ")}</span>
            </div>
          </motion.button>
        ); })}
      </div>
      <Pagination {...pg} />

      <Modal open={!!p} onClose={() => setOpen(null)} className="max-w-6xl">
        {p && (
          <div className="grid md:grid-cols-[1.4fr_1fr]">
            <Gallery images={p.images} alt={p.name} />
            <div className="flex flex-col p-6 sm:p-8">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ink-dim)]">Game</span>
              <h3 className="mt-2 text-[28px] font-extrabold leading-tight text-white">{p.name}</h3>
              <p className="mt-4 text-[14px] leading-relaxed text-white/75">{p.story}</p>
              <TagChips tags={p.tags} className="mt-5" />
              {p.link && (
                <a
                  href={p.link}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="link"
                  className="mt-8 inline-block w-fit bg-white px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-[color:var(--c-base)] transition-transform hover:-translate-y-0.5"
                >
                  Play / read more on {hostLabel(p.link)} ↗
                </a>
              )}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};

export default GamePanel;
