"use client";

import { useState, type DragEvent, type MouseEvent } from "react";
import { Back, Next, Plus } from "@/components/Icons";
import { ApptDialog } from "@/components/admin/ApptDialog";
import { NewBooking, type Prefill } from "@/components/admin/NewBooking";
import { act, clientOf, editAppt, isFree, live, serviceOf, showToast, staffOf, useSalon } from "@/lib/store";
import { addDays, clock, dayName, niceDate, nowMinutes, shortDate, today, weekday } from "@/lib/time";

const HOUR = 76;

export default function CalendarPage() {
  const s = useSalon();
  const { open: from, close: to } = s.settings;
  const [date, setDate] = useState(today());
  const [picked, setPicked] = useState<number | null>(null);
  const [adding, setAdding] = useState<Prefill | null>(null);
  const [drag, setDrag] = useState<{ id: number; grab: number } | null>(null);
  const list = s.appts.filter((a) => a.date === date && live(a));
  const hours = Array.from({ length: Math.ceil((to - from) / 60) + 1 }, (_, i) => from + i * 60).filter((h) => h <= to);
  const px = (min: number) => ((min - from) / 60) * HOUR;
  const now = nowMinutes();
  const past = date < today();

  const at = (e: MouseEvent, grab = 0) => from + Math.round(((e.clientY - e.currentTarget.getBoundingClientRect().top - grab) / HOUR) * 2) * 30;

  function drop(e: DragEvent, staff: string) {
    e.preventDefault();
    const a = s.appts.find((x) => x.id === drag?.id);
    if (!a || !drag) return;
    const start = at(e, drag.grab);
    setDrag(null);
    if (start === a.start && staff === a.staff) return;
    const first = clientOf(s, a.client).name.split(" ")[0];
    if (!serviceOf(s, a.service).staff.includes(staff)) return showToast(`${staffOf(s, staff).name} doesn't do ${serviceOf(s, a.service).name.toLowerCase()}`);
    if (!isFree(s, date, start, a.minutes, staff, a.id)) return showToast("That time isn't free");
    act(`${first} moved to ${clock(start)} with ${staffOf(s, staff).name}`, editAppt(a.id, { start, staff }));
  }

  return (
    <>
      <div className="top">
        <h1>{niceDate(date)}</h1>
        <div className="row">
          <button className="square" aria-label="Previous day" onClick={() => setDate(addDays(date, -1))}><Back /></button>
          <button className="square wide" onClick={() => setDate(today())}>Today</button>
          <button className="square" aria-label="Next day" onClick={() => setDate(addDays(date, 1))}><Next /></button>
          <button className="btn" onClick={() => setAdding({ date })}><Plus /> New booking</button>
        </div>
      </div>
      <div className="week" role="group" aria-label="Week">
        {Array.from({ length: 7 }, (_, i) => addDays(date, i - 3)).map((d) => (
          <button key={d} aria-pressed={d === date} onClick={() => setDate(d)}><small>{dayName(d).slice(0, 3)}</small><b>{shortDate(d)}</b><small>{s.appts.filter((a) => a.date === d && live(a)).length} booked</small></button>
        ))}
      </div>
      {s.settings.closedDays.includes(weekday(date)) && <p className="error">The salon is closed on {dayName(date)}s. You can change this in Settings.</p>}
      <p className="muted tip">Click an empty space to book it. Drag a booking to move it.</p>
      <div className="cal-scroll">
        <div className="cal">
          <div className="cal-head"><i />{s.staff.map((p) => <div key={p.id}><b>{p.name}</b><small>{p.role}</small></div>)}</div>
          <div className="cal-body" style={{ height: px(to) }}>
            <div className="cal-hours">{hours.map((h) => <span key={h} style={{ top: px(h) }}>{clock(h).replace(":00", "")}</span>)}</div>
            {s.staff.map((p, col) => (
              <div key={p.id} className="cal-col" style={{ backgroundSize: `100% ${HOUR}px` }}
                onClick={(e) => { if (e.target === e.currentTarget && !past) setAdding({ date, staff: p.id, start: from + Math.floor(((e.clientY - e.currentTarget.getBoundingClientRect().top) / HOUR) * 2) * 30 }); }}
                onDragOver={(e) => e.preventDefault()} onDrop={(e) => drop(e, p.id)}>
                {list.filter((a) => a.staff === p.id).map((a) => {
                  const movable = a.status === "booked" || a.status === "confirmed";
                  return (
                    <button key={a.id} draggable={movable} className={`cal-item c${col % 4} ${a.status}${a.own ? " own" : ""}${a.minutes < 45 ? " slim" : ""}`} style={{ top: px(a.start), height: (a.minutes / 60) * HOUR - 2 }}
                      onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(a.id)); setDrag({ id: a.id, grab: e.clientY - e.currentTarget.getBoundingClientRect().top }); }}
                      onClick={() => setPicked(a.id)}>
                      <b>{clientOf(s, a.client).name}</b><span>{serviceOf(s, a.service).name}</span>{a.minutes >= 60 && <span>{clock(a.start)}</span>}
                    </button>
                  );
                })}
              </div>
            ))}
            {date === today() && now > from && now < to && <div className="now-line" style={{ top: px(now) }}><span>{clock(now)}</span></div>}
          </div>
        </div>
      </div>
      {picked !== null && <ApptDialog id={picked} onClose={() => setPicked(null)} />}
      {adding && <NewBooking prefill={adding} onClose={() => setAdding(null)} />}
    </>
  );
}
