"use client";

import { useState } from "react";
import { clientOf, serviceOf, staffOf, useSalon } from "@/lib/store";
import { addDays, clock, dayNames, lkr, shortDate, today, weekday } from "@/lib/time";
import type { Appt } from "@/lib/types";

const periods = [[7, "Last 7 days"], [30, "Last 30 days"], [84, "Last 12 weeks"]] as const;

export default function ReportsPage() {
  const s = useSalon();
  const [n, setN] = useState<number>(30);
  const end = today();
  const range = (from: string, to: string) => s.appts.filter((a) => a.date >= from && a.date <= to);
  const all = range(addDays(end, 1 - n), end);
  const paid = all.filter((a) => a.status === "paid");
  const before = n < 84 ? range(addDays(end, 1 - 2 * n), addDays(end, -n)).filter((a) => a.status === "paid") : null;
  const sum = (l: Appt[]) => l.reduce((t, a) => t + a.price, 0);
  const missed = all.filter((a) => a.status === "noshow").length;
  const change = (now: number, old: number | undefined) => (old ? Math.round(((now - old) / old) * 100) : null);

  const group = (key: (a: Appt) => string) => {
    const m = new Map<string, Appt[]>();
    for (const a of paid) m.set(key(a), [...(m.get(key(a)) ?? []), a]);
    return [...m].map(([label, l]) => ({ label, value: sum(l), count: l.length })).sort((a, b) => b.value - a.value);
  };
  const byService = group((a) => serviceOf(s, a.service).name);
  const byStaff = group((a) => staffOf(s, a.staff).name);
  const bySource = group((a) => a.source).sort((a, b) => b.count - a.count);
  const span = n === 84 ? 7 : 1;
  const time = Array.from({ length: n / span }, (_, i) => {
    const from = addDays(end, 1 - n + i * span);
    const to = addDays(from, span - 1);
    return { label: shortDate(from), value: sum(paid.filter((a) => a.date >= from && a.date <= to)) };
  });
  const days = [1, 2, 3, 4, 5, 6, 0].map((d) => ({ label: dayNames[d].slice(0, 3), full: dayNames[d], value: all.filter((a) => weekday(a.date) === d && a.status !== "cancelled").length }));
  const top = [...days].sort((a, b) => b.value - a.value);
  const tiles: [string, string, number | null][] = [
    ["Income", lkr(sum(paid)), change(sum(paid), before ? sum(before) : undefined)],
    ["Finished visits", String(paid.length), change(paid.length, before?.length)],
    ["Average visit", lkr(paid.length ? sum(paid) / paid.length : 0), null],
    ["No-shows", String(missed), null],
  ];

  function download() {
    const cell = (v: string | number) => {
      const t = String(v);
      return `"${(/^[=+\-@]/.test(t) ? `'${t}` : t).replaceAll('"', '""')}"`;
    };
    const rows = [["Number", "Date", "Time", "Client", "Service", "Staff", "Status", "Booked by", "Price", "Payment"],
      ...all.map((a) => [a.id, a.date, clock(a.start), clientOf(s, a.client).name, serviceOf(s, a.service).name, staffOf(s, a.staff).name, a.status, a.source, a.price, a.payment ?? ""])];
    const url = URL.createObjectURL(new Blob(["\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: `bookings-${end}.csv` }).click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <div className="top"><h1>Reports</h1><button className="btn quiet" onClick={download}>Download bookings (CSV)</button></div>
      <div className="seg" role="group" aria-label="Period">{periods.map(([v, label]) => <button key={v} aria-pressed={n === v} onClick={() => setN(v)}>{label}</button>)}</div>
      <dl className="figures">{tiles.map(([label, value, up]) => (
        <div key={label}><dt>{label}</dt><dd>{value}</dd>{up !== null && <dd className={up < 0 ? "delta down" : "delta"}>{up < 0 ? "▼" : "▲"} {Math.abs(up)}% on the {n} days before</dd>}</div>
      ))}</dl>
      <div className="reports">
        <figure className="full"><figcaption><b>Income {n === 84 ? "by week" : "by day"}</b></figcaption><Columns data={time} money every={n === 30 ? 5 : 1} /></figure>
        <figure className="long"><figcaption><b>{byService[0]?.label ?? "Nothing"} brings in the most</b><small>Income by service</small></figcaption><Bars data={byService} show={(d) => lkr(d.value)} by={(d) => d.value} /></figure>
        <figure><figcaption><b>{top[0].full} is busiest, {top.at(-1)!.full} has room</b><small>Bookings by day of the week</small></figcaption><Columns data={days} every={1} />
        </figure>
        <figure><figcaption><b>Income by team member</b></figcaption><Bars data={byStaff} show={(d) => lkr(d.value)} by={(d) => d.value} /></figure>
        <figure><figcaption><b>How clients booked</b><small>Finished visits</small></figcaption><Bars data={bySource} show={(d) => `${d.count} (${Math.round((d.count / Math.max(paid.length, 1)) * 100)}%)`} by={(d) => d.count} /></figure>
      </div>
    </>
  );
}

type Row = { label: string; value: number; count: number };
function Bars({ data, show, by }: { data: Row[]; show: (d: Row) => string; by: (d: Row) => number }) {
  const max = Math.max(...data.map(by), 1);
  return <ul className="hbars">{data.map((d) => <li key={d.label} title={`${d.label}: ${d.count} visits, ${lkr(d.value)}`}><span>{d.label}</span><b>{show(d)}</b><i><u style={{ width: `${(by(d) / max) * 100}%` }} /></i></li>)}</ul>;
}

function Columns({ data, every, money }: { data: { label: string; value: number }[]; every: number; money?: boolean }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const short = (v: number) => (money ? `${Math.round(v / 1000)}k` : v);
  const show = (d: { label: string; value: number }) => `${d.label}: ${money ? lkr(d.value) : `${d.value} bookings`}`;
  return (
    <ul className={data.length > 12 ? "vbars dense" : "vbars"}>{data.map((d, i) => (
      <li key={d.label} tabIndex={0} aria-label={show(d)}>
        <em>{show(d)}</em>{data.length <= 12 && <b>{short(d.value)}</b>}
        <u style={{ height: `${(d.value / max) * 76}%` }} /><span>{i % every === 0 ? d.label : "\u00a0"}</span>
      </li>
    ))}</ul>
  );
}
