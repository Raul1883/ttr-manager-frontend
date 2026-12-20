import { createContext, useContext } from "react";
import type { ThemeMode } from "../types/Theme";

interface ThemeContextValue {
  mode: ThemeMode;
  toggleMode: () => void;
}

export const ThemeContext = createContext<ThemeContextValue>(
  {} as ThemeContextValue,
);

export const useTheme = () => useContext(ThemeContext);
