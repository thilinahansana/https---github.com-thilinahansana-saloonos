"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { Back, Plus } from "@/components/Icons";
import { ApptDialog } from "@/components/admin/ApptDialog";
import { Dialog } from "@/components/admin/Dialog";
import { NewBooking } from "@/components/admin/NewBooking";
import { Status } from "@/components/admin/Status";
import { act, digits, getState, serviceOf, staffOf, update, useSalon, validPhone } from "@/lib/store";
import { clock, lkr, niceDate, shortDate, today } from "@/lib/time";
import type { Client } from "@/lib/types";

export default function ClientsPage() {
  return <Suspense><FromLink /></Suspense>;
}

function FromLink() {
  const id = useSearchParams().get("id");
  return <Clients key={id} start={id} />;
}

function Clients({ start }: { start: string | null }) {
  const s = useSalon();
  const [id, setId] = useState(start);
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const paid = s.appts.filter((a) => a.status === "paid");
  const rows = s.clients
    .filter((c) => `${c.name} ${c.note}`.toLowerCase().includes(q.trim().toLowerCase()) || (digits(q).length > 2 && digits(c.phone).includes(digits(q))))
    .map((c) => {
      const visits = paid.filter((a) => a.client === c.id);
      return { c, visits: visits.length, spent: visits.reduce((n, a) => n + a.price, 0), last: visits.at(-1)?.date };
    })
    .sort((a, b) => a.c.name.localeCompare(b.c.name));
  const chosen = s.clients.find((c) => c.id === id);

  return (
    <div className={chosen ? "split has-open" : "split"}>
      <div className="list-side">
        <div className="top"><h1>Clients</h1><button className="btn" onClick={() => setAdding(true)}><Plus /> Add client</button></div>
        <input id="client-search" className="search" type="search" placeholder="Search name, phone or note" aria-label="Search clients" value={q} onChange={(e) => setQ(e.target.value)} />
        <ul className="people">
          {rows.map(({ c, visits, spent, last }) => (
            <li key={c.id}><button aria-pressed={c.id === id} onClick={() => setId(c.id)}>
              <span className="avatar">{c.name[0]}</span>
              <span><b>{c.name}</b><small>{c.phone}</small></span>
              <span className="num"><b>{visits ? lkr(spent) : "New"}</b><small>{visits ? `${visits} ${visits === 1 ? "visit" : "visits"}, last ${shortDate(last!)}` : "No visits yet"}</small></span>
            </button></li>
          ))}
          {!rows.length && <li className="muted">No client matches “{q}”.</li>}
        </ul>
      </div>
      {chosen ? <Card key={chosen.id} c={chosen} back={() => setId(null)} /> : <div className="card-side none"><p>Choose a client to see their visits and notes.</p></div>}
      {adding && <AddClient onClose={() => setAdding(false)} onAdded={setId} />}
    </div>
  );
}

function Card({ c, back }: { c: Client; back: () => void }) {
  const s = useSalon();
  const [note, setNote] = useState(c.note);
  const [open, setOpen] = useState<number | null>(null);
  const [booking, setBooking] = useState(false);
  const all = s.appts.filter((a) => a.client === c.id).sort((a, b) => (b.date + String(b.start).padStart(4, "0")).localeCompare(a.date + String(a.start).padStart(4, "0")));
  const next = all.filter((a) => a.date >= today() && ["booked", "confirmed", "arrived"].includes(a.status)).reverse();
  const past = all.filter((a) => !next.includes(a));
  const row = (a: (typeof all)[number]) => (
    <li key={a.id}><button onClick={() => setOpen(a.id)}><span><b>{serviceOf(s, a.service).name}</b><small>{niceDate(a.date)}, {clock(a.start)} with {staffOf(s, a.staff).name}</small></span><Status of={a.status} /></button></li>
  );
  return (
    <section className="card-side">
      <button className="square back" aria-label="All clients" onClick={back}><Back /></button>
      <div className="top"><div><h2>{c.name}</h2><p>{c.phone}. Client since {shortDate(c.since)} {c.since.slice(0, 4)}.</p></div><button className="btn small" onClick={() => setBooking(true)}>Book again</button></div>
      <form onSubmit={(e) => { e.preventDefault(); act("Note saved", (st) => ({ ...st, clients: st.clients.map((x) => (x.id === c.id ? { ...x, note } : x)) })); }}>
        <label className="field">Notes for the team<textarea id="client-note" rows={2} value={note} placeholder="Colour formula, allergies, favourite stylist" onChange={(e) => setNote(e.target.value)} /></label>
        {note !== c.note && <button className="btn small">Save note</button>}
      </form>
      {next.length > 0 && <><h3>Coming up</h3><ul className="visits">{next.map(row)}</ul></>}
      <h3>Past visits</h3>
      {past.length ? <ul className="visits">{past.slice(0, 12).map(row)}</ul> : <p className="muted">None yet.</p>}
      {open !== null && <ApptDialog id={open} onClose={() => setOpen(null)} />}
      {booking && <NewBooking prefill={{ client: c.id }} onClose={() => setBooking(false)} />}
    </section>
  );
}

function AddClient({ onClose, onAdded }: { onClose: () => void; onAdded: (id: string) => void }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  function submit(e: FormEvent) {
    e.preventDefault();
    const st = getState();
    if (!validPhone(phone)) return setError("Enter a 10-digit mobile number.");
    const same = st.clients.find((c) => digits(c.phone) === digits(phone));
    if (same) return setError(`That number belongs to ${same.name}.`);
    const id = `n${st.nextId}`;
    update((x) => ({ ...x, nextId: x.nextId + 1, clients: [{ id, name: name.trim(), phone: phone.trim(), note: "", since: today() }, ...x.clients] }));
    onAdded(id); onClose();
  }
  return (
    <Dialog title="Add client" onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label className="field">Name<input id="ac-name" required value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label className="field">Mobile number<input id="ac-phone" required type="tel" value={phone} onChange={(e) => { setPhone(e.target.value); setError(""); }} /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="row"><button className="btn">Add client</button></div>
      </form>
    </Dialog>
  );
}
