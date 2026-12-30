"use client";

import Link from "next/link";
import { useState } from "react";
import { act, clientOf, editAppt, serviceOf, setStatus, staffOf, useSalon, slots } from "@/lib/store";
import { clock, lkr, niceDate } from "@/lib/time";
import type { Payment } from "@/lib/types";
import { SlotPicker } from "../SlotPicker";
import { Dialog } from "./Dialog";
import { Status } from "./Status";

export function ApptDialog({ id, onClose }: { id: number; onClose: () => void }) {
  const s = useSalon();
  const a = s.appts.find((x) => x.id === id);
  const [mode, setMode] = useState<"" | "pay" | "move">("");
  const [date, setDate] = useState(a?.date ?? "");
  if (!a) return null;
  const c = clientOf(s, a.client);
  const first = c.name.split(" ")[0];
  const open = a.status === "booked" || a.status === "confirmed";
  const pay = (payment: Payment) => { act(`${lkr(a.price)} received by ${payment.toLowerCase()}`, editAppt(a.id, { status: "paid", payment })); onClose(); };

  return (
    <Dialog title={c.name} onClose={onClose}>
      <div className="appt-info">
        <Status of={a.status} />
        <p className="big">{serviceOf(s, a.service).name}, {lkr(a.price)}</p>
        <p>{niceDate(a.date)}, {clock(a.start)} to {clock(a.start + a.minutes)} with {staffOf(s, a.staff).name}</p>
        <p className="muted">{c.phone}. Booked by {a.source === "Front desk" ? "the front desk" : a.source}. Number {a.id}.{a.payment ? ` Paid by ${a.payment.toLowerCase()}.` : ""}</p>
        {(a.note || c.note) && <p className="client-note">{[a.note, c.note].filter(Boolean).join(" ")}</p>}
      </div>
      {mode === "pay" && <div className="row"><p>How did {first} pay?</p>{(["Cash", "Card", "Bank transfer"] as const).map((p) => <button className="btn small" key={p} onClick={() => pay(p)}>{p}</button>)}</div>}
      {mode === "move" && (
        <SlotPicker find={(d) => slots(s, d, a.service, "any", a.id)} date={date} start={date === a.date ? a.start : null} onDate={setDate}
          onSlot={(x) => { act(`${first} moved to ${niceDate(x.date)}, ${clock(x.start)} with ${staffOf(s, x.staff).name}`, editAppt(a.id, { date: x.date, start: x.start, staff: x.staff })); onClose(); }} />
      )}
      {mode === "" && (
        <div className="row">
          {a.status === "booked" && <button className="btn small" onClick={() => act(`${first} confirmed`, setStatus(a.id, "confirmed"))}>Confirm</button>}
          {open && <button className="btn small" onClick={() => act(`${first} is in the chair`, setStatus(a.id, "arrived"))}>Arrived</button>}
          {a.status === "arrived" && <button className="btn small" onClick={() => setMode("pay")}>Take payment</button>}
          {open && <button className="btn small quiet" onClick={() => setMode("move")}>Move</button>}
          {open && <button className="btn small quiet" onClick={() => { act(`${first} marked as a no-show`, setStatus(a.id, "noshow")); onClose(); }}>No-show</button>}
          {open && <button className="btn small quiet" onClick={() => { act(`${first}'s booking cancelled`, setStatus(a.id, "cancelled")); onClose(); }}>Cancel booking</button>}
          <Link className="link" href={`/admin/clients?id=${c.id}`}>See {first}&rsquo;s history</Link>
        </div>
      )}
    </Dialog>
  );
}
