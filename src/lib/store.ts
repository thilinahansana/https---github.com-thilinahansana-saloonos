"use client";

import { useSyncExternalStore } from "react";
import { seed } from "./seed";
import { addDays, clock, nowMinutes, today, weekday } from "./time";
import type { Appt, Lang, Message, Source, State, Status, Thread } from "./types";

/**
 * The whole salon lives in this browser's localStorage, shared by every tab.
 * To move to a real backend, keep the functions exported here and make them
 * call an API instead of `set`.
 */
const KEY = "salon-demo";
const VERSION = 3;
const listeners = new Set<() => void>();
const serverState = seed("2026-01-07", 720, 0);
let state: State | null = null;

function parse(raw: string | null): State | null {
  try {
    const s = raw ? (JSON.parse(raw) as State) : null;
    return s?.version === VERSION ? s : null;
  } catch {
    return null;
  }
}

/** On a new day the sample calendar moves forward; what the user made stays. */
function refresh(old: State): State {
  if (old.seeded === today()) return old;
  const fresh = seed();
  const own = old.appts.filter((a) => a.own);
  const hits = (a: Appt) => own.some((o) => overlaps(o, a.date, a.start, a.minutes, a.staff));
  return {
    ...old,
    seeded: fresh.seeded,
    appts: [...fresh.appts.filter((a) => !hits(a)), ...own],
  };
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage blocked or full: the demo still works until the tab closes.
  }
}

export function getState(): State {
  if (!state) {
    let raw: string | null = null;
    try { raw = localStorage.getItem(KEY); } catch { /* storage blocked */ }
    const old = parse(raw);
    state = old ? refresh(old) : seed();
    save();
    window.addEventListener("storage", (e) => {
      if (e.key !== KEY) return;
      const next = parse(e.newValue);
      if (next) { state = next; listeners.forEach((l) => l()); }
    });
  }
  return state;
}

function set(next: State) {
  state = next;
  save();
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useSalon = () => useSyncExternalStore(subscribe, getState, () => serverState);
/** False during server render and first paint, when only placeholder data exists. */
export const useReady = () => useSyncExternalStore(() => () => {}, () => true, () => false);

export const update = (fn: (s: State) => State) => set(fn(getState()));
export const patch = (p: Partial<State>) => update((s) => ({ ...s, ...p }));

/* Toasts, with undo back to the state before the action */
export interface Toast { id: number; text: string; undo?: () => void }
let toast: Toast | null = null;
let toastTimer: ReturnType<typeof setTimeout>;
const toastListeners = new Set<() => void>();
export const useToast = () => useSyncExternalStore(
  (l) => { toastListeners.add(l); return () => { toastListeners.delete(l); }; }, () => toast, () => null,
);
export function showToast(text: string | null, undo?: () => void) {
  toast = text ? { id: Date.now(), text, undo } : null;
  toastListeners.forEach((l) => l());
  clearTimeout(toastTimer);
  if (text) toastTimer = setTimeout(() => showToast(null), 6000);
}
export function act(text: string, fn: (s: State) => State) {
  const before = getState();
  set(fn(before));
  showToast(text, () => { set(before); showToast(null); });
}

/* Lookups */
export const digits = (s: string) => s.replace(/\D/g, "").replace(/^94/, "0");
export const validPhone = (s: string) => /^0\d{9}$/.test(digits(s));
export const live = (a: Appt) => a.status !== "cancelled" && a.status !== "noshow";
export const serviceOf = (s: State, id: string) => s.services.find((x) => x.id === id) ?? s.services[0];
export const staffOf = (s: State, id: string) => s.staff.find((x) => x.id === id) ?? s.staff[0];
export const clientOf = (s: State, id: string) => s.clients.find((x) => x.id === id) ?? s.clients[0];
export const serviceName = (s: State, id: string, lang: Lang) => {
  const x = serviceOf(s, id);
  return lang === "si" ? x.nameSi : x.name;
};

const overlaps = (a: Appt, date: string, start: number, minutes: number, staff: string) =>
  a.date === date && a.staff === staff && live(a) && a.start < start + minutes && start < a.start + a.minutes;

export function isFree(s: State, date: string, start: number, minutes: number, staff: string, ignore?: number) {
  const { open, close, closedDays } = s.settings;
  return start >= open && start + minutes <= close && !closedDays.includes(weekday(date)) &&
    !s.appts.some((a) => a.id !== ignore && overlaps(a, date, start, minutes, staff));
}

export interface Slot { date: string; start: number; staff: string }
/** One trip to the salon: one or more services, back to back. */
export interface Visit { date: string; start: number; end: number; parts: { service: string; staff: string; start: number }[] }

/** Every half hour when all the services can be done one after the other. "any" picks whoever is free. */
export function visits(s: State, date: string, services: string[], who = "any", ignore?: number): Visit[] {
  if (date < today() || !services.length) return [];
  const day = { ...s, appts: s.appts.filter((a) => a.date === date) };
  const from = date === today() ? nowMinutes() + 15 : 0;
  const list: Visit[] = [];
  for (let t = Math.ceil(s.settings.open / 30) * 30; t < s.settings.close; t += 30) {
    if (t < from) continue;
    const parts: Visit["parts"] = [];
    let at = t;
    for (const id of services) {
      const v = serviceOf(s, id);
      const last = parts.at(-1)?.staff;
      const people = v.staff.includes(who) ? [who] : [...v.staff].sort((a, b) => Number(b === last) - Number(a === last));
      const staff = people.find((p) => isFree(day, date, at, v.minutes, p, ignore));
      if (!staff) break;
      parts.push({ service: id, staff, start: at });
      at += v.minutes;
    }
    if (parts.length === services.length) list.push({ date, start: t, end: at, parts });
  }
  return list;
}
export const slots = (s: State, date: string, service: string, who = "any", ignore?: number): Slot[] =>
  visits(s, date, [service], who, ignore).map((v) => ({ date, start: v.start, staff: v.parts[0].staff }));

export function firstVisit(s: State, services: string[], who = "any"): Visit | undefined {
  for (let d = 0; d < 14; d++) {
    const v = visits(s, addDays(today(), d), services, who)[0];
    if (v) return v;
  }
}

export type PickKind = "soonest" | "evening" | "weekend" | "other";
/** Up to three times worth offering first: the soonest, one after work, one at the weekend. */
export function suggest(s: State, services: string[], who = "any"): { pick: PickKind; visit: Visit }[] {
  const days = Array.from({ length: 14 }, (_, i) => visits(s, addDays(today(), i), services, who));
  const list: { pick: PickKind; visit: Visit }[] = [];
  const add = (pick: PickKind, visit?: Visit) => {
    if (visit && list.length < 3 && !list.some((x) => x.visit.date === visit.date && x.visit.start === visit.start)) list.push({ pick, visit });
  };
  const all = days.flat();
  const soonest = all[0];
  add("soonest", soonest);
  add("evening", all.find((v) => v.start >= 1020 && ![0, 6].includes(weekday(v.date))));
  add("weekend", all.find((v) => [0, 6].includes(weekday(v.date)) && v.start >= 600 && v.date !== soonest?.date));
  for (const day of days) if (!list.some((x) => x.visit.date === day[0]?.date)) add("other", day[0]);
  return list;
}

export function nextSlots(s: State, serviceId: string, count: number, who = "any"): Slot[] {
  const list: Slot[] = [];
  for (let d = 0; d < 14 && list.length < count; d++) {
    const day = slots(s, addDays(today(), d), serviceId, who);
    // Spread the suggestions out instead of offering three in a row.
    list.push(...day.filter((x, i) => i === 0 || x.start - day[0].start >= 120 * i).slice(0, count - list.length));
  }
  return list;
}

/* Actions */
export interface NewBooking extends Slot { service: string; name: string; phone: string; source: Source; note?: string; mine?: boolean }

export function book(b: NewBooking): Appt | null {
  const s = getState();
  const service = serviceOf(s, b.service);
  if (!isFree(s, b.date, b.start, service.minutes, b.staff)) return null;
  const known = s.clients.find((c) => digits(c.phone) === digits(b.phone));
  const client = known ?? { id: `n${s.nextId}`, name: b.name.trim(), phone: b.phone.trim(), note: "", since: today() };
  const appt: Appt = {
    id: s.nextId, date: b.date, start: b.start, minutes: service.minutes, price: service.price, service: service.id,
    staff: b.staff, client: client.id, status: "booked", source: b.source, note: b.note?.trim() || undefined, own: true,
  };
  set({
    ...s,
    nextId: s.nextId + 1,
    clients: known ? s.clients : [client, ...s.clients],
    appts: [...s.appts, appt],
    mine: b.mine ? [appt.id, ...s.mine] : s.mine,
    me: b.mine ? { name: b.name.trim(), phone: b.phone.trim() } : s.me,
  });
  return appt;
}

/** Books every part of a visit, or nothing if any part has just been taken. */
export function bookVisit(v: Visit, who: { name: string; phone: string; note?: string }): Appt[] | null {
  const s = getState();
  if (!v.parts.every((p) => isFree(s, v.date, p.start, serviceOf(s, p.service).minutes, p.staff))) return null;
  return v.parts.flatMap((p) => book({ ...p, ...who, date: v.date, source: "Website", mine: true }) ?? []);
}

/** Regulars who have stopped coming: last seen over four weeks ago, with nothing booked. */
export function toInvite(s: State, count: number) {
  const seen = new Map<string, { visits: number; last: Appt }>();
  const coming = new Set<string>();
  for (const a of s.appts) {
    if (a.status === "paid") {
      const x = seen.get(a.client);
      seen.set(a.client, { visits: (x?.visits ?? 0) + 1, last: !x || a.date > x.last.date ? a : x.last });
    } else if (live(a) && a.date >= today()) coming.add(a.client);
  }
  const limit = addDays(today(), -28);
  return [...seen].filter(([id, x]) => x.last.date <= limit && !coming.has(id) && !s.sent.includes(`${id}:invite`))
    .sort((a, b) => b[1].visits - a[1].visits || (a[1].last.date < b[1].last.date ? 1 : -1)).slice(0, count)
    .map(([id, x]) => ({ client: clientOf(s, id), ...x }));
}
export const invite = (clientId: string, text: string) => (s: State): State => {
  const t = threadForClient(s, clientId);
  return { ...post(t.id, [{ from: "staff", text }], t.base)(s), sent: [...s.sent, `${clientId}:invite`] };
};

export const editAppt = (id: number, p: Partial<Appt>) => (s: State): State => ({
  ...s, appts: s.appts.map((a) => (a.id === id ? { ...a, ...p, own: true } : a)),
});
export const setStatus = (id: number, status: Status) => editAppt(id, { status });

export const VISITOR = "visitor";
const emptyThread = (id: string): Thread => ({ id, name: "Website visitor", phone: "", messages: [], unread: false, bot: true, flow: { step: "menu" } });
export const threadOf = (s: State, id: string) => s.threads.find((t) => t.id === id) ?? emptyThread(id);

/** Adds messages to a chat and moves it to the top of the inbox. */
export const post = (id: string, messages: Omit<Message, "at">[], p: Partial<Thread> = {}) => (s: State): State => {
  const t = threadOf(s, id);
  const next = { ...t, messages: [...t.messages, ...messages.map((m) => ({ ...m, at: Date.now() }))], ...p };
  return { ...s, threads: [next, ...s.threads.filter((x) => x.id !== id)] };
};

export function threadForClient(s: State, clientId: string): { id: string; base: Partial<Thread> } {
  const c = clientOf(s, clientId);
  const found = s.threads.find((t) => t.client === clientId);
  return { id: found?.id ?? `t-${clientId}`, base: found ? {} : { name: c.name, phone: c.phone, client: c.id } };
}

export type ReminderKind = "dayBefore" | "twoHours";
export function reminderText(s: State, a: Appt, kind: ReminderKind) {
  const text = kind === "dayBefore" ? s.settings.dayBeforeText : s.settings.twoHoursText;
  const words: Record<string, string> = {
    name: clientOf(s, a.client).name.split(" ")[0], service: serviceOf(s, a.service).name.toLowerCase(),
    time: clock(a.start), stylist: staffOf(s, a.staff).name, salon: s.settings.name,
  };
  return text.replace(/\{(\w+)\}/g, (all, k: string) => words[k] ?? all);
}
export const sendReminder = (a: Appt, kind: ReminderKind) => (s: State): State => {
  const t = threadForClient(s, a.client);
  return { ...post(t.id, [{ from: "bot", text: reminderText(s, a, kind) }], t.base)(s), sent: [...s.sent, `${a.id}:${kind}`] };
};

export const resetDemo = () => set({ ...seed(), signedIn: getState().signedIn });
