import React, { createContext, useContext, useEffect, useState } from "react";

export const CATEGORIES = ["tech", "game", "art", "music"];

const Ctx = createContext({ category: "tech", setCategory: () => {} });

export const CategoryProvider = ({ children }) => {
  const [category, setCategory] = useState("tech");
  return <Ctx.Provider value={{ category, setCategory }}>{children}</Ctx.Provider>;
};

export const useCategory = () => useContext(Ctx);

// Local tab state that follows the global one (hero cards/tabs -> Works, Tech),
// but can also be changed independently inside its own section.
export const useLinkedCategory = () => {
  const { category } = useCategory();
  const [local, setLocal] = useState(category);
  useEffect(() => setLocal(category), [category]);
  return [local, setLocal];
};
