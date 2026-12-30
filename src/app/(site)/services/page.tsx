"use client";

import Link from "next/link";
import { useState } from "react";
import { Art, ground } from "@/components/Art";
import { Nothing, ServiceSearch } from "@/components/site/ServiceSearch";
import { findServices, length } from "@/lib/catalog";
import { useLang } from "@/lib/lang";
import { serviceName, staffOf, useSalon } from "@/lib/store";
import { lkr } from "@/lib/time";

export default function ServicesPage() {
  const s = useSalon();
  const { lang, t } = useLang();
  const [query, setQuery] = useState("");
  const found = findServices(s.services, query);
  const cats = [...new Set(found.map((v) => v.category))];
  return (
    <div className="wrap page">
      <h1>{t("Services and prices", "සේවාවන් සහ මිල")}</h1>
      <ServiceSearch value={query} onChange={setQuery} />
      {cats.map((c) => (
        <section className="menu-block" key={c}>
          <h2>{c}</h2>
          <ul>{found.filter((v) => v.category === c).map((v) => (
            <li key={v.id}>
              <span className="tile" style={ground(c)}><Art id={v.id} category={c} /></span>
              <div><b>{serviceName(s, v.id, lang)}</b><small>{length(v.minutes, lang)} {t("with", "")} {v.staff.map((p) => staffOf(s, p).name).join(t(" or ", " / "))}</small></div>
              <span className="price">{lkr(v.price)}</span>
              {v.online ? <Link className="btn small" href={`/book?service=${v.id}`}>{t("Book", "වෙන් කරන්න")}</Link> : <span className="muted">{t("Call to book", "අමතා වෙන් කරන්න")}</span>}
            </li>
          ))}</ul>
        </section>
      ))}
      {!found.length && <Nothing query={query} />}
    </div>
  );
}
