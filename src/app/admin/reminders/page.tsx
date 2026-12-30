"use client";

import { act, clientOf, reminderText, sendReminder, serviceOf, setStatus, update, useSalon, type ReminderKind } from "@/lib/store";
import { addDays, clock, nowMinutes, today } from "@/lib/time";
import type { Settings } from "@/lib/types";
import { Status } from "@/components/admin/Status";

export default function RemindersPage() {
  const s = useSalon();
  const x = s.settings;
  const set = (p: Partial<Settings>) => update((st) => ({ ...st, settings: { ...st.settings, ...p } }));
  const open = s.appts.filter((a) => a.status === "booked" || a.status === "confirmed").sort((a, b) => a.start - b.start);
  const groups: { kind: ReminderKind; title: string; on: boolean; text: "dayBeforeText" | "twoHoursText"; list: typeof open }[] = [
    { kind: "dayBefore", title: "The day before", on: x.dayBefore, text: "dayBeforeText", list: open.filter((a) => a.date === addDays(today(), 1)) },
    { kind: "twoHours", title: "Two hours before", on: x.twoHours, text: "twoHoursText", list: open.filter((a) => a.date === today() && a.start > nowMinutes()) },
  ];
  return (
    <>
      <div className="top"><div><h1>Reminders</h1><p>Sent on WhatsApp. In this demo they appear in Messages instead of on a real phone.</p></div></div>
      <div className="rem-cols">
        {groups.map((g) => {
          const wait = g.list.filter((a) => !s.sent.includes(`${a.id}:${g.kind}`));
          return (
            <section key={g.kind}>
              <label className="switch"><input type="checkbox" role="switch" checked={g.on} onChange={() => set({ [g.kind]: !g.on })} /><i /><h2>{g.title}</h2></label>
              <label className="field">Message<textarea id={`text-${g.kind}`} rows={3} value={x[g.text]} onChange={(e) => set({ [g.text]: e.target.value })} /></label>
              <p className="muted">You can use {"{name}, {service}, {time}, {stylist} and {salon}"}.</p>
              {g.list[0] && <div className="bubble out preview"><small className="who">What {clientOf(s, g.list[0].client).name.split(" ")[0]} will see</small>{reminderText(s, g.list[0], g.kind)}</div>}
              <div className="top"><h3>{g.kind === "dayBefore" ? "Tomorrow" : "Later today"}, {g.list.length} {g.list.length === 1 ? "client" : "clients"}</h3>
                {wait.length > 0 && <button className="btn small" disabled={!g.on} onClick={() => act(`${wait.length} ${wait.length === 1 ? "reminder" : "reminders"} sent`, (st) => wait.reduce((acc, a) => sendReminder(a, g.kind)(acc), st))}>Send {wait.length} now</button>}</div>
              <ul className="rem-list">{g.list.map((a) => {
                const sent = s.sent.includes(`${a.id}:${g.kind}`);
                return (
                  <li key={a.id}><time>{clock(a.start)}</time><div><b>{clientOf(s, a.client).name}</b><small>{serviceOf(s, a.service).name}{sent ? ". Reminder sent" : ""}</small></div>
                    <Status of={a.status} />{a.status === "booked" && <button className="link" onClick={() => act(`${clientOf(s, a.client).name} confirmed`, setStatus(a.id, "confirmed"))}>Confirm</button>}</li>
                );
              })}</ul>
              {!g.list.length && <p className="muted">Nobody to remind.</p>}
            </section>
          );
        })}
      </div>
    </>
  );
}
