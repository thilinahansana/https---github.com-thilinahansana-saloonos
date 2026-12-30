/** A salon street front at dusk. The sign carries the salon name. */
export function Storefront({ name }: { name: string }) {
  const label = name;
  return (
    <svg className="storefront" viewBox="0 0 900 760" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="dusk" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--dark)" /><stop offset="1" stopColor="#d9836f" /></linearGradient>
        <linearGradient id="inside" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffe6b8" /><stop offset="1" stopColor="#ffb98d" /></linearGradient>
      </defs>
      <path fill="url(#dusk)" d="M0 0h900v760H0z" />
      <path d="M0 330h90v-60h110v90h500v-120h90v70h110v400H0z" fill="var(--dark2)" opacity=".7" />
      <path d="M110 190h680v490H110z" fill="var(--tint)" /><path d="M700 190h90v490h-90z" fill="var(--lit)" opacity=".45" />
      <path d="M96 172h708v22H96z" fill="#fff1f6" /><path d="M96 194h708v8H96z" fill="#c57b9b" />
      {/* sign */}
      <rect x="180" y="216" width="540" height="84" rx="8" fill="var(--dark)" />
      <text x="450" y="276" textAnchor="middle" textLength={label.length > 20 ? 490 : undefined} lengthAdjust="spacingAndGlyphs" fill="var(--lit)" fontSize={label.length > 14 ? 42 : 56} style={{ fontFamily: "var(--f-display), var(--f-si), sans-serif", fontWeight: 700 }}>{label}</text>
      {/* window */}
      <path d="M150 370h370v240H150z" fill="var(--dark)" /><path d="M162 370h346v228H162z" fill="url(#inside)" />
      <path d="M200 598V470a45 45 0 0 1 90 0v128zM370 598V470a45 45 0 0 1 90 0v128z" fill="#fff6e6" /><path d="M208 598V472a37 37 0 0 1 74 0v126zM378 598V472a37 37 0 0 1 74 0v126z" fill="#e79aa8" />
      {[245, 415].map((x) => (
        <g key={x} transform={`translate(${x} 598)`}>
          <path d="M-26-88h52v50h-52z" fill="var(--accent)" /><path d="M-38-42h76v18h-76z" fill="var(--deep)" /><path d="M-4-24h8V0h-8zM-24-5h48v5h-48z" fill="var(--dark)" />
        </g>
      ))}
      <path d="M170 380l90-0-110 210h-0z" fill="#fff" opacity=".18" />
      {/* door */}
      <path d="M560 370h140v310H560z" fill="var(--dark)" /><path d="M574 384h112v230H574z" fill="url(#inside)" /><path d="M668 500h7v60h-7z" fill="#ffcf8a" />
      <path d="M630 414v26" stroke="var(--dark)" strokeWidth="2" /><rect x="594" y="438" width="72" height="34" rx="5" fill="#fff" />
      <text x="630" y="462" textAnchor="middle" fontSize="20" fontWeight="700" fill="var(--accent)" style={{ fontFamily: "var(--f-display)" }}>Open</text>
      {/* awning */}
      {Array.from({ length: 12 }, (_, i) => {
        const x = 130 + i * 53.33;
        return <path key={i} d={`M${x + (6 - i) * 2} 318h${51.33}L${x + 53.33} 384a26.660 20 0 0 1-53.330 0z`} fill={i % 2 ? "#fff1f6" : "var(--accent)"} />;
      })}
      <path d="M130 384h640v26H130z" fill="var(--dark)" opacity=".16" />
      {/* pavement and planters */}
      <path d="M0 680h900v80H0z" fill="var(--dark2)" /><path d="M0 680h900v8H0z" fill="#8d4577" /><path d="M560 680h140l50 80H500z" fill="#ffcf8a" opacity=".25" />
      {[70, 830].map((x) => (
        <g key={x} transform={`translate(${x} 700)`}>
          <circle cy="-120" r="46" fill="#2f6549" /><circle cx="14" cy="-112" r="34" fill="#214a35" /><circle cx="-16" cy="-138" r="9" fill="var(--lit)" /><circle cx="14" cy="-116" r="8" fill="var(--lit)" /><circle cx="-12" cy="-100" r="7" fill="var(--tint)" />
          <path d="M-34-78h68L24 0h-48z" fill="#fff1f6" /><path d="M10-78h24L24 0H6z" fill="#cf93ae" />
        </g>
      ))}
    </svg>
  );
}
