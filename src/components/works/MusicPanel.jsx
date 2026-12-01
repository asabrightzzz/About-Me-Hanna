import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FaPlay, FaPause, FaStepBackward, FaStepForward } from "react-icons/fa";
import { Modal, TagChips, hostLabel } from "../ui";
import { Pagination, usePaged } from "./Pagination";

const fmt = (s) => {
  if (s == null || !isFinite(s)) return "--:--";
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

const Bars = () => (
  <span className="flex h-3 items-end gap-[2px]">
    {[0.9, 0.6, 1].map((d, i) => (
      <motion.span key={i} className="w-[3px] bg-white" animate={{ height: ["30%", "100%", "30%"] }} transition={{ duration: d, repeat: Infinity }} />
    ))}
  </span>
);

// Album-card grid + a mini player (Spotify / Apple Music style).
const MusicPanel = ({ items }) => {
  const audio = useRef(null);
  const curRef = useRef(-1);
  const endedRef = useRef(() => {});
  const [cur, setCur] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [durs, setDurs] = useState({});
  const [err, setErr] = useState("");
  const [open, setOpen] = useState(null);
  const pg = usePaged(items, 8);
  curRef.current = cur;

  useEffect(() => {
    const a = new Audio();
    a.preload = "metadata";
    audio.current = a;
    const onTime = () => setTime(a.currentTime);
    const onEnd = () => endedRef.current();
    const onMeta = () => setDurs((d) => ({ ...d, [curRef.current]: a.duration }));
    const onErr = () => {
      setPlaying(false);
      setErr("Music file not found.");
    };
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("ended", onEnd);
    a.addEventListener("loadedmetadata", onMeta);
    a.addEventListener("error", onErr);
    return () => {
      a.pause();
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("ended", onEnd);
      a.removeEventListener("loadedmetadata", onMeta);
      a.removeEventListener("error", onErr);
    };
  }, []);

  // read every track's length up front so cards can show the timestamp
  useEffect(() => {
    items.forEach((t, i) => {
      if (!t.audioSrc) return;
      const a = new Audio();
      a.preload = "metadata";
      a.onloadedmetadata = () => setDurs((d) => ({ ...d, [i]: a.duration }));
      a.src = t.audioSrc;
    });
  }, [items]);

  const play = (i) => {
    const a = audio.current;
    const t = items[i];
    if (!t?.audioSrc) return setErr("Music file not found.");
    setErr("");
    if (cur === i) {
      if (a.paused) a.play().then(() => setPlaying(true)).catch(() => setErr("Music file not found."));
      else {
        a.pause();
        setPlaying(false);
      }
      return;
    }
    a.src = t.audioSrc;
    setCur(i);
    setTime(0);
    a.play().then(() => setPlaying(true)).catch(() => setErr("Music file not found."));
  };
  endedRef.current = () => (items.length > 1 ? play((cur + 1) % items.length) : setPlaying(false));
  const step = (d) => play((Math.max(cur, 0) + d + items.length) % items.length);

  const dur = (i) => (durs[i] ? fmt(durs[i]) : items[i].duration || "--:--");
  const track = cur >= 0 ? items[cur] : null;
  const p = open !== null ? items[open] : null;

  return (
    <>
      <div className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
        {pg.slice.map((it, j) => {
          const i = pg.offset + j;
          const isCur = cur === i;
          return (
            <motion.div
              key={it.name + i}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: (i % 4) * 0.07 }}
              className="group"
            >
              <div
                onClick={() => setOpen(i)}
                data-cursor="art"
                className="relative aspect-square cursor-pointer overflow-hidden bg-[var(--c-card)] shadow-[0_18px_40px_-18px_rgba(0,0,0,.9)]"
              >
                <img src={it.images[0]} alt={it.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <button
                  aria-label={isCur && playing ? "Pause" : "Play"}
                  data-cursor="link"
                  onClick={(e) => {
                    e.stopPropagation();
                    play(i);
                  }}
                  className={`absolute bottom-3 right-3 grid h-12 w-12 place-items-center rounded-full bg-[var(--accent)] text-white shadow-lg transition-all duration-300 hover:scale-110 ${
                    isCur ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100"
                  }`}
                >
                  {isCur && playing ? <FaPause /> : <FaPlay className="ml-0.5" />}
                </button>
                {isCur && playing && (
                  <span className="absolute left-3 top-3 bg-black/60 px-2 py-1">
                    <Bars />
                  </span>
                )}
              </div>
              <div className="mt-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-[15px] font-semibold text-white">{it.name}</h3>
                  <p className="mt-0.5 truncate font-mono text-[10px] uppercase tracking-wider text-[var(--ink-dim)]">
                    {it.tags?.map((t) => t.name).join(" · ")}
                  </p>
                </div>
                <span className="font-mono text-[11px] tabular-nums text-white/70">{dur(i)}</span>
              </div>
            </motion.div>
          );
        })}
      </div>
      <Pagination {...pg} />

      {err && <p className="mt-6 font-mono text-[11px] text-[#ff6b4a]">// {err}</p>}

      <div className="sticky bottom-4 z-20 mt-10">
        <AnimatePresence>
          {track && (
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              className="mx-auto flex max-w-3xl items-center gap-4 border border-[var(--line-strong)] bar-surface p-3 backdrop-blur-xl"
            >
              <img src={track.images[0]} alt="" className="h-12 w-12 shrink-0 object-cover" />
              <div className="hidden w-36 min-w-0 sm:block">
                <p className="truncate text-[13px] font-semibold text-white">{track.name}</p>
                <p className="truncate font-mono text-[9px] uppercase text-[var(--ink-dim)]">{track.tags?.[0]?.name}</p>
              </div>
              <div className="flex items-center gap-4 text-white">
                <button onClick={() => step(-1)} aria-label="Previous" data-cursor="link"><FaStepBackward /></button>
                <button onClick={() => play(cur)} aria-label="Play / pause" data-cursor="link" className="grid h-9 w-9 place-items-center rounded-full bg-white text-[color:var(--c-base)]">
                  {playing ? <FaPause size={12} /> : <FaPlay size={12} className="ml-0.5" />}
                </button>
                <button onClick={() => step(1)} aria-label="Next" data-cursor="link"><FaStepForward /></button>
              </div>
              <span className="font-mono text-[10px] tabular-nums text-white/60">{fmt(time)}</span>
              <input
                type="range"
                className="scrub min-w-0 flex-1"
                min={0}
                max={durs[cur] || 1}
                step={0.1}
                value={Math.min(time, durs[cur] || 1)}
                onChange={(e) => {
                  audio.current.currentTime = Number(e.target.value);
                  setTime(Number(e.target.value));
                }}
                aria-label="Seek"
              />
              <span className="font-mono text-[10px] tabular-nums text-white/60">{dur(cur)}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Modal open={!!p} onClose={() => setOpen(null)} className="max-w-4xl">
        {p && (
          <div className="grid md:grid-cols-[320px_1fr]">
            <img src={p.images[0]} alt={p.name} className="aspect-square w-full object-cover" />
            <div className="flex flex-col p-6 sm:p-8">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ink-dim)]">Track · {dur(open)}</span>
              <h3 className="mt-2 text-[28px] font-extrabold leading-tight text-white">{p.name}</h3>
              <p className="mt-4 text-[14px] leading-relaxed text-white/75">{p.story}</p>
              <TagChips tags={p.tags} className="mt-5" />
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => play(open)}
                  data-cursor="link"
                  className="flex items-center gap-3 bg-[var(--accent)] px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-white"
                >
                  {cur === open && playing ? <><FaPause /> Pause</> : <><FaPlay /> Play</>}
                </button>
                {p.link && (
                  <a
                    href={p.link}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="link"
                    className="border border-white/30 px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-white transition-colors hover:border-white"
                  >
                    Listen on {hostLabel(p.link)} ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};

export default MusicPanel;
