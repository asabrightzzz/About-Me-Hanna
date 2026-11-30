import React, { useEffect, useRef } from "react";
import { BrowserRouter } from "react-router-dom";
import {
  About, Documentations, Certificates, Hero, Navbar, Tech, Expertise, Works, Footer,
  CustomCursor, IntroLoader, ModeProvider, CategoryProvider, SmoothScroll, BackToTop
} from "./components";
import "./Portofolio.css";
import "./index.css";

// Hero stays pinned while the slides rise over it. Once it's fully covered we hide it,
// so it never peeks through the rounded corners of later slides.
const PinnedHero = () => {
  const ref = useRef(null);
  useEffect(() => {
    const f = () => {
      if (ref.current) ref.current.style.visibility = window.scrollY > window.innerHeight * 1.05 ? "hidden" : "visible";
    };
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <div ref={ref} className="sticky top-0 z-0 w-full" style={{ height: "100dvh" }}>
      <Hero />
    </div>
  );
};

const App = () => (
  <ModeProvider>
    <CategoryProvider>
      <BrowserRouter>
        <CustomCursor />
        <IntroLoader />
        <SmoothScroll />
        <div className="grain-overlay" />
        <Navbar />
        <BackToTop />
        <main className="relative z-0 bg-[var(--bg)]">
          <PinnedHero />
          <About />
          <Expertise />
          <Works />
          <Tech />
          <Documentations />
          <Certificates />
          <Footer />
        </main>
      </BrowserRouter>
    </CategoryProvider>
  </ModeProvider>
);

export default App;
