"use client";

import { useState, type FormEvent } from "react";
import { act, resetDemo, showToast, useSalon } from "@/lib/store";
import { themes } from "@/lib/themes";
import { clock, dayNames } from "@/lib/time";
import type { ThemeId } from "@/lib/types";

export default function SettingsPage() {
  const s = useSalon();
  const [d, setD] = useState(s.settings);
  const [sure, setSure] = useState(false);
  const text = (id: "name" | "phone" | "whatsapp" | "email" | "address" | "city", label: string, type = "text") => (
    <label className="field">{label}<input id={`set-${id}`} type={type} required maxLength={60} value={d[id]} onChange={(e) => setD({ ...d, [id]: e.target.value })} /></label>
  );
  const times = Array.from({ length: 33 }, (_, i) => 360 + i * 30);
  function submit(e: FormEvent) {
    e.preventDefault();
    act("Salon details saved", (st) => ({ ...st, settings: { ...d, dayBefore: st.settings.dayBefore, twoHours: st.settings.twoHours, dayBeforeText: st.settings.dayBeforeText, twoHoursText: st.settings.twoHoursText } }));
  }
  return (
    <>
      <div className="top"><div><h1>Settings</h1><p>These details appear on the salon website, in the chat and in reminders.</p></div></div>
      <form className="settings" onSubmit={submit}>
        <section><h2>Salon details</h2><div className="two">
          {text("name", "Salon name")}{text("phone", "Phone", "tel")}{text("whatsapp", "WhatsApp number", "tel")}{text("email", "Email", "email")}{text("address", "Street address")}{text("city", "Town")}
        </div></section>
        <section><h2>Colour</h2><div className="swatches">{(Object.keys(themes) as ThemeId[]).map((id) => (
          <label key={id}><input type="radio" name="theme" checked={d.theme === id} onChange={() => setD({ ...d, theme: id })} /><span style={{ background: `linear-gradient(90deg, ${themes[id].dark} 50%, ${themes[id].accent} 50%)` }} />{themes[id].name}</label>
        ))}</div></section>
        <section><h2>Opening hours</h2><div className="two">
          <label className="field">Opens<select id="set-open" value={d.open} onChange={(e) => setD({ ...d, open: Number(e.target.value) })}>{times.filter((t) => t < d.close).map((t) => <option key={t} value={t}>{clock(t)}</option>)}</select></label>
          <label className="field">Closes<select id="set-close" value={d.close} onChange={(e) => setD({ ...d, close: Number(e.target.value) })}>{times.filter((t) => t > d.open).map((t) => <option key={t} value={t}>{clock(t)}</option>)}</select></label>
        </div>
          <fieldset className="checks"><legend>Closed on</legend>{dayNames.map((n, i) => (
            <label key={n}><input type="checkbox" checked={d.closedDays.includes(i)} onChange={() => setD({ ...d, closedDays: d.closedDays.includes(i) ? d.closedDays.filter((x) => x !== i) : [...d.closedDays, i].sort() })} /><span>{n}</span></label>
          ))}</fieldset></section>
        <section><h2>Chat assistant</h2><label className="switch"><input type="checkbox" role="switch" checked={d.autoReply} onChange={() => setD({ ...d, autoReply: !d.autoReply })} /><i /><span>Answer common questions automatically</span></label></section>
        <button className="btn">Save settings</button>
      </form>
      <section className="reset"><h2>Start the demo again</h2><p>Puts back the sample salon and removes every booking, message and change made in this browser.</p>
        {sure ? <div className="row"><button className="btn" onClick={() => { resetDemo(); setSure(false); location.reload(); }}>Yes, reset everything</button><button className="btn quiet" onClick={() => setSure(false)}>Keep my changes</button></div>
          : <button className="btn quiet" onClick={() => { setSure(true); showToast(null); }}>Reset demo</button>}
      </section>
    </>
  );
}
