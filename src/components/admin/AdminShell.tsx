"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { patch, useReady, useSalon } from "@/lib/store";
import { themeVars } from "@/lib/themes";
import { Bell, Calendar, Chart, Door, Gear, Home, Menu, People, Scissors, Search, WhatsApp } from "../Icons";
import { SalonScene } from "../site/SalonScene";
import { Toast } from "../Toast";
import { FindClient } from "./FindClient";

const links = [
  ["/admin", "Today", Home], ["/admin/calendar", "Calendar", Calendar], ["/admin/messages", "Messages", WhatsApp], ["/admin/clients", "Clients", People],
  ["/admin/reminders", "Reminders", Bell], ["/admin/services", "Services", Scissors], ["/admin/reports", "Reports", Chart], ["/admin/settings", "Settings", Gear],
] as const;

export function AdminShell({ children }: { children: ReactNode }) {
  const s = useSalon();
  const ready = useReady();
  const path = usePathname();
  const [more, setMore] = useState(false);
  const [finding, setFinding] = useState(false);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && !document.querySelector("dialog[open]")) { e.preventDefault(); setFinding(true); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const unread = s.threads.filter((t) => t.unread).length;
  if (!ready) return <div className="admin-wait" />;

  if (!s.signedIn) {
    return (
      <main className="signin" style={themeVars(s.settings.theme)}>
        <SalonScene />
        <div>
          <p className="product">SaloonOS</p>
          <h1>{s.settings.name}</h1>
          <p>This is a demo with sample data, so there is no password. Changes are kept in this browser only.</p>
          <button className="btn" onClick={() => patch({ signedIn: true })}>Sign in as {s.staff[0].name}, owner</button>
          <Link href="/">Back to the salon website</Link>
        </div>
      </main>
    );
  }
  return (
    <div className="admin" style={themeVars(s.settings.theme)}>
      <aside className={more ? "side open" : "side"}>
        <p className="side-name">{s.settings.name}</p>
        <button className="find-btn" onClick={() => setFinding(true)} aria-keyshortcuts="Control+K"><Search /><span>Find a client</span><kbd>Ctrl K</kbd></button>
        <nav aria-label="Salon desk">
          {links.map(([href, label, Icon]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined} onClick={() => setMore(false)}>
              <Icon /><span>{label}</span>{label === "Messages" && unread > 0 && <b className="count" aria-label={`${unread} unread`}>{unread}</b>}
            </Link>
          ))}
          <button className="more-btn" aria-expanded={more} onClick={() => setMore(!more)}><Menu /><span>More</span></button>
        </nav>
        <div className="side-foot">
          <Link href="/" target="_blank">Open the website</Link>
          <button onClick={() => patch({ signedIn: false })}><Door /> Sign out</button>
          <span className="product">SaloonOS</span>
        </div>
      </aside>
      <main>{children}</main>
      {finding && s.signedIn && <FindClient onClose={() => setFinding(false)} />}
      <Toast />
    </div>
  );
}
