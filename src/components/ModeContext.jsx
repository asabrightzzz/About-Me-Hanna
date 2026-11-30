import React, { createContext, useContext, useEffect, useState } from "react";

const ModeContext = createContext({
  mode: "code",
  toggleMode: () => {},
});

const STORAGE_KEY = "studio-mode";

export const ModeProvider = ({ children }) => {
  const [mode, setMode] = useState(() => {
    if (typeof window === "undefined") return "code";
    return localStorage.getItem(STORAGE_KEY) || "code";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-mode", mode);
    localStorage.setItem(STORAGE_KEY, mode);
  }, [mode]);

  const toggleMode = () => setMode((m) => (m === "code" ? "art" : "code"));

  return (
    <ModeContext.Provider value={{ mode, toggleMode }}>
      {children}
    </ModeContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useMode = () => useContext(ModeContext);