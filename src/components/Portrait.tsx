const looks = [
  { skin: "#b97752", hair: "#24130f", back: "M50 28c-26 0-32 22-30 46 1 14-4 20-6 26h72c-2-6-7-12-6-26 2-24-4-46-30-46z", bg: "var(--tint)" },
  { skin: "#9c6140", hair: "#2c1a16", back: "M50 26c-22 0-27 17-24 33 5 9 43 9 48 0 3-16-2-33-24-33zM50 6a14 14 0 1 1 0 28 14 14 0 0 1 0-28z", bg: "#ffe0b3" },
  { skin: "#8d5638", hair: "#1c1110", back: "", bg: "#e3d3f3" },
  { skin: "#c58a63", hair: "#43241a", back: "M50 28c-24 0-29 18-28 38 0 8 3 14 8 16h40c5-2 8-8 8-16 1-20-4-38-28-38z", bg: "#cfe6da" },
];

/** Simple drawn portrait, so the demo needs no photos of real people. */
export function Portrait({ look }: { look: number }) {
  const p = looks[look % looks.length];
  return (
    <svg className="portrait" viewBox="0 0 100 110" aria-hidden="true">
      <path d="M0 0h100v110H0z" fill={p.bg} />
      <path d={p.back} fill={p.hair} />
      <path d="M42 66h16v20H42z" fill={p.skin} /><path d="M42 74c4 5 12 5 16 0v5c-4 4-12 4-16 0z" fill="#000" opacity=".18" />
      <path d="M12 110c0-20 14-28 30-29 4 5 12 5 16 0 16 1 30 9 30 29z" fill="var(--dark)" /><path d="M34 110V90l6-8M66 110V90l-6-8" stroke="var(--lit)" strokeWidth="3" fill="none" />
      <path d="M33 48c0-14 7-20 17-20s17 6 17 20-7 25-17 25-17-11-17-25z" fill={p.skin} />
      {look % 4 === 2
        ? <><path d="M31 48c-3-20 7-27 20-27 14 0 21 8 18 27l-4-12c-9 2-22 2-30-1z" fill={p.hair} /><path d="M34 56c1 12 8 18 16 18s15-6 16-18c-3 5-6 6-9 6H43c-3 0-6-1-9-6z" fill={p.hair} /></>
        : <path d="M32 50c-2-20 7-26 18-26s20 6 18 26c-3-8-9-14-22-15-4 6-10 8-14 15z" fill={p.hair} />}
      <path d="M41 50h5M54 50h5" stroke="#1d0f0c" strokeWidth="2.400" strokeLinecap="round" /><path d="M45 63c3 3 7 3 10 0" stroke={look % 4 === 2 ? "#f1cdb8" : "#8e2f3d"} strokeWidth="2.400" strokeLinecap="round" fill="none" />
    </svg>
  );
}
