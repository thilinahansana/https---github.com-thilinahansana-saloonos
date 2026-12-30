import type { ReactNode } from "react";

/** Drawn pictures of each treatment, on a 120 square with the floor at y=106. Colours follow the theme. */
const GOLD = "#f2b65c", CREAM = "#fff3e4", STEEL = "#c9bcc3";
const side = { fill: "var(--dark)", opacity: 0.22 };

const petals = (cx: number, cy: number, len: number, w: number, angles: number[], fill: string) =>
  angles.map((a) => <path key={a} transform={`translate(${cx} ${cy}) rotate(${a})`} d={`M0 0C${-w} ${-len * 0.35} ${-w} ${-len * 0.7} 0 ${-len} ${w} ${-len * 0.7} ${w} ${-len * 0.35} 0 0z`} fill={fill} />);

const art: Record<string, ReactNode> = {
  cut: <>
    <rect x="84" y="26" width="13" height="80" rx="4" fill={GOLD} /><path d="M97 34h11M97 42h11M97 50h11M97 58h11M97 66h11M97 74h11M97 82h11M97 90h11M97 98h11" stroke={GOLD} strokeWidth="4.500" strokeLinecap="round" />
    <path d="M36 78L62 14c7 16 4 36-8 58l-9 12z" fill="#f3ecef" /><path d="M58 78L32 14c-7 16-4 36 8 58l9 12z" fill={STEEL} />
    <circle cx="30" cy="92" r="11" fill="none" stroke="var(--accent)" strokeWidth="7" /><circle cx="64" cy="92" r="11" fill="none" stroke="var(--deep)" strokeWidth="7" /><circle cx="47" cy="66" r="3.500" fill="var(--dark)" />
  </>,
  gents: <>
    <g transform="rotate(10 60 60)"><path d="M42 20h36v14H42z" fill={STEEL} /><path d="M44 20v-8M50 20v-8M56 20v-8M62 20v-8M68 20v-8M74 20v-8" stroke="#a798a0" strokeWidth="3.500" />
      <path d="M38 34h44l-4 58c-1 10-7 14-18 14s-17-4-18-14z" fill="var(--dark)" /><path d="M68 34h14l-4 58c-1 8-4 12-10 13z" fill="#000" opacity=".3" /><rect x="53" y="48" width="14" height="26" rx="7" fill="var(--accent)" /><circle cx="60" cy="56" r="5" fill={CREAM} /></g>
  </>,
  treatment: <>
    <rect x="28" y="40" width="38" height="66" rx="7" fill="var(--accent)" /><path d="M54 40h5a7 7 0 0 1 7 7v52a7 7 0 0 1-7 7h-5z" {...side} /><path d="M33 62h28v24H33z" fill={CREAM} /><path d="M38 70h18M38 77h11" stroke="var(--deep)" strokeWidth="2.500" strokeLinecap="round" />
    <rect x="39" y="26" width="16" height="15" rx="3" fill={GOLD} /><path d="M47 26V16H32" stroke={GOLD} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <path d="M70 78h38v20a8 8 0 0 1-8 8H78a8 8 0 0 1-8-8z" fill="var(--lit)" /><path d="M96 78h12v20a8 8 0 0 1-8 8h-4z" {...side} /><rect x="67" y="67" width="44" height="13" rx="4" fill={CREAM} />
  </>,
  colour: <>
    <path d="M84 10l14 9-34 52-14-9z" fill="var(--dark)" /><path d="M64 71l-14-9-10 14 15 10z" fill={GOLD} /><path d="M40 76l15 10-7 9-14-9z" fill="var(--accent)" />
    <ellipse cx="60" cy="74" rx="44" ry="10" fill={CREAM} /><ellipse cx="60" cy="75" rx="37" ry="7" fill="var(--accent)" /><path d="M16 74c0 9 20 11 44 11s44-2 44-11c0 20-14 32-44 32S16 94 16 74z" fill="#fff" /><path d="M80 84c14-1 24-4 24-10 0 18-10 29-32 31 6-5 8-12 8-21z" {...side} />
    <path d="M64 71l-9 14-11-6 10-13z" fill={GOLD} />
  </>,
  facial: <>
    <circle cx="88" cy="40" r="19" fill="#5fa777" /><circle cx="88" cy="40" r="15" fill="#dff0cf" /><g fill="#b3d79c">{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="88" cy="32" rx="2.300" ry="4.500" transform={`rotate(${a} 88 40)`} />)}</g>
    <path d="M18 62h72v30a14 14 0 0 1-14 14H32a14 14 0 0 1-14-14z" fill="var(--accent)" /><path d="M70 62h20v30a14 14 0 0 1-14 14h-6z" {...side} /><ellipse cx="54" cy="62" rx="36" ry="9" fill={CREAM} />
    <path d="M28 60c4-14 14-10 18-18 4-7 0-12 6-16 3 8 16 10 14 20 10 0 14 6 14 14-12 7-40 7-52 0z" fill="#fff" /><path d="M36 58c8-6 22-2 28-10" stroke="var(--tint)" strokeWidth="4" strokeLinecap="round" fill="none" />
    <path d="M32 80h30v12H32z" fill={CREAM} />
  </>,
  cleanup: <>
    <circle cx="28" cy="50" r="11" fill="#fff" /><circle cx="44" cy="34" r="7" fill="#fff" /><circle cx="24" cy="28" r="5" fill="#fff" /><path d="M22 47a7 7 0 0 1 5-4" stroke="var(--lit)" strokeWidth="2.500" strokeLinecap="round" fill="none" />
    <rect x="54" y="46" width="44" height="60" rx="12" fill="var(--lit)" /><path d="M84 46h2a12 12 0 0 1 12 12v36a12 12 0 0 1-12 12h-2z" {...side} /><circle cx="74" cy="76" r="13" fill="#fff" /><path d="M74 68c6 6 7 9 7 11a7 7 0 0 1-14 0c0-2 1-5 7-11z" fill="var(--accent)" />
    <rect x="68" y="32" width="16" height="15" rx="3" fill="var(--dark)" /><path d="M76 33V20H56v7" stroke="var(--dark)" strokeWidth="7" strokeLinejoin="round" fill="none" />
    <path d="M14 106c0-10 8-14 14-11 3-9 17-9 19 0 8-2 11 4 11 11z" fill="#fff" />
  </>,
  brows: <>
    <circle cx="60" cy="62" r="46" fill="#c58a63" /><path d="M24 46C40 26 74 24 98 44 76 36 50 36 24 46z" fill="#2c1a16" /><path d="M28 70c18 17 46 17 64 0" stroke="#2c1a16" strokeWidth="5" strokeLinecap="round" fill="none" />
    <path d="M38 80l-5 8M50 84l-3 9M62 85v10M74 83l3 9M85 78l6 7" stroke="#2c1a16" strokeWidth="3.500" strokeLinecap="round" /><path d="M28 64c18 13 46 13 64 0" stroke="var(--accent)" strokeWidth="5" opacity=".55" strokeLinecap="round" fill="none" />
    <path d="M4 8l54 26L110 6M58 34L30 4" stroke="#fff" strokeWidth="2.500" fill="none" />
  </>,
  manicure: <>
    <rect x="22" y="58" width="42" height="48" rx="11" fill="var(--accent)" /><path d="M50 58h3a11 11 0 0 1 11 11v26a11 11 0 0 1-11 11h-3z" {...side} /><path d="M30 70v20" stroke="#fff" strokeOpacity=".65" strokeWidth="5" strokeLinecap="round" /><path d="M34 14h18l3 40H31z" fill="var(--dark)" /><path d="M31 52h24v7H31z" fill={GOLD} />
    <rect x="70" y="72" width="34" height="34" rx="9" fill={GOLD} /><path d="M92 72h3a9 9 0 0 1 9 9v16a9 9 0 0 1-9 9h-3z" {...side} /><path d="M79 36h16l2 32H77z" fill="var(--dark)" /><path d="M77 66h20v7H77z" fill={CREAM} />
  </>,
  pedicure: <>
    <path d="M10 62h100l-9 36a11 11 0 0 1-11 8H30a11 11 0 0 1-11-8z" fill="#fff" /><path d="M88 62h22l-9 36a11 11 0 0 1-11 8h-8z" {...side} /><ellipse cx="60" cy="62" rx="50" ry="12" fill={CREAM} /><ellipse cx="60" cy="63" rx="43" ry="8.500" fill="#a9dbe2" />
    <g fill="var(--accent)"><ellipse cx="38" cy="62" rx="7" ry="3" /><ellipse cx="72" cy="66" rx="6" ry="2.600" /></g><g fill="var(--lit)"><ellipse cx="54" cy="66" rx="7" ry="3" /><ellipse cx="86" cy="61" rx="6" ry="2.600" /></g>
    <g>{petals(60, 60, 30, 9, [-62, 62], "var(--lit)")}{petals(60, 60, 34, 10, [-32, 32], "var(--accent)")}{petals(60, 60, 38, 11, [0], "var(--lit)")}</g>
    <path d="M44 86h32" stroke="var(--lit)" strokeWidth="5" strokeLinecap="round" />
  </>,
  gel: <>
    {([[-52, "var(--deep)"], [-26, GOLD], [0, "var(--accent)"], [26, "var(--lit)"], [52, "var(--dark)"]] as const).map(([a, c]) => (
      <g key={a} transform={`rotate(${a} 60 112)`}><path d="M57 70h6v42h-6z" fill={CREAM} /><path d="M47 74V38c0-16 6-24 13-24s13 8 13 24v36c-8 5-18 5-26 0z" fill={c} /><path d="M53 58V36c0-7 2-11 5-13" stroke="#fff" strokeOpacity=".6" strokeWidth="3.500" strokeLinecap="round" fill="none" /></g>
    ))}
    <circle cx="60" cy="102" r="7" fill={GOLD} />
  </>,
  bridal: <>
    {petals(60, 92, 56, 15, [-78, 78], "var(--lit)")}{petals(60, 92, 66, 17, [-50, 50], "var(--accent)")}{petals(60, 92, 76, 18, [-24, 24], "var(--lit)")}{petals(60, 92, 80, 18, [0], "#fff")}{petals(60, 94, 48, 13, [-38, 38], "#fff")}{petals(60, 96, 48, 14, [-13, 13], "var(--tint)")}
    <path d="M40 90c8 16 32 16 40 0-10 5-30 5-40 0z" fill="#3f7d5b" />{[-26, -13, 0, 13, 26].map((x) => <circle key={x} cx={60 + x} cy={101 + (26 - Math.abs(x)) / 6} r="3.600" fill={GOLD} />)}
  </>,
  party: <>
    <circle cx="80" cy="42" r="30" fill="var(--dark)" /><circle cx="80" cy="42" r="24" fill="#f7d3c1" /><path d="M66 50l24-26M76 56l22-23" stroke="#fff" strokeOpacity=".75" strokeWidth="5" strokeLinecap="round" /><path d="M50 76h60v12a14 14 0 0 1-14 14H64a14 14 0 0 1-14-14z" fill="var(--dark)" /><ellipse cx="80" cy="77" rx="30" ry="6" fill="var(--lit)" />
    <path d="M22 46c0-14 8-20 20-26v36H22z" fill="var(--accent)" /><path d="M35 24l7-4v36h-7z" fill="var(--deep)" /><path d="M20 54h24v16H20z" fill={GOLD} /><rect x="16" y="68" width="32" height="38" rx="4" fill="var(--deep)" /><path d="M38 68h6a4 4 0 0 1 4 4v30a4 4 0 0 1-4 4h-6z" {...side} />
  </>,
  saree: <>
    {([[88, "var(--deep)"], [70, GOLD], [52, "var(--accent)"]] as const).map(([y, c], i) => (
      <g key={y}><path d={`M20 ${y}h88v18H20a9 9 0 0 1 0-18z`} fill={c} /><path d={`M20 ${y + 6}h88v6H20a3 3 0 0 1 0-6z`} fill={i === 1 ? "var(--lit)" : GOLD} /><path d={`M96 ${y}h12v18H96z`} {...side} /></g>
    ))}
    <path d="M16 52c0-16 10-26 26-26h50c10 0 16 8 16 18v8z" fill="var(--lit)" /><path d="M42 26h22l22 64-24 6z" fill="var(--accent)" /><path d="M83 81l3 9-24 6-2-8z" fill={GOLD} />
    <path d="M65 96l2 9M71 95l2 9M77 93l2 9M83 91l3 9" stroke={GOLD} strokeWidth="2.500" strokeLinecap="round" /><g fill={GOLD}><circle cx="58" cy="42" r="3" /><circle cx="63" cy="57" r="3" /><circle cx="68" cy="72" r="3" /></g><path d="M74 36h22M80 44h20" stroke="#fff" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round" />
  </>,
};
const byCategory: Record<string, string> = { Hair: "treatment", Skin: "facial", Nails: "manicure", "Bridal and events": "bridal" };
const grounds: Record<string, string> = { Hair: "var(--tint)", Skin: "#d3e9dc", Nails: "#ffe0b3", "Bridal and events": "#e3d6f5" };

/** Services added later have no picture of their own, so they borrow their category's. */
export function Art({ id, category }: { id: string; category: string }) {
  return <svg className="art" viewBox="0 0 120 120" aria-hidden="true">{art[id] ?? art[byCategory[category] ?? "treatment"]}</svg>;
}
export const ground = (category: string) => ({ background: grounds[category] ?? "var(--tint)" });
