import React, { useEffect, useRef, useState } from "react";

/**
 * Usage: mount once near the root (see App.jsx).
 * Any element can opt into a cursor variant with:
 *   data-cursor="code" | "art" | "link"
 * Elements without the attribute fall back to the default ring.
 * Automatically disables itself on touch-only devices.
 */
const CustomCursor = () => {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [variant, setVariant] = useState(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const isTouch = window.matchMedia("(hover: none)").matches;
    if (isTouch) return;
    setEnabled(true);

    let ringX = 0;
    let ringY = 0;
    let mouseX = 0;
    let mouseY = 0;

    const handleMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
      }
      const el = e.target.closest("[data-cursor]");
      setVariant(el ? el.getAttribute("data-cursor") : null);
    };

    const raf = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${ringX}px, ${ringY}px)`;
      }
      requestAnimationFrame(raf);
    };

    window.addEventListener("mousemove", handleMove);
    const rafId = requestAnimationFrame(raf);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div ref={dotRef} className="cursor-dot" />
      <div ref={ringRef} className="cursor-ring" data-variant={variant || undefined}>
        {variant === "code" && (
          <span className="flex items-center justify-center w-full h-full text-[10px] text-[var(--accent-code)]">
            {"</>"}
          </span>
        )}
      </div>
    </>
  );
};

export default CustomCursor;