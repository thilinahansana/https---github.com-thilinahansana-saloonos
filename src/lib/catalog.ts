import type { Lang, Service, State } from "./types";

/** Words people use for what they need, beyond the service's own name. */
const words: Record<string, string> = {
  cut: "trim layers bob fringe split ends short long women ladies blowdry කපන්න",
  gents: "men man boys beard fade trim short shave පිරිමි කපන්න",
  treatment: "dry damaged frizzy hair fall dandruff keratin oil spa repair straightening ට්‍රීට්මන්ට් වියළි හිසකෙස්",
  colour: "color dye highlights grey gray balayage roots පාට සුදු කෙස්",
  facial: "face glow dull skin relax pimples acne wedding මුහුණ",
  cleanup: "face blackheads oily pimples acne pores cleanup මුහුණ",
  brows: "eyebrows shape thread upper lip face ඇහිබැම",
  manicure: "hands nails polish cuticles අත් නියපොතු",
  pedicure: "feet foot heels cracked nails polish පාද කකුල්",
  gel: "nails long lasting polish extensions acrylic නියපොතු",
  bridal: "bride wedding homecoming engagement kandyan මනමාලි විවාහ මගුල්",
  party: "wedding guest function event night out photo makeup dinner උත්සව පාටි",
  saree: "sari wedding guest office function drape osariya සාරි ඔසරිය",
};

/** Finds services by name or need: "wedding", "dry hair", "beard". */
export function findServices(list: Service[], query: string) {
  const terms = query.toLowerCase().split(/[\s,]+/).filter((w) => w && !["for", "my", "a", "the", "and", "to", "need", "want", "i"].includes(w));
  if (!terms.length) return list;
  return list
    .map((v) => {
      const name = `${v.name} ${v.nameSi}`.toLowerCase();
      const all = `${name} ${v.category.toLowerCase()} ${words[v.id] ?? ""}`;
      return { v, hits: terms.filter((w) => all.includes(w)).length, score: terms.reduce((n, w) => n + (name.includes(w) ? 3 : all.includes(w) ? 1 : 0), 0) };
    })
    .filter((x) => x.hits === terms.length)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.v);
}

export interface Occasion { id: string; en: string; si: string; services: string[] }
/** Sets of services that suit an occasion, done one after the other in a single visit. */
export const occasions: Occasion[] = [
  { id: "wedding", en: "I'm a wedding guest", si: "මගුල් ගෙදරකට", services: ["brows", "party", "saree"] },
  { id: "photo", en: "I have a big day at work", si: "වැඩට ලස්සනට යන්න", services: ["cut", "brows", "manicure"] },
  { id: "rest", en: "I need a break", si: "ටිකක් විවේක ගන්න", services: ["facial", "pedicure"] },
  { id: "hair", en: "My hair needs help", si: "කොණ්ඩය හදාගන්න", services: ["treatment", "cut"] },
];
export const usable = (s: State, o: Occasion) => o.services.every((id) => s.services.some((v) => v.id === id && v.online));
export const occasionName = (o: Occasion, lang: Lang) => (lang === "si" ? o.si : o.en);
export const length = (min: number, lang: Lang = "en") => {
  const h = Math.floor(min / 60), m = min % 60;
  return lang === "si" ? [h && `පැය ${h}`, m && `මිනි. ${m}`].filter(Boolean).join(" ") : [h && `${h} hr`, m && `${m} min`].filter(Boolean).join(" ");
};
