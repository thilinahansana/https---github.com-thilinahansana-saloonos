import { addDays, nowMinutes, today, weekday } from "./time";
import type { Appt, Client, Flow, Service, Settings, Source, Staff, State, Status, Thread } from "./types";

/** Sample salon. All people, prices and contact details here are made up. */
const settings: Settings = {
  name: "Nelum Salon",
  phone: "011 555 0142",
  whatsapp: "077 555 0142",
  email: "hello@nelumsalon.example",
  address: "42 Temple Road",
  city: "Nugegoda",
  open: 540,
  close: 1140,
  closedDays: [],
  theme: "rose",
  autoReply: true,
  dayBefore: true,
  twoHours: true,
  dayBeforeText: "Hi {name}, a reminder of your {service} tomorrow at {time} with {stylist}. Reply YES to confirm.",
  twoHoursText: "Hi {name}, see you at {time} today for your {service} with {stylist}.",
};

const staff: Staff[] = [
  { id: "nethmi", name: "Nethmi", role: "Bridal and makeup", roleSi: "Bridal සහ makeup", look: 0 },
  { id: "dilani", name: "Dilani", role: "Hair and skin", roleSi: "Hair සහ skin", look: 1 },
  { id: "kasun", name: "Kasun", role: "Cuts and colour", roleSi: "Cuts සහ colour", look: 2 },
  { id: "ayesha", name: "Ayesha", role: "Nails and brows", roleSi: "Nails සහ brows", look: 3 },
];

const svc = (id: string, name: string, nameSi: string, category: string, minutes: number, price: number, who: string[]): Service =>
  ({ id, name, nameSi, category, minutes, price, staff: who, online: true });

const services: Service[] = [
  svc("cut", "Haircut and blow-dry", "කොණ්ඩය කැපීම සහ blow-dry", "Hair", 60, 2500, ["kasun", "dilani"]),
  svc("gents", "Gents haircut", "පිරිමි කොණ්ඩය කැපීම", "Hair", 30, 1200, ["kasun"]),
  svc("treatment", "Hair treatment", "Hair treatment", "Hair", 90, 5500, ["dilani", "kasun"]),
  svc("colour", "Hair colour", "Hair colour", "Hair", 120, 8500, ["kasun"]),
  svc("facial", "Facial care", "Facial", "Skin", 60, 4000, ["dilani", "nethmi"]),
  svc("cleanup", "Skin clean-up", "Clean-up", "Skin", 60, 2800, ["dilani", "ayesha"]),
  svc("brows", "Eyebrow threading", "ඇහිබැම threading", "Skin", 30, 600, ["ayesha"]),
  svc("manicure", "Manicure", "Manicure", "Nails", 60, 2200, ["ayesha"]),
  svc("pedicure", "Pedicure", "Pedicure", "Nails", 60, 2800, ["ayesha"]),
  svc("gel", "Gel nails", "Gel nails", "Nails", 90, 4500, ["ayesha"]),
  svc("bridal", "Bridal makeup", "Bridal makeup", "Bridal and events", 150, 25000, ["nethmi"]),
  svc("party", "Party makeup", "Party makeup", "Bridal and events", 60, 6500, ["nethmi"]),
  svc("saree", "Saree draping", "සාරි ඇන්දවීම", "Bridal and events", 30, 2000, ["nethmi"]),
];

const weights: Record<string, number> = {
  cut: 8, gents: 5, treatment: 3, colour: 2, facial: 5, cleanup: 3, brows: 6, manicure: 4, pedicure: 3, gel: 3, bridal: 1, party: 4, saree: 4,
};

const regulars = [
  "Amaya Gunawardena", "Dinesh Kumar", "Fathima Rizwan", "Hiruni Jayasuriya", "Ishara Perera", "Kavindi Rathnayake", "Ruwan Silva",
  "Sanduni Fernando", "Tharushi Bandara", "Mahesh Dias", "Shalini Nadarajah", "Oshadi Wijesinghe", "Nimali Peiris", "Chamari de Mel",
];
const surnames = [
  "Mendis", "Selvam", "Hameed", "Wickrama", "Senanayake", "Karunaratne", "Abeywardena", "Liyanage", "Herath", "Rajan", "Edirisinghe", "Alwis",
  "Ranasinghe", "Cader", "Wimalaratne", "Samarakoon", "Gamage", "Pillai", "Kodikara", "Weerasinghe", "Farook", "Jayawardena", "Nathan",
];
const womenFirst = [
  "Priya", "Zainab", "Upeksha", "Dulani", "Imesha", "Nadeesha", "Vindya", "Malsha", "Sachini", "Yasmin", "Pabasara", "Lakshmi", "Thilini",
  "Anjali", "Dewmini", "Rashmi", "Kaushalya", "Nilufa", "Sewwandi", "Madhavi", "Gayathri", "Hasini", "Udari", "Shanika", "Meena",
];
const menFirst = ["Roshan", "Gayan", "Arjun", "Buddhika", "Nuwan", "Sahan", "Imran", "Lahiru", "Tharindu", "Pasindu"];
const mix = (first: string[], n: number) =>
  Array.from({ length: n }, (_, i) => `${first[i % first.length]} ${surnames[(i * 7 + Math.floor(i / first.length)) % surnames.length]}`);

const names = [...regulars, ...mix(womenFirst, 270), ...mix(menFirst, 40)];
const isMan = (i: number) => [1, 6, 9].includes(i) || i >= regulars.length + 270;
const men = names.map((_, i) => i).filter(isMan);
const women = names.map((_, i) => i).filter((i) => !isMan(i));
const notes: Record<number, string> = {
  0: "Ash brown, 7.1. Sensitive scalp.", 1: "Short sides. Comes every three weeks.", 2: "Allergic to ammonia. Use the gentle colour range.", 3: "Keratin in October.",
  4: "Gel polish, short nails.", 5: "Patch test before new products.", 7: "Wedding party of four. Trial done.", 8: "Dry skin.", 12: "Brings her daughter too.",
};

/** Small seeded generator so the sample data is the same on every load. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const busy = [0.72, 0.36, 0.4, 0.44, 0.5, 0.68, 0.86];

function buildAppointments(day: string, now: number): Appt[] {
  const rnd = random(4217);
  const list: Appt[] = [];
  const lastVisit = new Map<number, number>();
  let id = 1000;
  for (let d = -84; d <= 14; d++) {
    const date = addDays(day, d);
    const growth = d <= 0 ? 0.8 + ((d + 84) / 84) * 0.25 : Math.max(0.25, 0.95 - d * 0.07);
    for (const person of staff) {
      const can = services.filter((s) => s.staff.includes(person.id));
      let t = settings.open + (rnd() < 0.5 ? 0 : 30);
      while (t < settings.close - 30) {
        if (rnd() > busy[weekday(date)] * growth) { t += 60; continue; }
        const fits = can.filter((s) => t + s.minutes <= settings.close);
        let pick = rnd() * fits.reduce((n, s) => n + weights[s.id], 0);
        const s = fits.find((x) => (pick -= weights[x.id]) <= 0) ?? fits[0];
        const roll = rnd();
        const end = t + s.minutes;
        let status: Status = roll < 0.7 ? "confirmed" : "booked";
        if (d < 0 || (d === 0 && end <= now)) status = roll < 0.92 ? "paid" : roll < 0.96 ? "noshow" : "cancelled";
        else if (d === 0 && t <= now) status = "arrived";
        const via = rnd();
        const source: Source = via < 0.46 ? "WhatsApp" : via < 0.78 ? "Website" : "Front desk";
        // Regulars come more often, but nobody returns within two weeks.
        const all = s.id === "gents" ? men : women;
        const pool = all.filter((i) => d - (lastVisit.get(i) ?? -999) >= 14);
        const c = pool[Math.floor(rnd() ** 1.6 * pool.length)];
        lastVisit.set(c, d);
        list.push({
          id: ++id, date, start: t, minutes: s.minutes, price: s.price, service: s.id, staff: person.id, client: `c${c}`, status, source,
          ...(status === "paid" ? { payment: rnd() < 0.55 ? "Cash" as const : "Card" as const } : {}),
        });
        t = end + (rnd() < 0.35 ? 30 : 0);
      }
    }
  }
  return list;
}

const menu: Flow = { step: "menu" };

function buildThreads(at: number): Thread[] {
  const min = 60000;
  const thread = (n: number, unread: boolean, bot: boolean, messages: [Thread["messages"][number]["from"], string, number][]): Thread => ({
    id: `t${n}`, client: `c${n}`, name: names[n], phone: phoneOf(n), unread, bot, flow: menu,
    messages: messages.map(([from, text, ago]) => ({ from, text, at: at - ago * min })),
  });
  return [
    thread(7, true, false, [
      ["client", "Hi! For the wedding, can you also do makeup for my mother and two sisters?", 34],
      ["bot", "I'm not sure about that one, so I've passed your question to the salon. Someone will reply here.", 34],
      ["client", "Thank you. We need to leave by 8.30 that morning.", 31],
    ]),
    thread(2, true, false, [
      ["client", "ආයුබෝවන්, කොණ්ඩයට පාට කරන්න කලින් patch test එකක් කරන්න ඕනද?", 52],
      ["bot", "ඒ ගැන මට විශ්වාස නැහැ. ඔබේ ප්‍රශ්නය සැලෝන් එකට යොමු කළා. කෙනෙක් මෙතැනින්ම පිළිතුරු දෙයි.", 52],
    ]),
    thread(1, false, true, [
      ["client", "How much is a gents haircut?", 95],
      ["bot", "Gents haircut is LKR 1,200 and takes about 30 minutes. Would you like to book it?", 95],
      ["client", "ok thanks", 93],
    ]),
    thread(4, false, true, [
      ["client", "What time do you close?", 260],
      ["bot", "We're open today from 9:00 AM to 7:00 PM.", 260],
      ["client", "Great, see you later", 258],
      ["staff", "See you, Ishara!", 250],
    ]),
  ];
}

const phoneOf = (i: number) => `077 555 ${String(200 + i * 7).padStart(4, "0")}`;

export function seed(day = today(), now = nowMinutes(), at = Date.now()): State {
  const clients: Client[] = names.map((name, i) => ({
    id: `c${i}`, name, phone: phoneOf(i), note: notes[i] ?? "", since: addDays(day, -84 - ((i * 37) % 500)),
  }));
  return {
    version: 3, seeded: day, nextId: 5001, signedIn: false,
    settings, services, staff, clients,
    appts: buildAppointments(day, now), threads: buildThreads(at), sent: [], mine: [],
  };
}
