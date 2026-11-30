import React, { useState } from "react";
import { motion } from "framer-motion";
import { Modal, TagChips, hostLabel } from "../ui";

// Pieces keep their own aspect ratio (no cropping): pure CSS masonry columns.
const ArtPanel = ({ items }) => {
  const [open, setOpen] = useState(null);
  const p = open !== null ? items[open] : null;

  return (
    <>
      <div className="columns-2 gap-4 md:columns-3 lg:columns-4 [&>*]:mb-4">
        {items.map((it, i) => (
          <motion.button
            key={it.name + i}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.6, delay: (i % 4) * 0.07 }}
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
        ))}
      </div>

      <Modal open={!!p} onClose={() => setOpen(null)} className="max-w-6xl">
        {p && (
          <div className="grid lg:grid-cols-[1fr_320px]">
            <div className="flex items-center justify-center bg-black/40 p-4">
              <img src={p.images[0]} alt={p.name} className="max-h-[82vh] w-auto max-w-full object-contain" />
            </div>
            <div className="flex flex-col p-6 sm:p-8">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ink-dim)]">Artwork</span>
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
