"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useLang } from "@/lib/lang";
import { findServices, length } from "@/lib/catalog";
import { bookVisit, clientOf, firstVisit, patch, serviceName, serviceOf, staffOf, suggest, useReady, useSalon, validPhone, visits, type PickKind, type Visit } from "@/lib/store";
import { clock, lkr, niceDate, today } from "@/lib/time";
import type { Appt, Lang } from "@/lib/types";
import { Art, ground } from "../Art";
import { Check, Close, Plus } from "../Icons";
import { Portrait } from "../Portrait";
import { SlotPicker } from "../SlotPicker";
import { openChat } from "./ChatWidget";
import { Nothing, ServiceSearch } from "./ServiceSearch";

export function BookingFlow() {
  const ready = useReady();
  const params = useSearchParams();
  // Free times depend on the visitor's clock and saved data, so wait for both.
  return ready ? <Flow key={params.toString()} /> : <div className="wrap page tall" />;
}

const pickNames = { soonest: ["Soonest", "ඉක්මනින්ම"], evening: ["After work", "වැඩ ඇරිලා"], weekend: ["At the weekend", "සති අන්තයේ"], other: ["Also free", "තවත් වේලාවක්"] } as const;
export const pickName = (p: PickKind, lang: Lang) => pickNames[p][lang === "si" ? 1 : 0];

function Flow() {
  const s = useSalon();
  const { lang, t } = useLang();
  const q = useSearchParams();
  const online = s.services.filter((v) => v.online);
  const [chosen, setChosen] = useState<string[]>(() => (q.get("service") ?? "").split(",").filter((id) => online.some((v) => v.id === id)));
  const [who, setWho] = useState(s.staff.find((p) => p.id === q.get("staff"))?.id ?? "any");
  const [date, setDate] = useState(() => q.get("date") ?? firstVisit(s, chosen, who)?.date ?? today());
  const [start, setStart] = useState<number | null>(q.get("start") ? Number(q.get("start")) : null);
  const [step, setStep] = useState(!chosen.length ? 1 : start === null ? 2 : 3);
  const [query, setQuery] = useState("");
  const [name, setName] = useState(s.me?.name ?? "");
  const [phone, setPhone] = useState(s.me?.phone ?? "");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState<Appt[] | null>(null);

  const offered = findServices(who === "any" ? online : online.filter((v) => v.staff.includes(who)), query);
  const cats = [...new Set(offered.map((v) => v.category))];
  const visit = start === null ? undefined : visits(s, date, chosen, who).find((v) => v.start === start);
  const total = chosen.reduce((n, id) => n + serviceOf(s, id).price, 0);
  const minutes = chosen.reduce((n, id) => n + serviceOf(s, id).minutes, 0);
  const people = s.staff.filter((p) => chosen.some((id) => serviceOf(s, id).staff.includes(p.id)));
  const best = step === 2 ? suggest(s, chosen, who) : [];
  // Short extras that still fit straight after the chosen time.
  const extras = step === 3 && visit
    ? online.filter((v) => !chosen.includes(v.id) && v.minutes <= 60 && v.price <= 3000 && (v.category !== "Bridal and events" || chosen.some((id) => serviceOf(s, id).category === v.category)) && v.id !== "gents" && visits(s, date, [...chosen, v.id], who).some((x) => x.start === start))
      .sort((a, b) => a.minutes - b.minutes || a.price - b.price).slice(0, 2)
    : [];

  function go(n: number) { setStep(n); window.scrollTo({ top: 0 }); }
  function toTimes() {
    setStart(null);
    setDate(firstVisit(s, chosen, who)?.date ?? today());
    go(2);
  }
  function toggle(id: string) {
    const flip = (l: string[]) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]);
    setChosen(flip);
    if (step === 1) return;
    const next = flip(chosen);
    if (!next.length) { setStart(null); return go(1); }
    if (step === 2) setDate(firstVisit(s, next, who)?.date ?? today());
  }
  function pickPerson(id: string) {
    setWho(id); setStart(null);
    setDate(firstVisit(s, chosen, id)?.date ?? today());
  }
  function pickTime(v: Visit) { setDate(v.date); setStart(v.start); setError(""); go(3); }
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!validPhone(phone)) return setError(t("Please enter a 10-digit mobile number, like 077 555 0123.", "ඉලක්කම් 10ක දුරකථන අංකයක් ඇතුළත් කරන්න."));
    const made = visit ? bookVisit(visit, { name, phone, note }) : null;
    if (!made) {
      setStart(null); go(2);
      return setError(t("Someone just took that time. Please pick another.", "එම වේලාව දැන් වෙන් වී ඇත. වෙනත් වේලාවක් තෝරන්න."));
    }
    setDone(made);
    window.scrollTo({ top: 0 });
  }

  if (done) return <Done made={done.map((d) => s.appts.find((a) => a.id === d.id) ?? d)} />;

  const steps = [t("Services", "සේවාවන්"), t("Time", "වේලාව"), t("Your details", "ඔබේ විස්තර")];
  return (
    <div className="wrap page tall">
      <h1>{t("Book an appointment", "වේලාවක් වෙන් කරන්න")}</h1>
      <ol className="steps">
        {steps.map((label, i) => (
          <li key={label} aria-current={step === i + 1 ? "step" : undefined}>
            <button disabled={i + 1 >= step} onClick={() => go(i + 1)}>{label}</button>
          </li>
        ))}
      </ol>
      <div className="flow">
        <div>
          {step === 1 && (
            <>
              <ServiceSearch value={query} onChange={setQuery} />
              <p className="hint">{t("Choose one or more. We'll fit them into a single visit.", "එකක් හෝ කිහිපයක් තෝරන්න. එකම දිනයක කරගන්න පුළුවන්.")}</p>
              {cats.map((c) => (
                <section className="pick" key={c}><h2>{c}</h2>
                  <div className="pick-grid">
                    {offered.filter((v) => v.category === c).map((v) => (
                      <button key={v.id} aria-pressed={chosen.includes(v.id)} onClick={() => toggle(v.id)}>
                        <span className="tile" style={ground(c)}><Art id={v.id} category={c} /></span>
                        <span><b>{serviceName(s, v.id, lang)}</b><small>{length(v.minutes, lang)}</small><b className="price">{lkr(v.price)}</b></span>
                        <i className="tick"><Check /></i>
                      </button>
                    ))}
                  </div>
                </section>
              ))}
              {!offered.length && <Nothing query={query} />}
            </>
          )}
          {step === 2 && (
            <>
              {error && <p className="error" role="alert">{error}</p>}
              {best.length > 0 ? <><h2>{t("Good times for you", "ඔබට ගැළපෙන වේලාවන්")}</h2>
                <div className="best">
                  {best.map(({ pick, visit: v }) => <button key={v.date + v.start} onClick={() => pickTime(v)}><small>{pickName(pick, lang)}</small><b>{clock(v.start)}</b><small>{niceDate(v.date, lang)}</small></button>)}
                </div></> : (
                <div className="error"><p>{t("These don't fit into one visit in the next two weeks. Remove one, or message us and we'll arrange it.", "මේ සියල්ල එකම දිනයකට දාන්න බැහැ. එකක් ඉවත් කරන්න, නැත්නම් අපට පණිවිඩයක් එවන්න.")}</p><button className="link" onClick={openChat}>{t("Message us", "පණිවිඩයක් එවන්න")}</button></div>
              )}
              <h2>{t("Who would you like?", "කවුද ඕන?")}</h2>
              <div className="stylists">
                <button aria-pressed={who === "any"} onClick={() => pickPerson("any")}>{t("Anyone free", "ඕනෑම කෙනෙක්")}</button>
                {people.map((p) => (
                  <button key={p.id} aria-pressed={who === p.id} onClick={() => pickPerson(p.id)}><Portrait look={p.look} />{p.name}</button>
                ))}
              </div>
              <h2>{t("Or pick your own day and time", "නැත්නම් දවසක් තෝරන්න")}</h2>
              <SlotPicker find={(d) => visits(s, d, chosen, who)} date={date} start={start} lang={lang} onDate={(d) => { setDate(d); setStart(null); }} onSlot={pickTime} />
            </>
          )}
          {step === 3 && (visit ? (
            <form className="details" onSubmit={submit}>
              <p className="chosen-time"><b>{niceDate(date, lang)}, {clock(visit.start)}</b>{chosen.map((id) => serviceName(s, id, lang)).join(", ")}. {lkr(total)}</p>
              <h2>{s.me ? t(`Welcome back, ${s.me.name.split(" ")[0]}`, `${s.me.name.split(" ")[0]}, නැවත සාදරයෙන් පිළිගනිමු`) : t("Who is it for?", "ඔබේ විස්තර")}</h2>
              {s.me && <p className="muted">{t("We've filled in your details.", "ඔබේ විස්තර පුරවා ඇත.")} <button type="button" className="link" onClick={() => { patch({ me: undefined }); setName(""); setPhone(""); }}>{t("Not you?", "ඔබ නොවේද?")}</button></p>}
              <label className="field">{t("Name", "නම")}<input id="book-name" required autoComplete="name" maxLength={50} value={name} onChange={(e) => setName(e.target.value)} /></label>
              <label className="field">{t("Mobile number", "දුරකථන අංකය")}<input id="book-phone" required type="tel" inputMode="tel" autoComplete="tel" placeholder="077 555 0123" value={phone} aria-describedby="phone-help" onChange={(e) => { setPhone(e.target.value); setError(""); }} /><small id="phone-help">{t("We send your reminder here on WhatsApp.", "Reminder එක WhatsApp හරහා මෙයට එවයි.")}</small></label>
              <label className="field">{t("Anything we should know? (optional)", "අප දැනගත යුතු යමක්? (අත්‍යවශ්‍ය නැත)")}<textarea id="book-note" rows={2} maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} /></label>
              {extras.length > 0 && <fieldset className="extras"><legend>{t("There's time to add", "මේවාත් එකතු කරන්න පුළුවන්")}</legend>
                {extras.map((v) => <button type="button" key={v.id} onClick={() => toggle(v.id)}><span className="tile" style={ground(v.category)}><Art id={v.id} category={v.category} /></span><span><b>{serviceName(s, v.id, lang)}</b><small>+{length(v.minutes, lang)}, {lkr(v.price)}</small></span><Plus /></button>)}
              </fieldset>}
              {error && <p className="error" role="alert">{error}</p>}
              <button className="btn">{t("Confirm booking", "තහවුරු කරන්න")}</button>
            </form>
          ) : <p className="error">{t("That time is no longer free.", "එම වේලාව තවදුරටත් නිදහස් නැත.")} <button className="link" onClick={toTimes}>{t("Pick another", "වෙනත් එකක් තෝරන්න")}</button></p>)}
        </div>
        <aside className="summary">
          <h2>{t("Your visit", "ඔබේ booking")}</h2>
          {chosen.length ? (
            <>
              {visit && <p className="when">{niceDate(date, lang)}<b>{clock(visit.start)}</b></p>}
              <ul className="plan">
                {chosen.map((id, i) => (
                  <li key={id}>
                    <span className="tile" style={ground(serviceOf(s, id).category)}><Art id={id} category={serviceOf(s, id).category} /></span>
                    <span><b>{serviceName(s, id, lang)}</b><small>{visit ? `${clock(visit.parts[i].start)}, ${staffOf(s, visit.parts[i].staff).name}` : length(serviceOf(s, id).minutes, lang)}</small></span>
                    <button aria-label={`${t("Remove", "ඉවත් කරන්න")}: ${serviceName(s, id, lang)}`} onClick={() => toggle(id)}><Close /></button>
                  </li>
                ))}
              </ul>
              <p className="total"><span>{t("Pay at the salon", "සැලෝන් එකේදී ගෙවන්න")}</span><b>{lkr(total)}</b><small>{length(minutes, lang)}</small></p>
              {step === 1 ? <button className="btn" onClick={toTimes}>{t("Choose a time", "වේලාවක් තෝරන්න")}</button> : <button className="link" onClick={() => go(1)}>{t("Add another service", "තවත් සේවාවක්")}</button>}
            </>
          ) : <p>{t("Choose a service to begin.", "ආරම්භ කිරීමට සේවාවක් තෝරන්න.")}</p>}
        </aside>
      </div>
      {step === 1 && chosen.length > 0 && (
        <div className="book-bar"><span><b>{lkr(total)}</b><small>{chosen.length} {t(chosen.length === 1 ? "service" : "services", "සේවා")}, {length(minutes, lang)}</small></span><button className="btn" onClick={toTimes}>{t("Choose a time", "වේලාවක් තෝරන්න")}</button></div>
      )}
    </div>
  );
}

function Done({ made }: { made: Appt[] }) {
  const appt = made[0];
  const end = made.at(-1)!;
  const s = useSalon();
  const { lang, t } = useLang();
  const first = clientOf(s, appt.client).name.split(" ")[0];

  function calendarFile() {
    const stamp = (min: number) => `${appt.date.replaceAll("-", "")}T${String(Math.floor(min / 60)).padStart(2, "0")}${String(min % 60).padStart(2, "0")}00`;
    const esc = (v: string) => v.replace(/([\\;,])/g, "\\$1");
    const text = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Salon//Booking//EN", "BEGIN:VEVENT", `UID:${appt.id}@salon`, `DTSTAMP:${stamp(appt.start)}Z`, `DTSTART:${stamp(appt.start)}`, `DTEND:${stamp(end.start + end.minutes)}`,
      `SUMMARY:${esc(`${made.map((a) => serviceOf(s, a.service).name).join(", ")} at ${s.settings.name}`)}`, `LOCATION:${esc(`${s.settings.address}, ${s.settings.city}`)}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/calendar" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "salon-appointment.ics" });
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="wrap page tall done-page">
      <div className="done" role="status">
        <span className="stamp"><Check /></span>
        <h1>{t(`You're booked, ${first}`, `${first}, ඔබේ වේලාව වෙන් කළා`)}</h1>
        <p className="big">{niceDate(appt.date, lang)}, {clock(appt.start)}</p>
        <ul className="plan">{made.map((a) => (
          <li key={a.id}><span className="tile" style={ground(serviceOf(s, a.service).category)}><Art id={a.service} category={serviceOf(s, a.service).category} /></span>
            <span><b>{serviceName(s, a.service, lang)}</b><small>{clock(a.start)}, {staffOf(s, a.staff).name}. {t("Booking number", "Booking අංකය")} {a.id}</small></span></li>
        ))}</ul>
        <p>{s.settings.address}, {s.settings.city}.</p>
        <div className="row">
          <button className="btn" onClick={calendarFile}>{t("Add to my calendar", "Calendar එකට දාන්න")}</button>
          <Link className="btn quiet" href="/my-booking">{t("Change or cancel", "වෙනස් කරන්න")}</Link>
        </div>
      </div>
      <div className="done-art" style={ground(serviceOf(s, appt.service).category)}><Art id={appt.service} category={serviceOf(s, appt.service).category} /></div>
    </div>
  );
}
