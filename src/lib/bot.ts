import { digits, isFree, nextSlots, serviceName, serviceOf, slots, staffOf, validPhone, type NewBooking } from "./store";
import { addDays, clock, dayName, dayNames, lkr, niceDate, today, weekday } from "./time";
import type { Flow, Lang, State } from "./types";

/**
 * Rule-based stand-in for the AI assistant. It answers only from the salon's
 * own services, hours and free times, and hands over when it isn't sure.
 */
export interface BotTurn { text: string; rows?: [string, string][]; flow: Flow; handover?: boolean; booking?: NewBooking }
export interface Option { label: string; value: string }

const words: [string, RegExp][] = [
  ["bridal", /brid|wedding|මනාලි|මංගල/i], ["party", /party|makeup|make-up|මේකප්/i], ["saree", /saree|sari|සාරි/i],
  ["treatment", /treat|keratin/i], ["colour", /colou?r|dye|highlight|පාට/i], ["gents", /gent|\bmen|beard|පිරිමි/i],
  ["facial", /facial/i], ["cleanup", /clean/i], ["brows", /brow|thread|ඇහිබැම/i], ["pedicure", /pedi/i], ["gel", /gel|\bnail|නිය/i],
  ["manicure", /mani/i], ["cut", /hair|cut|trim|කොණ්ඩ/i],
];
const daysSi = [/ඉරිදා/, /සඳුදා/, /අඟහ/, /බදාදා/, /බ්‍රහස්/, /සිකුරා/, /සෙනසුරා/];

function findDate(q: string): string | undefined {
  if (/today|අද/i.test(q)) return today();
  if (/tomorrow|හෙට/i.test(q)) return addDays(today(), 1);
  const w = dayNames.findIndex((d, i) => new RegExp(`\\b${d.slice(0, 3)}`, "i").test(q) || daysSi[i].test(q));
  return w < 0 ? undefined : addDays(today(), (w - weekday(today()) + 7) % 7);
}

export function options(s: State, f: Flow, lang: Lang): Option[] {
  const t = (en: string, si: string) => (lang === "si" ? si : en);
  switch (f.step) {
    case "menu": return [
      { label: t("Book an appointment", "වේලාවක් වෙන් කරන්න"), value: "#book" },
      { label: t("See prices", "මිල ගණන්"), value: "#prices" },
      { label: t("Opening hours", "විවෘත වේලාවන්"), value: "#hours" },
      { label: t("Talk to a person", "කෙනෙක් සමඟ කතා කරන්න"), value: "#person" },
    ];
    case "service": return s.services.filter((x) => x.online).map((x) => ({ label: serviceName(s, x.id, lang), value: `#service ${x.id}` }));
    case "date": return Array.from({ length: 14 }, (_, i) => addDays(today(), i))
      .filter((d) => slots(s, d, f.service!).length).slice(0, 6)
      .map((d) => ({ label: niceDate(d, lang), value: `#date ${d}` }));
    case "time": {
      const all = slots(s, f.date!, f.service!);
      const shown = all.length > 8 ? all.filter((_, i) => i % Math.ceil(all.length / 8) === 0) : all;
      return [...shown.map((x) => ({ label: clock(x.start), value: `#time ${x.start}` })), { label: t("Another day", "වෙනත් දවසක්"), value: "#days" }];
    }
    case "confirm": return [
      { label: t("Confirm booking", "තහවුරු කරන්න"), value: "#yes" },
      { label: t("Change time", "වේලාව වෙනස් කරන්න"), value: "#days" },
    ];
    default: return [{ label: t("Start again", "මුල සිට"), value: "#menu" }];
  }
}

export function respond(s: State, f: Flow, input: string, lang: Lang): BotTurn {
  const t = (en: string, si: string) => (lang === "si" ? si : en);
  const { open, close, closedDays } = s.settings;
  const [cmd, arg] = input.startsWith("#") ? input.split(" ") : ["", ""];
  const menu: Flow = { step: "menu" };

  const askDate = (service: string): BotTurn => ({
    text: t(`${serviceName(s, service, lang)}, ${lkr(serviceOf(s, service).price)}. Which day suits you?`, `${serviceName(s, service, lang)}, ${lkr(serviceOf(s, service).price)}. ඔබට හොඳ කුමන දවසද?`),
    flow: { ...f, step: "date", service },
  });
  const askTime = (service: string, date: string): BotTurn => {
    if (!slots(s, date, service).length) {
      const next = nextSlots(s, service, 1)[0];
      return { ...askDate(service), text: t(
        `Sorry, nothing is free ${niceDate(date).toLowerCase()}.${next ? ` The next free time is ${niceDate(next.date)} at ${clock(next.start)}.` : ""} Which day suits you?`,
        `සමාවන්න, ${niceDate(date, lang)} වේලාවන් නැත. වෙනත් දවසක් තෝරන්න.`) };
    }
    return { text: t(`These times are free for ${serviceName(s, service, lang)}, ${niceDate(date)}:`, `${serviceName(s, service, lang)}, ${niceDate(date, lang)}. නිදහස් වේලාවන්:`), flow: { ...f, step: "time", service, date } };
  };
  const hours = (): BotTurn => {
    const shut = closedDays.map((d) => t(dayNames[d], dayName(addDays("2026-01-04", d), "si"))).join(", ");
    return { flow: menu, text: t(
      `We're open from ${clock(open)} to ${clock(close)}${shut ? `, closed on ${shut}` : ", every day"}. You'll find us at ${s.settings.address}, ${s.settings.city}.`,
      `අපි ${clock(open)} සිට ${clock(close)} දක්වා විවෘතයි${shut ? `. ${shut} වසා ඇත` : ""}. ලිපිනය: ${s.settings.address}, ${s.settings.city}.`) };
  };
  const person = (sure: boolean): BotTurn => ({ flow: menu, handover: true, text: sure
    ? t("I'm not sure about that one, so I've passed your question to the salon. Someone will reply here.", "ඒ ගැන මට විශ්වාස නැහැ. ඔබේ ප්‍රශ්නය සැලෝන් එකට යොමු කළා. කෙනෙක් මෙතැනින්ම පිළිතුරු දෙයි.")
    : t("Sure. I've let the team know, and someone will reply here.", "හරි. අපේ කණ්ඩායමට දැනුම් දුන්නා. කෙනෙක් මෙතැනින්ම පිළිතුරු දෙයි.") });
  const prices = (): BotTurn => ({ flow: menu, text: t("Here are our prices:", "අපේ මිල ගණන් මෙන්න:"), rows: s.services.map((x) => [serviceName(s, x.id, lang), lkr(x.price)]) });

  if (cmd === "#menu") return { text: t("No problem. What would you like to do?", "කමක් නැහැ. මොකක්ද කරන්න ඕන?"), flow: menu };
  if (cmd === "#book") return { text: t("Of course! What shall we book for you?", "හරි! මොකක්ද වෙන් කරන්න ඕන?"), flow: { step: "service" } };
  if (cmd === "#prices") return prices();
  if (cmd === "#hours") return hours();
  if (cmd === "#person") return person(false);
  if (cmd === "#service") return askDate(arg);
  if (cmd === "#days") return askDate(f.service!);
  if (cmd === "#date") return askTime(f.service!, arg);
  if (cmd === "#time") {
    const slot = slots(s, f.date!, f.service!).find((x) => x.start === Number(arg));
    if (!slot) return askTime(f.service!, f.date!);
    return { text: t(`${clock(slot.start)} with ${staffOf(s, slot.staff).name}. What name shall I put it under?`, `${clock(slot.start)}, ${staffOf(s, slot.staff).name} සමඟ. ඔබේ නම කුමක්ද?`), flow: { ...f, step: "name", start: slot.start, staff: slot.staff } };
  }

  if (f.step === "name") {
    const name = input.trim().replace(/^(i'?m|my name is|this is)\s+/i, "").slice(0, 40);
    if (!/\p{L}{2}/u.test(name)) return { text: t("Please type your name.", "කරුණාකර ඔබේ නම type කරන්න."), flow: f };
    return { text: t(`Thanks, ${name.split(" ")[0]}. And your mobile number?`, `ස්තූතියි, ${name.split(" ")[0]}. ඔබේ දුරකථන අංකය?`), flow: { ...f, step: "phone", name } };
  }
  if (f.step === "phone" && !cmd) {
    if (!validPhone(input)) return { text: t("That number looks incomplete. Please type all 10 digits, like 077 555 0123.", "අංකය සම්පූර්ණ නැත. ඉලක්කම් 10ම type කරන්න."), flow: f };
    return {
      text: t("Great! Please check your appointment:", "හරි! ඔබේ appointment එක පරීක්ෂා කරන්න:"),
      rows: [[t("Service", "සේවාව"), serviceName(s, f.service!, lang)], [t("When", "වේලාව"), `${niceDate(f.date!, lang)}, ${clock(f.start!)}`], [t("With", "සමඟ"), staffOf(s, f.staff!).name], [t("Price", "මිල"), lkr(serviceOf(s, f.service!).price)]],
      flow: { ...f, step: "confirm", phone: digits(input) },
    };
  }
  if (f.step === "confirm" && (cmd === "#yes" || /^(yes|ok|confirm|ඔව්|හරි)/i.test(input))) {
    const staff = f.staff!;
    if (!isFree(s, f.date!, f.start!, serviceOf(s, f.service!).minutes, staff)) return askTime(f.service!, f.date!);
    return {
      text: t(`You're booked! See you ${niceDate(f.date!) === "Today" || niceDate(f.date!) === "Tomorrow" ? niceDate(f.date!).toLowerCase() : `on ${niceDate(f.date!)}`} at ${clock(f.start!)}. We'll send you a reminder.`, `වෙන් කළා! ${niceDate(f.date!, lang)} ${clock(f.start!)}ට හමුවෙමු. අපි reminder එකක් එවන්නම්.`),
      flow: menu,
      booking: { service: f.service!, date: f.date!, start: f.start!, staff, name: f.name!, phone: f.phone!, source: "WhatsApp", mine: true },
    };
  }

  // Free text
  if (/\b(dog|cat|pet)\b|බල්ල|පූස/i.test(input)) return person(true);
  const found = words.find(([id, re]) => re.test(input) && s.services.some((x) => x.id === id))?.[0]
    ?? s.services.find((x) => input.toLowerCase().includes(x.name.toLowerCase()))?.id;
  const date = findDate(input);
  const wantsPrice = /price|how much|cost|rate|කීය|මිල|ගාණ/i.test(input);
  if (found && !wantsPrice && serviceOf(s, found).online) return date ? askTime(found, date) : /book|appoint|free|time|want|need|වේලා|වෙන්|ඕන/i.test(input) ? askDate(found) : quote(found);
  if (found) return quote(found);
  if (wantsPrice) return prices();
  if (/open|close|hour|where|address|location|විවෘත|වහ|වසා|කොහෙ|ලිපිනය/i.test(input)) return hours();
  if (date && f.service) return askTime(f.service, date);
  if (/book|appoint|වෙන්|වේලා/i.test(input)) return { text: t("Of course! What shall we book for you?", "හරි! මොකක්ද වෙන් කරන්න ඕන?"), flow: { step: "service" } };
  if (/^\s*(hi|hello|hey|ayubowan|ආයුබෝ|හෙලෝ)/i.test(input)) return { text: t("Hello! How can I help?", "ආයුබෝවන්! කොහොමද උදව් කරන්නේ?"), flow: menu };
  if (/thank|ස්තූති/i.test(input)) return { text: t("You're welcome!", "සතුටුයි!"), flow: menu };
  return person(true);

  function quote(id: string): BotTurn {
    const x = serviceOf(s, id);
    return { text: t(`${x.name} is ${lkr(x.price)} and takes about ${x.minutes} minutes. Would you like to book it? Pick a day:`, `${x.nameSi}: ${lkr(x.price)}, මිනිත්තු ${x.minutes}ක් පමණ. වෙන් කරන්න දවසක් තෝරන්න:`), flow: { step: "date", service: id } };
  }
}
