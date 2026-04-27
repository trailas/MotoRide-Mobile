// src/theme/ThemeContext.tsx

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import * as SecureStore from "expo-secure-store";
import { ThemeMode, themes, ThemeColors } from "./theme";

const THEME_KEY = "pref_theme_mode";

type ThemeContextValue = {
  mode: ThemeMode;
  colors: ThemeColors;
  toggleTheme: () => void;
  setTheme: (m: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>("dark");

  // Load saved theme once
  useEffect(() => {
    SecureStore.getItemAsync(THEME_KEY).then((stored) => {
      if (stored === "dark" || stored === "light") {
        setMode(stored);
      }
    });
  }, []);

  async function setTheme(m: ThemeMode) {
    setMode(m);
    await SecureStore.setItemAsync(THEME_KEY, m);
  }

  async function toggleTheme() {
    const next: ThemeMode = mode === "dark" ? "light" : "dark";
    setMode(next);
    await SecureStore.setItemAsync(THEME_KEY, next);
  }

  return (
    <ThemeContext.Provider
      value={{
        mode,
        colors: themes[mode],
        toggleTheme,
        setTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return ctx;
}
