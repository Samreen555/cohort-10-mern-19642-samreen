const Sparkle = ({ x, y, s = 1, delay = 0 }) => (
  <path
    className="sparkle"
    style={{ animationDelay: `${delay}s` }}
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M0 -10 C1 -3 3 -1 10 0 C3 1 1 3 0 10 C-1 3 -3 1 -10 0 C-3 -1 -1 -3 0 -10Z"
    fill="#FFC24B"
  />
);

export default function AuthArt() {
  return (
    <svg className="art" viewBox="0 0 480 500" role="img" aria-label="Notes cards stacked together while a pen writes a line">
      <circle cx="372" cy="104" r="64" fill="#FFC24B" />
      <circle cx="372" cy="104" r="96" fill="none" stroke="#FFC24B" strokeOpacity=".3" strokeWidth="2" strokeDasharray="2 12" strokeLinecap="round" />

      <g className="float float--3">
        <rect x="84" y="176" width="250" height="290" rx="20" fill="#3A34A3" transform="rotate(-9 209 321)" />
      </g>
      <g className="float float--2">
        <rect x="112" y="162" width="250" height="290" rx="20" fill="#7C6CFF" transform="rotate(6 237 307)" />
      </g>

      <g className="float float--1">
        <rect x="100" y="140" width="262" height="312" rx="20" fill="#F6F4FB" />
        <path d="M312 140v52l20-14 20 14v-52z" fill="#FF7A6B" />
        <rect x="126" y="172" width="120" height="14" rx="7" fill="#1E1B4B" />
        <rect x="126" y="204" width="190" height="9" rx="4.5" fill="#D9D4EE" />
        <rect x="126" y="226" width="150" height="9" rx="4.5" fill="#D9D4EE" />
        <rect x="126" y="260" width="18" height="18" rx="5" fill="#5B4BFF" />
        <path d="M130 269l4 4 7-8" fill="none" stroke="#F6F4FB" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="154" y="264" width="110" height="9" rx="4.5" fill="#D9D4EE" />
        <rect x="126" y="292" width="18" height="18" rx="5" fill="none" stroke="#5B4BFF" strokeWidth="2.2" />
        <rect x="154" y="296" width="140" height="9" rx="4.5" fill="#D9D4EE" />
        <path className="scribble" pathLength="1" d="M126 372c18-26 36 26 54 0s36 26 54 0 36 26 54 0" fill="none" stroke="#FF7A6B" strokeWidth="5" strokeLinecap="round" />
        <g className="pen">
          <g transform="translate(300 376) rotate(-40)">
            <rect x="0" y="-9" width="130" height="18" rx="9" fill="#FFC24B" />
            <rect x="14" y="-9" width="10" height="18" fill="#1E1B4B" opacity=".25" />
            <path d="M0 -9L-28 0L0 9Z" fill="#F6F4FB" />
            <path d="M-28 0l8-2.4v4.8z" fill="#1E1B4B" />
          </g>
        </g>
      </g>

      <Sparkle x={62} y={120} s={1.2} />
      <Sparkle x={424} y={290} s={0.9} delay={0.8} />
      <Sparkle x={390} y={430} s={1.4} delay={1.6} />
      <circle cx="58" cy="380" r="5" fill="#7C6CFF" />
      <circle cx="432" cy="204" r="4" fill="#FF7A6B" />
    </svg>
  );
}
