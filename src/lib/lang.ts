"use client";

import { useSyncExternalStore } from "react";
import type { Lang } from "./types";

const KEY = "salon-lang";
const listeners = new Set<() => void>();
let current: Lang | null = null;

function read(): Lang {
  if (!current) {
    try { current = localStorage.getItem(KEY) === "si" ? "si" : "en"; } catch { current = "en"; }
  }
  return current;
}

export function setLang(lang: Lang) {
  current = lang;
  try { localStorage.setItem(KEY, lang); } catch { /* lasts for this visit only */ }
  listeners.forEach((l) => l());
}

/** `t("English", "සිංහල")` returns the text for the chosen language. */
export function useLang() {
  const lang = useSyncExternalStore<Lang>((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, read, () => "en");
  return { lang, t: (en: string, si: string) => (lang === "si" ? si : en) };
}
