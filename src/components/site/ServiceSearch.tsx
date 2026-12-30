"use client";

import { useLang } from "@/lib/lang";
import { Search } from "../Icons";
import { openChat } from "./ChatWidget";

export function ServiceSearch({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { t } = useLang();
  return (
    <div className="find"><Search />
      <input id="find-service" type="search" autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)}
        aria-label={t("Search services", "සේවාවන් සොයන්න")} placeholder={t("Try “wedding” or “dry hair”", "“wedding” හෝ “කොණ්ඩය” සොයන්න")} />
    </div>
  );
}

export function Nothing({ query }: { query: string }) {
  const { t } = useLang();
  return (
    <div className="nothing" role="status"><p className="big">{t(`Nothing on our list matches “${query}”.`, `“${query}” සඳහා කිසිවක් හමු නොවීය.`)}</p>
      <button className="btn" onClick={openChat}>{t("Ask us", "අපෙන් අහන්න")}</button></div>
  );
}
