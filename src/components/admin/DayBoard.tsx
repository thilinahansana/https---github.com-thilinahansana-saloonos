"use client";

import { useEffect, useRef } from "react";
import { clientOf, isFree, live, serviceOf, useSalon } from "@/lib/store";
import { clock, nowMinutes, today } from "@/lib/time";
import { Portrait } from "../Portrait";

/** Today at a glance: one line per person, with the gaps you can still fill. */
export function DayBoard({ onOpen, onFill }: { onOpen: (id: number) => void; onFill: (staff: string, start: number) => void }) {
  const s = useSalon();
  const { open, close } = s.settings;
  const day = today();
  const now = nowMinutes();
  const list = s.appts.filter((a) => a.date === day && live(a));
  const at = (min: number) => `${((min - open) / (close - open)) * 100}%`;
  const hours = Array.from({ length: Math.floor((close - open) / 60) + 1 }, (_, i) => open + i * 60);
  const gaps = (staff: string) => {
    const shortest = Math.min(...s.services.filter((v) => v.staff.includes(staff)).map((v) => v.minutes));
    const out: { start: number; end: number }[] = [];
    for (let t = Math.ceil(Math.max(open, now + 15) / 30) * 30; t + 30 <= close; t += 30) {
      if (!isFree({ ...s, appts: list }, day, t, 30, staff)) continue;
      const last = out.at(-1);
      if (last?.end === t) last.end += 30; else out.push({ start: t, end: t + 30 });
    }
    return out.filter((g) => g.end - g.start >= shortest);
  };
  // On a phone the board is wider than the screen, so start it at the current hour.
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = box.current;
    if (el) el.scrollLeft = Math.max(0, ((now - 45 - open) / (close - open)) * (el.scrollWidth - 150));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <section ref={box} className="board" aria-label="Today by person">
      <div className="board-in">
        <div className="board-hours">{hours.map((h) => <span key={h} style={{ left: at(h) }}>{clock(h).replace(":00", "")}</span>)}</div>
        {s.staff.map((p, i) => (
          <div className="lane" key={p.id}>
            <span className="lane-name"><Portrait look={p.look} />{p.name}</span>
            <div className="lane-track">
              {gaps(p.id).map((g) => (
                <button key={g.start} className="gap" style={{ left: at(g.start), width: `calc(${at(open + g.end - g.start)} - 3px)` }} onClick={() => onFill(p.id, g.start)} aria-label={`Book ${p.name}, free ${clock(g.start)} to ${clock(g.end)}`} title={`Free ${clock(g.start)} to ${clock(g.end)}`}><span>Free</span></button>
              ))}
              {list.filter((a) => a.staff === p.id).map((a) => (
                <button key={a.id} className={`block c${i % 4} ${a.status}${a.minutes <= 30 ? " slim" : ""}`} style={{ left: at(a.start), width: `calc(${at(open + a.minutes)} - 3px)` }} onClick={() => onOpen(a.id)} title={`${clock(a.start)} ${clientOf(s, a.client).name}, ${serviceOf(s, a.service).name}`}>
                  <b>{clientOf(s, a.client).name.split(" ")[0]}</b><small>{serviceOf(s, a.service).name}</small>
                </button>
              ))}
              {now > open && now < close && <i className="now" style={{ left: at(now) }} />}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
