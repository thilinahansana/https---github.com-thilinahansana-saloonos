import type { CSSProperties } from "react";
import type { ThemeId } from "./types";

type Theme = { name: string; dark: string; dark2: string; accent: string; deep: string; lit: string; tint: string };

export const themes: Record<ThemeId, Theme> = {
  rose: { name: "Rose", dark: "#2a0f24", dark2: "#4a1d3e", accent: "#d81b72", deep: "#ad1058", lit: "#ff8fc4", tint: "#ffd7e6" },
  coral: { name: "Coral", dark: "#2b1512", dark2: "#512a22", accent: "#c2412d", deep: "#96301f", lit: "#ffab94", tint: "#ffdfd4" },
  emerald: { name: "Emerald", dark: "#0d2a24", dark2: "#1a483e", accent: "#0b7a5c", deep: "#075c45", lit: "#7fe0bf", tint: "#d3f0e4" },
  blue: { name: "Blue", dark: "#101a3a", dark2: "#22326a", accent: "#2f55d4", deep: "#2340a8", lit: "#9db5ff", tint: "#dde5ff" },
};

export const themeVars = (id: ThemeId) => {
  const { dark, dark2, accent, deep, lit, tint } = themes[id];
  return { "--dark": dark, "--dark2": dark2, "--accent": accent, "--deep": deep, "--lit": lit, "--tint": tint } as CSSProperties;
};
