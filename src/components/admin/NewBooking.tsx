"use client";

import { useState, type FormEvent } from "react";
import { book, clientOf, getState, serviceOf, showToast, slots, staffOf, useSalon, validPhone } from "@/lib/store";
import { addDays, clock, lkr, niceDate, today } from "@/lib/time";
import { Dialog } from "./Dialog";

export interface Prefill { date?: string; start?: number; staff?: string; client?: string }

export function NewBooking({ prefill = {}, onClose }: { prefill?: Prefill; onClose: () => void }) {
  const s = useSalon();
  const known = prefill.client ? clientOf(s, prefill.client) : undefined;
  const [name, setName] = useState(known?.name ?? "");
  const [phone, setPhone] = useState(known?.phone ?? "");
  const [who, setWho] = useState(prefill.staff ?? "any");
  const list = who === "any" ? s.services : s.services.filter((v) => v.staff.includes(who));
  // From a gap in the calendar, start with something that fits it.
  const [service, setService] = useState(() => (prefill.date || prefill.start !== undefined ? list.find((v) => slots(s, prefill.date ?? today(), v.id, who).some((x) => x.start === prefill.start)) : undefined)?.id ?? list[0].id);
  const [date, setDate] = useState(prefill.date && prefill.date >= today() ? prefill.date : today());
  const [start, setStart] = useState(prefill.start ?? -1);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const chosen = list.find((v) => v.id === service) ?? list[0];
  const free = slots(s, date, chosen.id, who);
  const slot = free.find((x) => x.start === start) ?? free[0];
  const matches = name.length > 1 && !s.clients.some((c) => c.name === name) ? s.clients.filter((c) => c.name.toLowerCase().includes(name.toLowerCase())).slice(0, 4) : [];

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!slot) return;
    if (!validPhone(phone)) return setError("Enter a 10-digit mobile number.");
    const a = book({ ...slot, service: chosen.id, name, phone, note, source: "Front desk" });
    if (!a) return setError("That time was just taken. Pick another.");
    showToast(`${clientOf(getState(), a.client).name} booked for ${niceDate(a.date)}, ${clock(a.start)}`);
    onClose();
  }

  return (
    <Dialog title="New booking" onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label className="field">Client<input id="nb-name" required autoComplete="off" placeholder="Type a name" value={name} onChange={(e) => setName(e.target.value)} /></label>
        {matches.length > 0 && <div className="matches">{matches.map((c) => <button type="button" key={c.id} onClick={() => { setName(c.name); setPhone(c.phone); }}>{c.name}<small>{c.phone}</small></button>)}</div>}
        <label className="field">Mobile number<input id="nb-phone" required type="tel" value={phone} onChange={(e) => { setPhone(e.target.value); setError(""); }} /></label>
        <div className="two">
          <label className="field">Service<select id="nb-service" value={chosen.id} onChange={(e) => setService(e.target.value)}>{list.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select></label>
          <label className="field">With<select id="nb-staff" value={who} onChange={(e) => setWho(e.target.value)}><option value="any">Anyone free</option>{s.staff.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
          <label className="field">Day<select id="nb-date" value={date} onChange={(e) => setDate(e.target.value)}>{Array.from({ length: 15 }, (_, i) => addDays(today(), i)).map((d) => <option key={d} value={d}>{niceDate(d)}</option>)}</select></label>
          <label className="field">Time<select id="nb-time" value={slot?.start ?? ""} onChange={(e) => setStart(Number(e.target.value))} disabled={!free.length}>
            {free.length ? free.map((x) => <option key={x.start} value={x.start}>{clock(x.start)}{who === "any" ? `, ${staffOf(s, x.staff).name}` : ""}</option>) : <option value="">Nothing free</option>}
          </select></label>
        </div>
        <label className="field">Note<input id="nb-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="row"><button className="btn" disabled={!slot}>Book for {lkr(serviceOf(s, chosen.id).price)}</button></div>
      </form>
    </Dialog>
  );
}
