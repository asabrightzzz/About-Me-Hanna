import React, { useEffect, useRef, useState } from "react";
import { motion, useAnimationControls } from "framer-motion";

/**
 * CODE-mode gate, dressed as a small black IDE window.
 * The visitor types one line of JavaScript following the ghost text.
 * Enter (or the Run button) executes it -> scroll unlocks.
 *
 * Want a different line? Change TOKENS (it defines both the text and its
 * syntax colors) and the `end` values in STEPS (cumulative character index
 * where each step finishes).
 */
const TOKENS = [
  ["start", "#dcdcaa"], // function
  ["(", "#d4d4d4"],
  ["{", "#ffd700"],
  [" ", "#d4d4d4"],
  ["name", "#9cdcfe"], // property
  [":", "#d4d4d4"],
  [" ", "#d4d4d4"],
  ['"hm code"', "#ce9178"], // string
  [" ", "#d4d4d4"],
  ["}", "#ffd700"],
  [")", "#d4d4d4"],
  [";", "#d4d4d4"],
];
const TARGET = TOKENS.map(([t]) => t).join(""); // start({ name: "hm code" });
const CHAR_COLORS = TOKENS.flatMap(([t, c]) => t.split("").map(() => c));

const STEPS = [
  { end: 6, text: "call the function: start(" },
  { end: 14, text: "open an object with a name key: { name: " },
  { end: 23, text: 'set the value to "hm code", quotes included' },
  { end: 27, text: "close the object and the call, then press Enter" },
];

const LOGS = [
  '> start({ name: "hm code" })',
  "studio.env mounted",
  "scroll unlocked. keep scrolling",
];

const COMMENTS = ["// hm.portfolio: unlock the page", "// type the last line exactly, then press Enter", ""];

// Forgiving comparison: ignores extra spaces, ; and ' vs " vs `
const normalize = (s) =>
  s
    .trim()
    .replace(/\s+/g, " ")
    .replace(/['`]/g, '"')
    .replace(/;$/, "")
    .replace(/\s*([{}():,])\s*/g, "$1");

const SHAKE = { x: [0, -8, 8, -5, 5, 0], transition: { duration: 0.4 } };

const Caret = () => (
  <span className="inline-block w-[2px] h-[16px] align-middle bg-[#d4d4d4] animate-pulse" />
);

const CodeGate = ({ unlocked, onComplete, onSkip, nudge }) => {
  const [value, setValue] = useState("");
  const [status, setStatus] = useState("idle"); // idle | error | running | done
  const [logs, setLogs] = useState([]);
  const inputRef = useRef(null);
  const timers = useRef([]);
  const controls = useAnimationControls();

  const finished = status === "done" || unlocked;
  const shown = finished && !value ? TARGET : value;
  const errors = finished ? 0 : [...value].filter((c, i) => c !== TARGET[i]).length;

  useEffect(() => {
    if (!unlocked && window.matchMedia("(hover: hover)").matches) {
      inputRef.current?.focus();
    }
  }, [unlocked]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    if (nudge) controls.start(SHAKE);
  }, [nudge, controls]);

  const idx = STEPS.findIndex((s) => value.length < s.end);
  const stepIndex = idx === -1 ? STEPS.length - 1 : idx;

  const run = () => {
    if (finished || status === "running") return;
    if (normalize(value) !== normalize(TARGET)) {
      setStatus("error");
      controls.start(SHAKE);
      return;
    }
    setStatus("running");
    setLogs([]);
    LOGS.forEach((line, i) => {
      timers.current.push(
        setTimeout(() => {
          setLogs((l) => [...l, line]);
          if (i === LOGS.length - 1) {
            setStatus("done");
            onComplete?.();
          }
        }, 380 * (i + 1))
      );
    });
  };

  const visibleLogs = logs.length ? logs : unlocked ? LOGS.slice(1) : [];

  return (
    <motion.div
      animate={controls}
      data-cursor="code"
      onClick={() => inputRef.current?.focus()}
      className="w-full max-w-[720px] overflow-hidden rounded-lg border border-[#25262c] bg-[#0b0b0e] text-[13px] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.95)]"
    >
      {/* tab bar */}
      <div className="flex items-stretch h-9 bg-[#08080a] border-b border-[#1c1d23]">
        <div className="flex items-center gap-1.5 px-3" aria-hidden="true">
          <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
        </div>

        <div className="flex items-center gap-2 px-4 bg-[#0b0b0e] border-x border-[#1c1d23] border-t-2 border-t-[var(--accent)] text-[12px] text-[#d4d4d4]">
          <span className="grid place-items-center w-3.5 h-3.5 rounded-[2px] bg-[#f7df1e] text-[8px] font-bold text-black">
            JS
          </span>
          unlock.js
          {!finished && <span className="w-1.5 h-1.5 rounded-full bg-[#d4d4d4]/60" title="unsaved" />}
        </div>
        <div className="hidden sm:flex items-center px-4 text-[12px] text-[#5a5e6b]">hanna.jsx</div>

        <div className="ml-auto flex items-center gap-3 pr-3">
          {onSkip && !finished && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSkip();
              }}
              data-cursor="link"
              className="text-[11px] text-[#5a5e6b] hover:text-[#d4d4d4] transition-colors"
            >
              skip
            </button>
          )}
          {!finished && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                run();
              }}
              data-cursor="link"
              className="flex items-center gap-1.5 h-6 px-2.5 rounded text-[11px] text-[#d4d4d4] bg-[#1a1b21] hover:bg-[#23242c] transition-colors"
            >
              <span className="text-[#28c840]">▶</span> Run
            </button>
          )}
        </div>
      </div>

      {/* editor */}
      <div className="py-2 leading-[22px] text-[13px] sm:text-[14px]">
        {COMMENTS.map((c, i) => (
          <div key={i} className="flex">
            <span className="w-11 shrink-0 pr-4 text-right text-[#4b4f5a] select-none">{i + 1}</span>
            <span className="text-[#6a9955] whitespace-pre">{c}</span>
          </div>
        ))}

        {/* the active line, where the typing happens */}
        <div className="flex bg-white/[0.045]">
          <span className="w-11 shrink-0 pr-4 text-right text-[#c6c6c6] select-none">4</span>
          <div className="relative flex-1 pr-4 whitespace-pre-wrap break-all">
            {TARGET.split("").map((ch, i) => {
              const typed = i < shown.length;
              const ok = typed && shown[i] === ch;
              return (
                <React.Fragment key={i}>
                  {!finished && i === shown.length && <Caret />}
                  <span
                    style={
                      typed
                        ? ok
                          ? { color: CHAR_COLORS[i] }
                          : {
                              color: "#f14c4c",
                              textDecoration: "underline wavy #f14c4c",
                              textUnderlineOffset: 3,
                            }
                        : { color: "#4a4d59" }
                    }
                  >
                    {typed && !ok ? shown[i] : ch}
                  </span>
                </React.Fragment>
              );
            })}
            {!finished && shown.length >= TARGET.length && (
              <>
                {shown.length > TARGET.length && (
                  <span
                    style={{
                      color: "#f14c4c",
                      textDecoration: "underline wavy #f14c4c",
                      textUnderlineOffset: 3,
                    }}
                  >
                    {shown.slice(TARGET.length)}
                  </span>
                )}
                <Caret />
              </>
            )}

            {/* invisible input that actually captures the typing */}
            <input
              ref={inputRef}
              value={shown}
              disabled={finished}
              maxLength={50}
              onChange={(e) => {
                setValue(e.target.value);
                if (status === "error") setStatus("idle");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  run();
                }
              }}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              aria-label="Type the code shown to unlock scrolling"
              className="absolute inset-0 w-full h-full opacity-0"
              style={{ fontSize: 16, cursor: "none" }}
            />
          </div>
        </div>
      </div>

      {/* terminal */}
      <div className="border-t border-[#1c1d23] bg-[#08080a]">
        <div className="flex items-center gap-5 h-7 px-4 text-[10px] tracking-wider text-[#6b6f7c] border-b border-[#14151a]">
          <span className="h-full flex items-center text-[#d4d4d4] border-b border-[var(--accent)]">TERMINAL</span>
          <span className="flex items-center gap-1.5">
            PROBLEMS
            {errors > 0 && (
              <span className="px-1.5 rounded-full bg-[#f14c4c] text-[9px] text-white">{errors}</span>
            )}
          </span>
        </div>

        <div className="px-4 py-2.5 text-[12px] leading-5 min-h-[84px]">
          <p>
            <span className="text-[var(--accent)]">~/hm</span> <span className="text-[#6b6f7c]">$</span>{" "}
            <span className="text-[#d4d4d4]">node unlock.js</span>
          </p>

          {status === "error" ? (
            <>
              <p className="text-[#f14c4c]">SyntaxError: unexpected token</p>
              <p className="text-[#8b8f9c]">fix the underlined characters, then press Enter again.</p>
            </>
          ) : visibleLogs.length > 0 ? (
            visibleLogs.map((l, i) => (
              <p key={i} className={i === 0 && logs.length ? "text-[#8b8f9c]" : "text-[var(--accent)]"}>
                {l}
              </p>
            ))
          ) : (
            <p className="text-[#6a9955]">
              # step {stepIndex + 1}/{STEPS.length}: {STEPS[stepIndex].text}
            </p>
          )}
        </div>
      </div>

      {/* status bar */}
      <div className="flex items-center justify-between h-6 px-3 text-[11px] font-medium bg-[var(--accent)] text-[#0a0b0e] transition-colors duration-700">
        <div className="flex items-center gap-4">
          <span>⎇ main</span>
          <span>{errors > 0 ? `✕ ${errors}` : "✓ 0"} problems</span>
        </div>
        <div className="flex items-center gap-4">
          <span>Ln 4, Col {shown.length + 1}</span>
          <span className="hidden sm:inline">UTF-8</span>
          <span>JavaScript</span>
        </div>
      </div>
    </motion.div>
  );
};

export { CodeGate };
export default CodeGate;