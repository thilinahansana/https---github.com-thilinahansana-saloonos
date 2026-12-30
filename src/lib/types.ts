export type Status = "booked" | "confirmed" | "arrived" | "paid" | "cancelled" | "noshow";
export type Source = "Website" | "WhatsApp" | "Front desk";
export type Payment = "Cash" | "Card" | "Bank transfer";
export type Lang = "en" | "si";
export type ThemeId = "rose" | "coral" | "emerald" | "blue";

export interface Settings {
  name: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  city: string;
  /** Minutes after midnight. */
  open: number;
  close: number;
  /** 0 is Sunday. */
  closedDays: number[];
  theme: ThemeId;
  autoReply: boolean;
  dayBefore: boolean;
  twoHours: boolean;
  dayBeforeText: string;
  twoHoursText: string;
}

export interface Service {
  id: string;
  name: string;
  nameSi: string;
  category: string;
  minutes: number;
  price: number;
  staff: string[];
  online: boolean;
}

export interface Staff { id: string; name: string; role: string; roleSi: string; look: number }

export interface Client { id: string; name: string; phone: string; note: string; since: string }

export interface Appt {
  id: number;
  /** Local date, YYYY-MM-DD. */
  date: string;
  start: number;
  minutes: number;
  price: number;
  service: string;
  staff: string;
  client: string;
  status: Status;
  source: Source;
  note?: string;
  payment?: Payment;
  /** Made by a person using the demo, not by the sample data. */
  own?: boolean;
}

export interface Message { from: "client" | "bot" | "staff"; text: string; at: number; rows?: [string, string][] }

export interface Flow {
  step: "menu" | "service" | "date" | "time" | "name" | "phone" | "confirm";
  service?: string;
  date?: string;
  start?: number;
  staff?: string;
  name?: string;
  phone?: string;
}

export interface Thread {
  id: string;
  name: string;
  phone: string;
  client?: string;
  messages: Message[];
  unread: boolean;
  /** True while the assistant answers; false once a person has taken over. */
  bot: boolean;
  flow: Flow;
}

export interface State {
  version: number;
  seeded: string;
  nextId: number;
  signedIn: boolean;
  settings: Settings;
  services: Service[];
  staff: Staff[];
  clients: Client[];
  appts: Appt[];
  threads: Thread[];
  /** Reminders already sent, as "appointment:kind". */
  sent: string[];
  /** Bookings made from the website in this browser. */
  mine: number[];
  /** The visitor's details from their last booking, so they don't type them twice. */
  me?: { name: string; phone: string };
}
