"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { digits, serviceOf, useSalon } from "@/lib/store";
import { clock, niceDate, today } from "@/lib/time";
import { Dialog } from "./Dialog";

/** Opens with Ctrl+K from anywhere in the salon desk. */
export function FindClient({ onClose }: { onClose: () => void }) {
  const s = useSalon();
  const router = useRouter();
  const [q, setQ] = useState("");
  const text = q.trim().toLowerCase();
  const found = !text ? [] : s.clients.filter((c) => c.name.toLowerCase().split(" ").some((w) => w.startsWith(text)) || c.name.toLowerCase().includes(text) || (digits(q).length > 2 && digits(c.phone).includes(digits(q)))).slice(0, 7);
  const next = (id: string) => s.appts.filter((a) => a.client === id && a.date >= today() && ["booked", "confirmed", "arrived"].includes(a.status)).sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start)[0];
  function open(id: string) { router.push(`/admin/clients?id=${id}`); onClose(); }
  return (
    <Dialog title="Find a client" onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); if (found[0]) open(found[0].id); }}>
        <input id="find-client" className="search" type="search" autoFocus autoComplete="off" placeholder="Name or phone number" aria-label="Name or phone number" value={q} onChange={(e) => setQ(e.target.value)} />
      </form>
      <ul className="found">
        {found.map((c) => {
          const a = next(c.id);
          return <li key={c.id}><button onClick={() => open(c.id)}><span className="avatar">{c.name[0]}</span><span><b>{c.name}</b><small>{c.phone}</small></span><small>{a ? `${serviceOf(s, a.service).name}, ${niceDate(a.date)} ${clock(a.start)}` : "Nothing booked"}</small></button></li>;
        })}
      </ul>
      {text && !found.length && <p className="muted">No client matches “{q}”.</p>}
    </Dialog>
  );
}
