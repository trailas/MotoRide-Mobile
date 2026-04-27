// src/theme/theme.ts

export type ThemeMode = "dark" | "light";

export type ThemeColors = {
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textMuted: string;
  border: string;
  accent: string;
  accentSoft: string;
  danger: string;
};

export const themes: Record<ThemeMode, ThemeColors> = {
  dark: {
    // === CURRENT APP COLORS (unchanged) ===
    background: "#000000",      // screens
    surface: "#0B0B0E",         // cards / modals
    surfaceAlt: "#14141A",      // inputs / circles
    text: "#FFFFFF",
    textMuted: "#A1A1AA",
    border: "#27272A",

    accent: "#22c55e",          // green
    accentSoft: "rgba(34,197,94,0.25)",

    danger: "#F87171",
  },

  light: {
    // === LIGHT MODE EQUIVALENTS ===
    background: "#FFFFFF",
    surface: "#F4F4F5",
    surfaceAlt: "#FFFFFF",
    text: "#000000",
    textMuted: "#52525B",
    border: "#E4E4E7",

    accent: "#16A34A",          // slightly darker green for contrast
    accentSoft: "rgba(22,163,74,0.20)",

    danger: "#DC2626",
  },
};
