"use client";

import { addDays, clock, dayName, niceDate, today } from "@/lib/time";
import type { Lang } from "@/lib/types";

interface Props<T> {
  /** The free times on a day. */
  find: (date: string) => T[];
  date: string;
  start: number | null;
  onDate: (date: string) => void;
  onSlot: (slot: T) => void;
  lang?: Lang;
}

/** Two weeks of days, then the free half hours grouped by part of the day. */
export function SlotPicker<T extends { start: number }>({ find, date, start, onDate, onSlot, lang = "en" }: Props<T>) {
  const t = (en: string, si: string) => (lang === "si" ? si : en);
  const days = Array.from({ length: 14 }, (_, i) => addDays(today(), i));
  const free = find(date);
  const parts: [string, T[]][] = [
    [t("Morning", "උදේ"), free.filter((x) => x.start < 720)],
    [t("Afternoon", "දවල්"), free.filter((x) => x.start >= 720 && x.start < 1020)],
    [t("Evening", "සවස"), free.filter((x) => x.start >= 1020)],
  ];
  return (
    <div className="slot-picker">
      <div className="date-strip" role="group" aria-label={t("Day", "දවස")}>
        {days.map((d) => {
          const n = find(d).length;
          return (
            <button type="button" key={d} disabled={!n} aria-pressed={d === date} onClick={() => onDate(d)} aria-label={`${niceDate(d, lang)}, ${n} ${t("free times", "නිදහස් වේලාවන්")}`}>
              <small>{d === today() ? t("Today", "අද") : lang === "si" ? dayName(d, "si").slice(0, 4) : dayName(d).slice(0, 3)}</small>
              <b>{Number(d.slice(8))}</b>
              <small>{n ? `${n} ${t("free", "ඇත")}` : t("Full", "පිරී")}</small>
            </button>
          );
        })}
      </div>
      <h3>{niceDate(date, lang)}</h3>
      {free.length === 0 && <p className="muted">{t("Nothing free on this day. Try another one.", "මේ දවසේ වේලාවන් නැත. වෙනත් දවසක් තෝරන්න.")}</p>}
      {parts.filter(([, l]) => l.length).map(([label, list]) => (
        <div className="part" key={label}>
          <span>{label}</span>
          <div className="times">
            {list.map((x) => <button type="button" key={x.start} aria-pressed={x.start === start} onClick={() => onSlot(x)}>{clock(x.start)}</button>)}
          </div>
        </div>
      ))}
    </div>
  );
}
