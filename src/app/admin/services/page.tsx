"use client";

import { useState, type FormEvent } from "react";
import { Art, ground } from "@/components/Art";
import { Plus } from "@/components/Icons";
import { Dialog } from "@/components/admin/Dialog";
import { act, staffOf, useSalon } from "@/lib/store";
import { lkr } from "@/lib/time";
import type { Service } from "@/lib/types";

export default function ServicesAdmin() {
  const s = useSalon();
  const [edit, setEdit] = useState<Service | null>(null);
  const cats = [...new Set(s.services.map((v) => v.category))];
  const blank: Service = { id: "", name: "", nameSi: "", category: cats[0], minutes: 60, price: 2000, staff: [s.staff[0].id], online: true };
  return (
    <>
      <div className="top"><div><h1>Services</h1><p>Prices and switches update the website and the chat straight away.</p></div><button className="btn" onClick={() => setEdit(blank)}><Plus /> Add service</button></div>
      {cats.map((c) => (
        <section className="svc-block" key={c}><h2>{c}</h2>
          <ul>{s.services.filter((v) => v.category === c).map((v) => (
            <li key={v.id}>
              <span className="tile" style={ground(v.category)}><Art id={v.id} category={v.category} /></span>
              <div><b>{v.name}</b><small>{v.minutes} min, {v.staff.map((p) => staffOf(s, p).name).join(" or ")}</small></div>
              <b className="num">{lkr(v.price)}</b>
              <label className="switch"><input type="checkbox" role="switch" aria-label={`${v.name}: online booking`} checked={v.online} onChange={() => act(`${v.name} is ${v.online ? "hidden from" : "open for"} online booking`, (st) => ({ ...st, services: st.services.map((x) => (x.id === v.id ? { ...x, online: !x.online } : x)) }))} /><i /><span>{v.online ? "Online" : "Off"}</span></label>
              <button className="btn small quiet" onClick={() => setEdit(v)}>Edit</button>
            </li>
          ))}</ul>
        </section>
      ))}
      {edit && <Editor v={edit} cats={cats} onClose={() => setEdit(null)} />}
    </>
  );
}

function Editor({ v, cats, onClose }: { v: Service; cats: string[]; onClose: () => void }) {
  const s = useSalon();
  const [d, setD] = useState(v);
  function submit(e: FormEvent) {
    e.preventDefault();
    const clean = { ...d, name: d.name.trim(), nameSi: d.nameSi.trim() || d.name.trim() };
    act(`${clean.name} saved`, (st) => (v.id
      ? { ...st, services: st.services.map((x) => (x.id === v.id ? clean : x)) }
      : { ...st, nextId: st.nextId + 1, services: [...st.services, { ...clean, id: `s${st.nextId}` }] }));
    onClose();
  }
  return (
    <Dialog title={v.id ? "Edit service" : "Add service"} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label className="field">Name<input id="sv-name" required value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} /></label>
        <label className="field">Name in Sinhala<input id="sv-si" lang="si" value={d.nameSi} onChange={(e) => setD({ ...d, nameSi: e.target.value })} /></label>
        <label className="field">Group<select id="sv-cat" value={d.category} onChange={(e) => setD({ ...d, category: e.target.value })}>{cats.map((c) => <option key={c}>{c}</option>)}</select></label>
        <div className="two">
          <label className="field">Price (LKR)<input id="sv-price" type="number" min={0} step={50} required value={d.price} onChange={(e) => setD({ ...d, price: Number(e.target.value) })} /></label>
          <label className="field">Length<select id="sv-min" value={d.minutes} onChange={(e) => setD({ ...d, minutes: Number(e.target.value) })}>{[30, 60, 90, 120, 150, 180, 240].map((m) => <option key={m} value={m}>{m} min</option>)}</select></label>
        </div>
        <fieldset className="checks"><legend>Who does it?</legend>{s.staff.map((p) => (
          <label key={p.id}><input type="checkbox" checked={d.staff.includes(p.id)} onChange={() => setD({ ...d, staff: d.staff.includes(p.id) ? d.staff.filter((x) => x !== p.id) : [...d.staff, p.id] })} /><span>{p.name}</span></label>
        ))}</fieldset>
        <div className="row"><button className="btn" disabled={!d.staff.length}>Save service</button></div>
      </form>
    </Dialog>
  );
}
