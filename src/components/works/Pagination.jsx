import React, { useEffect, useState } from "react";

const pad = (v) => String(v).padStart(2, "0");

export const usePaged = (items, size) => {
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(items.length / size));
  useEffect(() => {
    if (page > pages - 1) setPage(pages - 1);
  }, [pages, page]);
  const go = (p) => setPage(Math.min(Math.max(p, 0), pages - 1));
  return { page, pages, go, slice: items.slice(page * size, (page + 1) * size), offset: page * size };
};

// Counter + segmented progress line + prev/next. Hidden when everything fits on one page.
export const Pagination = ({ page, pages, go, className = "" }) => {
  if (pages < 2) return null;
  const btn =
    "grid h-10 w-10 place-items-center border border-[var(--line-strong)] text-white transition-colors hover:bg-white hover:text-[color:var(--c-base)] disabled:pointer-events-none disabled:opacity-30";
  return (
    <div className={`mt-10 flex items-center gap-5 border-t border-[var(--line)] pt-5 ${className}`}>
      <span className="font-mono text-[11px] tabular-nums tracking-wider text-[var(--ink-dim)]">
        <span className="text-white">{pad(page + 1)}</span> / {pad(pages)}
      </span>

      <div className="flex flex-1 gap-1.5">
        {Array.from({ length: pages }).map((_, i) => (
          <button
            key={i}
            onClick={() => go(i)}
            data-cursor="link"
            aria-label={`Page ${i + 1}`}
            aria-current={i === page}
            className="group relative h-6 max-w-[80px] flex-1"
          >
            <span
              className={`absolute inset-x-0 top-1/2 -translate-y-1/2 transition-all duration-300 ${
                i === page ? "h-[2px] bg-[var(--accent)]" : "h-px bg-white/20 group-hover:bg-white/50"
              }`}
            />
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <button onClick={() => go(page - 1)} disabled={page === 0} data-cursor="link" aria-label="Previous page" className={btn}>←</button>
        <button onClick={() => go(page + 1)} disabled={page === pages - 1} data-cursor="link" aria-label="Next page" className={btn}>→</button>
      </div>
    </div>
  );
};
