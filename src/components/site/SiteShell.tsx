"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { setLang, useLang } from "@/lib/lang";
import { useReady, useSalon } from "@/lib/store";
import { themeVars } from "@/lib/themes";
import { addDays, clock, dayName, dayNames } from "@/lib/time";
import { Close, Menu } from "../Icons";
import { Toast } from "../Toast";
import { ChatWidget } from "./ChatWidget";

export function SiteShell({ children }: { children: ReactNode }) {
  const { settings: x } = useSalon();
  const { lang, t } = useLang();
  const ready = useReady();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const links = [
    ["/", t("Home", "මුල් පිටුව")], ["/services", t("Services and prices", "සේවාවන් සහ මිල")], ["/my-booking", t("My booking", "මගේ booking")],
  ];
  const shut = x.closedDays.map((d) => (lang === "si" ? dayName(addDays("2026-01-04", d), "si") : dayNames[d])).join(", ");

  return (
    <div className={ready ? "site" : "site loading"} lang={lang} style={themeVars(x.theme)}>
      <header className={open ? "site-head open" : "site-head"}>
        <div className="wrap">
          <Link href="/" className="salon-name">{x.name}</Link>
          <nav id="site-nav" aria-label="Main">
            {links.map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined} onClick={() => setOpen(false)}>{label}</Link>)}
            <Link href="/#visit" onClick={() => setOpen(false)}>{t("Find us", "අපව හමුවන්න")}</Link>
          </nav>
          <div className="lang" role="group" aria-label="Language">
            <button aria-pressed={lang === "en"} onClick={() => setLang("en")} lang="en">English</button>
            <button aria-pressed={lang === "si"} onClick={() => setLang("si")} lang="si">සිංහල</button>
          </div>
          <Link className="btn small" href="/book">{t("Book now", "වෙන් කරන්න")}</Link>
          <button className="menu" aria-expanded={open} aria-controls="site-nav" aria-label={t("Menu", "මෙනුව")} onClick={() => setOpen(!open)}>{open ? <Close /> : <Menu />}</button>
        </div>
      </header>
      <main>{children}</main>
      <footer className="site-foot">
        <div className="wrap">
          <div><span className="salon-name">{x.name}</span><p>{x.address}<br />{x.city}</p></div>
          <div><h2>{t("Contact", "සම්බන්ධ වන්න")}</h2><p><a href={`tel:${x.phone.replace(/\s/g, "")}`}>{x.phone}</a><br />WhatsApp {x.whatsapp}<br /><a href={`mailto:${x.email}`}>{x.email}</a></p></div>
          <div><h2>{t("Opening hours", "විවෘත වේලාවන්")}</h2><p>{clock(x.open)} – {clock(x.close)}<br />{shut ? `${t("Closed on", "වසා ඇත:")} ${shut}` : t("Open every day", "සෑම දිනකම විවෘතයි")}</p></div>
          <Link href="/admin" className="staff-link">{t("Staff sign in", "කාර්ය මණ්ඩලය")}</Link>
        </div>
      </footer>
      <ChatWidget />
      <Toast />
    </div>
  );
}
