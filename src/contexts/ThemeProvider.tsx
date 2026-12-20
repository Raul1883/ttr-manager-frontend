import React, { useCallback, useEffect, useState } from "react";
import { ThemeContext } from "./ThemeContext";
import type { ThemeMode } from "../types/Theme";

const STORAGE_KEY = "theme-mode";

const readSavedMode = (): ThemeMode => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "dark" ? "dark" : "light";
  } catch {
    // В приватном режиме localStorage может быть недоступен.
    return "light";
  }
};

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [mode, setMode] = useState<ThemeMode>(readSavedMode);

  useEffect(() => {
    // markdown.css уже ориентируется на класс .dark у корневого элемента.
    document.documentElement.classList.toggle("dark", mode === "dark");
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Сохранение темы — удобство, а не обязательное условие работы сайта.
    }
  }, [mode]);

  const toggleMode = useCallback(() => {
    setMode((current) => (current === "light" ? "dark" : "light"));
  }, []);

  return (
    <ThemeContext.Provider value={{ mode, toggleMode }}>
      {children}
    </ThemeContext.Provider>
  );
};
