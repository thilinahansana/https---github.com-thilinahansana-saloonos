/** The salon room behind the home page heading. Colours follow the theme. */
export function SalonScene() {
  const shelf = (y: number, items: [number, number, number, string][]) => (
    <g key={y}>
      {items.map(([x, w, h, c]) => (
        <g key={x}>
          <rect x={x} y={y - h} width={w} height={h} rx="5" fill={c} />
          <rect x={x + w * 0.62} y={y - h} width={w * 0.38} height={h} rx="5" fill="var(--dark)" opacity=".28" />
          <rect x={x + w * 0.3} y={y - h - 14} width={w * 0.4} height="15" rx="3" fill="#ffe3bd" />
          <rect x={x + 5} y={y - h * 0.62} width={w - 10} height={h * 0.28} fill="#fff" opacity=".75" />
        </g>
      ))}
      <path d={`M1330 ${y}h270v12h-270z`} fill="#ffcf8a" /><path d={`M1330 ${y + 12}h270v18h-255z`} fill="#0d0409" opacity=".35" />
    </g>
  );
  return (
    <svg className="scene" viewBox="0 0 1600 900" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="wall" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="var(--dark)" /><stop offset="1" stopColor="var(--dark2)" /></linearGradient>
        <linearGradient id="glass" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#fbd3b4" /><stop offset="1" stopColor="#c97f7c" /></linearGradient>
        <radialGradient id="lamp"><stop offset="0" stopColor="#ffdca6" stopOpacity=".6" /><stop offset="1" stopColor="#ffb27a" stopOpacity="0" /></radialGradient>
      </defs>
      <path fill="url(#wall)" d="M0 0h1600v900H0z" />
      <circle cx="1040" cy="400" r="480" fill="url(#lamp)" />
      {/* arched mirror */}
      <path d="M800 640V350a240 240 0 0 1 480 0v290z" fill="#ffd9a0" />
      <path d="M814 640V350a226 226 0 0 1 452 0v290z" fill="var(--dark2)" />
      <path d="M826 640V350a214 214 0 0 1 428 0v290z" fill="url(#glass)" />
      <path d="M1120 260h96v220h-96z" fill="#fff0d2" opacity=".6" /><path d="M1165 260h6v220h-6zM1120 366h96v6h-96z" fill="#b96f6c" opacity=".6" />
      <path d="M960 160L840 460v130l186-452z" fill="#fff" opacity=".2" /><path d="M1050 138L880 620h38l170-482z" fill="#fff" opacity=".13" />
      {/* lamps */}
      {[740, 1340].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i ? 100 : 130})`}><g className="sway">
          <circle cy="70" r="190" fill="url(#lamp)" />
          <path d="M-1.500-200h3V0h-3z" fill="#0d0409" />
          <path d="M-46 62C-46 20-22 0 0 0s46 20 46 62z" fill="var(--accent)" /><path d="M8 1c22 4 38 24 38 61H20C22 34 18 14 8 1z" fill="var(--deep)" />
          <ellipse cy="62" rx="46" ry="9" fill="#fff0d2" />
        </g></g>
      ))}
      {shelf(340, [[1352, 34, 74, "var(--accent)"], [1396, 26, 52, "var(--tint)"], [1430, 30, 88, "var(--lit)"], [1470, 38, 46, "#ffcf8a"], [1520, 28, 70, "var(--accent)"]])}
      {shelf(500, [[1356, 46, 40, "#ffcf8a"], [1412, 28, 78, "var(--lit)"], [1450, 28, 64, "var(--tint)"], [1496, 50, 36, "var(--accent)"]])}
      {/* floor */}
      <path d="M0 760h1600v140H0z" fill="var(--lit)" /><path d="M0 760h1600v8H0z" fill="#fff" opacity=".6" /><path d="M0 830h1600v70H0z" fill="var(--accent)" opacity=".22" />
      {/* station */}
      <path d="M770 640h540v26H770z" fill="#fff3e4" /><path d="M770 666h540v12H770z" fill="#d9a58a" />
      <path d="M800 678h20v90h-20zM1260 678h20v90h-20z" fill="#7d4a40" /><path d="M980 678h280v44H980z" fill="#f1d3bd" /><circle cx="1120" cy="700" r="5" fill="#7d4a40" />
      <g>
        <rect x="830" y="570" width="28" height="70" rx="5" fill="var(--accent)" /><rect x="838" y="552" width="12" height="20" rx="3" fill="var(--dark)" />
        <path d="M872 600h44v40h-44z" fill="#fff" /><path d="M880 604l-8-62M894 602V536M906 604l10-56" stroke="#7d4a40" strokeWidth="6" strokeLinecap="round" />
        <path d="M1190 640c0-20 8-32 22-32s22 12 22 32z" fill="var(--tint)" />
        <circle cx="1212" cy="584" r="22" fill="var(--lit)" /><circle cx="1194" cy="600" r="15" fill="var(--accent)" /><circle cx="1232" cy="600" r="15" fill="#fff" />
      </g>
      {/* chair */}
      <ellipse cx="1040" cy="846" rx="150" ry="16" fill="var(--dark)" opacity=".35" />
      <path d="M1026 760h28v66h-28z" fill="#b9a5ad" /><path d="M1044 760h10v66h-10z" fill="#7c6871" /><ellipse cx="1040" cy="832" rx="88" ry="14" fill="#d9ccd2" /><ellipse cx="1040" cy="829" rx="88" ry="11" fill="#f4edf0" />
      <path d="M950 500c0-34 24-52 90-52s90 18 90 52l-10 172H960z" fill="var(--accent)" /><path d="M1086 452c30 6 44 22 44 48l-10 172h-40z" fill="var(--deep)" />
      <path d="M976 508c0-20 18-30 64-30s64 10 64 30" fill="none" stroke="#fff" strokeOpacity=".4" strokeWidth="4" strokeLinecap="round" />
      <path d="M1040 500v150" stroke="var(--deep)" strokeWidth="3" />
      <path d="M906 610h34v96h-34zM1140 610h34v96h-34z" fill="var(--dark)" /><rect x="896" y="592" width="56" height="26" rx="13" fill="#fff3e4" /><rect x="1128" y="592" width="56" height="26" rx="13" fill="#fff3e4" />
      <rect x="922" y="672" width="236" height="64" rx="22" fill="var(--accent)" /><path d="M922 706h236v8a22 22 0 0 1-22 22H944a22 22 0 0 1-22-22z" fill="var(--deep)" /><path d="M960 736h160v26H960z" fill="var(--dark)" />
      {/* plant */}
      <g transform="translate(1490 826)">
        {[-62, -38, -14, 12, 36, 60].map((r, i) => (
          <g key={r} transform={`translate(0 -104) rotate(${r})`}>
            <path d="M0 0C-26-50-24-120 0-176 24-120 26-50 0 0z" fill={i % 2 ? "#3f7d5b" : "#2f6549"} /><path d="M0 0C6-60 6-120 0-176 24-120 26-50 0 0z" fill="#17402c" opacity=".55" />
          </g>
        ))}
        <path d="M-52-112H52L38 0h-76z" fill="#fff3e4" /><path d="M16-112h36L38 0H10z" fill="#d9b7a4" />
      </g>
    </svg>
  );
}
