"use client";

import Link from "next/link";
import { useState } from "react";
import { Art, ground } from "@/components/Art";
import { Portrait } from "@/components/Portrait";
import { openChat } from "@/components/site/ChatWidget";
import { pickName } from "@/components/site/BookingFlow";
import { SalonScene } from "@/components/site/SalonScene";
import { Storefront } from "@/components/site/Storefront";
import { WhatsApp } from "@/components/Icons";
import { length, occasionName, occasions, usable } from "@/lib/catalog";
import { useLang } from "@/lib/lang";
import { firstVisit, nextSlots, serviceName, serviceOf, suggest, useReady, useSalon } from "@/lib/store";
import { addDays, clock, dayName, dayNames, lkr, niceDate, nowMinutes, today, weekday } from "@/lib/time";

export default function HomePage() {
  const s = useSalon();
  const { settings: x } = s;
  const { lang, t } = useLang();
  const ready = useReady();
  const online = s.services.filter((v) => v.online);
  const [service, setService] = useState("cut");
  const chosen = online.find((v) => v.id === service) ?? online[0];
  const next = ready && chosen ? suggest(s, [chosen.id]) : [];
  const [reason, setReason] = useState("wedding");
  const sets = occasions.filter((o) => usable(s, o));
  const plan = sets.find((o) => o.id === reason) ?? sets[0];
  const planned = ready && plan ? firstVisit(s, plan.services) : undefined;
  const coming = ready ? s.appts.filter((a) => s.mine.includes(a.id) && ["booked", "confirmed"].includes(a.status) && (a.date > today() || (a.date === today() && a.start > nowMinutes()))).sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start)[0] : undefined;
  const cats = [...new Set(s.services.map((v) => v.category))];
  const now = nowMinutes();
  const isOpen = ready && !x.closedDays.includes(weekday(today())) && now >= x.open && now < x.close;

  return (
    <>
      {coming && (
        <Link href="/my-booking" className="coming"><span className="wrap">{t("Your next visit", "ඔබේ ඊළඟ booking")}: <b>{serviceName(s, coming.service, lang)}, {niceDate(coming.date, lang)}, {clock(coming.start)}</b> <u>{t("Change or cancel", "වෙනස් කරන්න")}</u></span></Link>
      )}
      <section className="hero">
        <SalonScene />
        <div className="wrap">
          <h1>{t("Your next good hair day starts here", "ඔබේ ලස්සනම දවස මෙතැනින් අරඹන්න")}</h1>
          <p>{t(`Hair, skin, nails and bridal in ${x.city}. Book a time that suits you, day or night.`, `${x.city} හි Hair, skin, nails සහ bridal. ඔබට පහසු වේලාවක් ඕනෑම වෙලාවක වෙන් කරගන්න.`)}</p>
          {chosen && (
            <div className="quick-book">
              <label htmlFor="quick-service">{t("What are you coming in for?", "ඔබට අවශ්‍ය සේවාව?")}</label>
              <div className="quick-pick">
                <span className="tile" style={ground(chosen.category)}><Art key={chosen.id} id={chosen.id} category={chosen.category} /></span>
                <select id="quick-service" value={chosen.id} onChange={(e) => setService(e.target.value)}>
                  {online.map((v) => <option key={v.id} value={v.id}>{serviceName(s, v.id, lang)}</option>)}
                </select>
              </div>
              <div className="next-times">
                {next.map(({ pick, visit: v }) => (
                  <Link key={v.date + v.start} href={`/book?service=${chosen.id}&date=${v.date}&start=${v.start}`}>
                    <small>{pickName(pick, lang)}</small><b>{clock(v.start)}</b><small>{niceDate(v.date, lang)}</small>
                  </Link>
                ))}
              </div>
              <Link className="btn" href={`/book?service=${chosen.id}`}>{t("See all times", "සියලු වේලාවන් බලන්න")}</Link>
            </div>
          )}
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="head-row"><h2>{t("What we do", "අපේ සේවාවන්")}</h2><Link href="/services">{t("Full price list", "සම්පූර්ණ මිල ලැයිස්තුව")}</Link></div>
          <div className="panels">
            {cats.map((c) => {
              const list = s.services.filter((v) => v.category === c).slice(0, 4);
              return (
                <section key={c} style={ground(c)}>
                  <div className="shelf">{list.slice(0, 3).map((v) => <Art key={v.id} id={v.id} category={c} />)}</div>
                  <h3>{c}</h3>
                  <ul>{list.map((v) => (
                    <li key={v.id}><Link href={v.online ? `/book?service=${v.id}` : "/services"}><span>{serviceName(s, v.id, lang)}</span><span>{lkr(v.price)}</span></Link></li>
                  ))}</ul>
                </section>
              );
            })}
          </div>
        </div>
      </section>

      {plan && (
        <section className="band occasion">
          <div className="wrap">
            <div>
              <h2>{t("Not sure what to book?", "මොනවද වෙන් කරන්නේ?")}</h2>
              <p>{t("Tell us why you're coming. We'll plan it as one visit.", "එන හේතුව කියන්න. එකම දිනයකට සැලසුම් කර දෙන්නම්.")}</p>
              <div className="reasons">{sets.map((o) => <button key={o.id} aria-pressed={o.id === plan.id} onClick={() => setReason(o.id)}>{occasionName(o, lang)}</button>)}</div>
            </div>
            <div className="planned" aria-live="polite">
              <ul className="plan">{plan.services.map((id) => {
                const v = serviceOf(s, id);
                return <li key={id}><span className="tile" style={ground(v.category)}><Art id={id} category={v.category} /></span><span><b>{serviceName(s, id, lang)}</b><small>{length(v.minutes, lang)}</small></span><span className="price">{lkr(v.price)}</span></li>;
              })}</ul>
              <p className="total"><span>{t("Altogether", "සියල්ල")}</span><b>{lkr(plan.services.reduce((n, id) => n + serviceOf(s, id).price, 0))}</b><small>{length(plan.services.reduce((n, id) => n + serviceOf(s, id).minutes, 0), lang)}</small></p>
              <Link className="btn" href={`/book?service=${plan.services.join(",")}`}>{planned ? `${t("Book from", "වෙන් කරන්න:")} ${niceDate(planned.date, lang)}, ${clock(planned.start)}` : t("See times", "වේලාවන් බලන්න")}</Link>
            </div>
          </div>
        </section>
      )}

      <section className="band">
        <div className="wrap">
          <h2>{t("Who you'll see", "අපේ කණ්ඩායම")}</h2>
          <ul className="team">
            {s.staff.map((p) => {
              const first = online.find((v) => v.staff.includes(p.id));
              const n = ready && first ? nextSlots(s, first.id, 1, p.id)[0] : undefined;
              return (
                <li key={p.id}>
                  <Portrait look={p.look} />
                  <h3>{p.name}</h3><p>{lang === "si" ? p.roleSi : p.role}</p>
                  {n && <Link href={`/book?staff=${p.id}`}>{t("Next free", "නිදහස්")}: {niceDate(n.date, lang)}, {clock(n.start)}</Link>}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="visit" id="visit">
        <Storefront name={x.name} />
        <div className="wrap"><div>
          <h2>{t("Come and see us", "අපව හමුවන්න")}</h2>
          <p className="open-now">{ready && (isOpen ? t(`Open now, until ${clock(x.close)}`, `දැන් විවෘතයි, ${clock(x.close)} දක්වා`) : t("Closed right now. You can still book online.", "දැන් වසා ඇත. Online වෙන් කළ හැක."))}</p>
          <address>{x.address}, {x.city}<br /><a href={`tel:${x.phone.replace(/\s/g, "")}`}>{x.phone}</a><br /><a href={`mailto:${x.email}`}>{x.email}</a></address>
          <table><tbody>
            {[1, 2, 3, 4, 5, 6, 0].map((d) => (
              <tr key={d} className={ready && d === weekday(today()) ? "now" : ""}>
                <th scope="row">{lang === "si" ? dayName(addDays("2026-01-04", d), "si") : dayNames[d]}</th>
                <td>{x.closedDays.includes(d) ? t("Closed", "වසා ඇත") : `${clock(x.open)} – ${clock(x.close)}`}</td>
              </tr>
            ))}
          </tbody></table>
          <button className="btn" onClick={openChat}><WhatsApp /> {t("Send us a message", "පණිවිඩයක් එවන්න")}</button>
        </div></div>
      </section>
    </>
  );
}
