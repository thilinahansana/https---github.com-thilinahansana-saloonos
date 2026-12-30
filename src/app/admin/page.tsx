"use client";

import Link from "next/link";
import { useState } from "react";
import { Plus } from "@/components/Icons";
import { ApptDialog } from "@/components/admin/ApptDialog";
import { DayBoard } from "@/components/admin/DayBoard";
import { NewBooking, type Prefill } from "@/components/admin/NewBooking";
import { Status } from "@/components/admin/Status";
import { act, clientOf, invite, live, serviceOf, setStatus, staffOf, toInvite, useSalon } from "@/lib/store";
import { addDays, clock, dayName, lkr, nowMinutes, shortDate, timeOf, today, toDate } from "@/lib/time";

export default function TodayPage() {
  const s = useSalon();
  const [open, setOpen] = useState<number | null>(null);
  const [adding, setAdding] = useState<Prefill | null>(null);
  const day = today();
  const now = nowMinutes();
  const list = s.appts.filter((a) => a.date === day).sort((a, b) => a.start - b.start);
  const good = list.filter(live);
  const paid = good.filter((a) => a.status === "paid");
  const sum = (l: typeof list) => l.reduce((n, a) => n + a.price, 0);
  const todo = list.filter((a) => ["booked", "confirmed", "arrived"].includes(a.status));
  const done = list.filter((a) => !todo.includes(a));
  const unread = s.threads.filter((t) => t.unread);
  const fresh = s.appts.filter((a) => a.own && a.source !== "Front desk" && a.status === "booked").sort((a, b) => b.id - a.id).slice(0, 4);
  const tomorrow = s.appts.filter((a) => a.date === addDays(day, 1) && a.status === "booked").length;
  const away = toInvite(s, 3);
  const weeks = (a: (typeof list)[number]) => Math.round((toDate(day).getTime() - toDate(a.date).getTime()) / 604800000);
  const hello = now < 720 ? "Good morning" : now < 1020 ? "Good afternoon" : "Good evening";

  const row = (a: (typeof list)[number]) => (
    <li key={a.id} className={a.own ? "own" : ""}>
      <time>{clock(a.start)}</time>
      <button className="who-link" onClick={() => setOpen(a.id)}><b>{clientOf(s, a.client).name}</b><small>{serviceOf(s, a.service).name} with {staffOf(s, a.staff).name}</small></button>
      <Status of={a.status} />
      {a.status === "arrived" ? <button className="btn small" onClick={() => setOpen(a.id)}>Payment</button>
        : a.status === "booked" || a.status === "confirmed" ? <button className="btn small quiet" onClick={() => act(`${clientOf(s, a.client).name} is in the chair`, setStatus(a.id, "arrived"))}>Arrived</button>
        : <span className="amount">{a.status === "paid" ? lkr(a.price) : ""}</span>}
    </li>
  );

  return (
    <>
      <div className="top"><div><h1>{hello}, {s.staff[0].name}</h1><p>{dayName(day)} {shortDate(day)}</p></div><button className="btn" onClick={() => setAdding({})}><Plus /> New booking</button></div>
      <dl className="figures">
        <div><dt>Bookings today</dt><dd>{good.length}</dd></div>
        <div><dt>Still to come</dt><dd>{todo.length}</dd></div>
        <div><dt>Taken so far</dt><dd>{lkr(sum(paid))}</dd></div>
        <div><dt>Expected today</dt><dd>{lkr(sum(good))}</dd></div>
      </dl>
      <DayBoard onOpen={setOpen} onFill={(staff, start) => setAdding({ staff, start })} />
      <div className="today-cols">
        <section>
          <h2>Coming up</h2>
          {todo.length ? <ul className="agenda">{todo.map(row)}</ul> : <p className="muted">Nobody else is booked for today.</p>}
          {done.length > 0 && <details><summary>Finished ({done.length})</summary><ul className="agenda">{done.map(row)}</ul></details>}
        </section>
        <section className="attention">
          <h2>Needs you</h2>
          {fresh.length > 0 && <><h3>New online bookings</h3><ul>{fresh.map((a) => <li key={a.id}><button onClick={() => setOpen(a.id)}><b>{clientOf(s, a.client).name}</b><small>{serviceOf(s, a.service).name}, {a.date === day ? "today" : `${dayName(a.date)} ${shortDate(a.date)}`} {clock(a.start)}</small></button></li>)}</ul></>}
          {unread.length > 0 && <><h3>Unread messages</h3><ul>{unread.map((t) => <li key={t.id}><Link href={`/admin/messages?id=${t.id}`}><b>{t.name}</b><small>{t.messages.findLast((m) => m.from === "client")?.text}</small><small>{timeOf(t.messages.at(-1)?.at ?? 0)}</small></Link></li>)}</ul></>}
          {tomorrow > 0 && <><h3>Tomorrow</h3><ul><li><Link href="/admin/reminders"><b>{tomorrow} not confirmed yet</b><small>Send their reminders</small></Link></li></ul></>}
          {away.length > 0 && <><h3>Invite them back</h3><ul>{away.map(({ client: c, last }) => (
            <li key={c.id} className="away"><Link href={`/admin/clients?id=${c.id}`}><b>{c.name}</b><small>{serviceOf(s, last.service).name}, {weeks(last)} weeks ago</small></Link>
              <button className="btn small quiet" aria-label={`Invite ${c.name} back`} onClick={() => act(`Invitation sent to ${c.name}`, invite(c.id, `Hi ${c.name.split(" ")[0]}, it's been ${weeks(last)} weeks since your ${serviceOf(s, last.service).name.toLowerCase()} at ${s.settings.name}. Shall we find you a time? Reply here, or book on our website.`))}>Invite</button></li>
          ))}</ul></>}
          {!fresh.length && !unread.length && !tomorrow && !away.length && <p>All caught up.</p>}
        </section>
      </div>
      {open !== null && <ApptDialog id={open} onClose={() => setOpen(null)} />}
      {adding && <NewBooking prefill={adding} onClose={() => setAdding(null)} />}
    </>
  );
}
