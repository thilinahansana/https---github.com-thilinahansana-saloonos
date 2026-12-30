"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Art, ground } from "@/components/Art";
import { SlotPicker } from "@/components/SlotPicker";
import { useLang } from "@/lib/lang";
import { act, clientOf, digits, editAppt, patch, serviceName, serviceOf, setStatus, slots, staffOf, useReady, useSalon } from "@/lib/store";
import { clock, lkr, niceDate, today } from "@/lib/time";
import type { Appt } from "@/lib/types";

const over = (a: Appt) => a.date < today() || !["booked", "confirmed", "arrived"].includes(a.status);

export default function MyBookingPage() {
  const s = useSalon();
  const ready = useReady();
  const { t } = useLang();
  const [ref, setRef] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const mine = s.mine.flatMap((id) => s.appts.find((a) => a.id === id) ?? [])
    .sort((a, b) => Number(over(a)) - Number(over(b)) || a.date.localeCompare(b.date) || a.start - b.start);

  function find(e: FormEvent) {
    e.preventDefault();
    const a = s.appts.find((x) => x.id === Number(ref) && digits(clientOf(s, x.client).phone) === digits(phone));
    if (!a) return setError(t("We couldn't find that booking. Check the number and try again.", "එම booking එක සොයාගත නොහැක. අංකය පරීක්ෂා කරන්න."));
    setError(""); setRef("");
    if (!s.mine.includes(a.id)) patch({ mine: [a.id, ...s.mine] });
  }

  if (!ready) return <div className="wrap page tall" />;
  return (
    <div className="wrap page tall">
      <h1>{t("My booking", "මගේ booking")}</h1>
      <div className="flow">
        <div>
          {mine.length ? mine.map((a) => <Ticket key={a.id} a={a} />) : (
            <p className="big">{t("No bookings from this phone or computer yet.", "මෙම උපාංගයෙන් තවම bookings නැත.")} <Link href="/book">{t("Book one now", "දැන් වෙන් කරන්න")}</Link></p>
          )}
        </div>
        <form className="summary" onSubmit={find}>
          <h2>{t("Find a booking", "Booking එකක් සොයන්න")}</h2>
          <label className="field">{t("Booking number", "Booking අංකය")}<input id="find-ref" required inputMode="numeric" value={ref} onChange={(e) => setRef(e.target.value)} /></label>
          <label className="field">{t("Mobile number", "දුරකථන අංකය")}<input id="find-phone" required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn">{t("Find", "සොයන්න")}</button>
        </form>
      </div>
    </div>
  );
}

function Ticket({ a }: { a: Appt }) {
  const s = useSalon();
  const { lang, t } = useLang();
  const [mode, setMode] = useState<"" | "move" | "cancel">("");
  const [date, setDate] = useState(a.date);
  const canChange = (a.status === "booked" || a.status === "confirmed") && a.date >= today();
  const label = { booked: t("Booked", "වෙන් කළා"), confirmed: t("Confirmed", "තහවුරුයි"), arrived: t("In the chair", "සැලෝන් එකේ"), paid: t("Done", "අවසන්"), cancelled: t("Cancelled", "අවලංගුයි"), noshow: t("Missed", "මඟහැරුණා") }[a.status];

  return (
    <article className="ticket">
      <div className="tile" style={ground(serviceOf(s, a.service).category)}><Art id={a.service} category={serviceOf(s, a.service).category} /></div>
      <div className="ticket-main">
        <span className={`status ${a.status}`}>{label}</span>
        <h2>{serviceName(s, a.service, lang)}</h2>
        <p className="big">{niceDate(a.date, lang)}, {clock(a.start)}</p>
        <p>{t("With", "සමඟ:")} {staffOf(s, a.staff).name}. {lkr(a.price)}. {t("Booking number", "අංකය")} {a.id}.</p>
      </div>
      {!canChange && <div className="row"><Link className="btn quiet" href={`/book?service=${a.service}`}>{t("Book this again", "නැවත වෙන් කරන්න")}</Link></div>}
      {canChange && mode === "" && (
        <div className="row"><button className="btn" onClick={() => setMode("move")}>{t("Change time", "වේලාව වෙනස් කරන්න")}</button><button className="btn quiet" onClick={() => setMode("cancel")}>{t("Cancel booking", "අවලංගු කරන්න")}</button></div>
      )}
      {mode === "cancel" && (
        <div className="row"><p>{t("Cancel this booking?", "මෙම booking එක අවලංගු කරන්නද?")}</p>
          <button className="btn" onClick={() => { act(t("Booking cancelled", "අවලංගු කළා"), setStatus(a.id, "cancelled")); setMode(""); }}>{t("Yes, cancel it", "ඔව්")}</button>
          <button className="btn quiet" onClick={() => setMode("")}>{t("Keep it", "නැහැ")}</button></div>
      )}
      {mode === "move" && (
        <><SlotPicker find={(d) => slots(s, d, a.service, a.staff, a.id)} date={date} start={date === a.date ? a.start : null} lang={lang} onDate={setDate}
          onSlot={(x) => { act(`${t("Moved to", "නව වේලාව:")} ${niceDate(x.date, lang)}, ${clock(x.start)}`, editAppt(a.id, { date: x.date, start: x.start, staff: x.staff })); setMode(""); }} />
          <button className="link" onClick={() => setMode("")}>{t("Keep the current time", "දැනට ඇති වේලාව තබාගන්න")}</button></>
      )}
    </article>
  );
}
