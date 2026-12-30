import type { Lang } from "./types";

const pad = (n: number) => String(n).padStart(2, "0");
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => iso(new Date());
export const toDate = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (s: string, n: number) => {
  const d = toDate(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};
export const weekday = (s: string) => toDate(s).getDay();
export const nowMinutes = () => {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
};
export const clock = (min: number) => {
  const h = Math.floor(min / 60);
  return `${h % 12 || 12}:${pad(min % 60)} ${h < 12 ? "AM" : "PM"}`;
};

export const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const daysSi = ["ඉරිදා", "සඳුදා", "අඟහරුවාදා", "බදාදා", "බ්‍රහස්පතින්දා", "සිකුරාදා", "සෙනසුරාදා"];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const monthsSi = ["ජන", "පෙබ", "මාර්", "අප්‍රේ", "මැයි", "ජූනි", "ජූලි", "අගෝ", "සැප්", "ඔක්", "නොවැ", "දෙසැ"];

export const dayName = (s: string, lang: Lang = "en") => (lang === "si" ? daysSi : dayNames)[weekday(s)];
export const shortDate = (s: string, lang: Lang = "en") => {
  const d = toDate(s);
  return `${d.getDate()} ${(lang === "si" ? monthsSi : months)[d.getMonth()]}`;
};
/** "Today", "Tomorrow" or "Saturday 2 Jan". */
export function niceDate(s: string, lang: Lang = "en") {
  const t = today();
  if (s === t) return lang === "si" ? "අද" : "Today";
  if (s === addDays(t, 1)) return lang === "si" ? "හෙට" : "Tomorrow";
  return `${dayName(s, lang)} ${shortDate(s, lang)}`;
}
export const lkr = (n: number) => `LKR ${Math.round(n).toLocaleString("en-US")}`;
export const timeOf = (at: number) => {
  const d = new Date(at);
  return `${iso(d) === today() ? "" : `${shortDate(iso(d))}, `}${clock(d.getHours() * 60 + d.getMinutes())}`;
};
