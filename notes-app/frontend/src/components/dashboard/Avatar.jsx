import { DOT_COLORS, hashString } from '../../utils/format';

/** A little character generated from the user's name, so every account looks different. */
export default function Avatar({ name = '', size = 38 }) {
  const h = hashString(name.trim().toLowerCase() || 'notes');
  const bg = DOT_COLORS[h % DOT_COLORS.length];
  const hair = (h >> 3) % 3;
  const mouth = (h >> 5) % 3;
  const ink = '#1E1B4B';

  return (
    <svg width={size} height={size} viewBox="0 0 40 40" role="img" aria-label={`Avatar for ${name || 'you'}`}>
      <rect width="40" height="40" rx="12" fill={bg} />
      {hair === 1 && (<><circle cx="11.5" cy="14" r="5" fill={ink} /><circle cx="28.5" cy="14" r="5" fill={ink} /></>)}
      <circle cx="20" cy="23" r="10" fill="#F6F4FB" />
      {hair === 0 && <path d="M9.5 21a10.5 10.5 0 0 1 21 0z" fill={ink} />}
      {hair === 2 && <path d="M10 20c1-8 19-8 20 0-5-3.4-15-3.4-20 0z" fill={ink} />}
      <circle cx="16.4" cy="23.5" r="1.5" fill={ink} />
      <circle cx="23.6" cy="23.5" r="1.5" fill={ink} />
      {mouth === 0 && <path d="M16 27.5q4 3.6 8 0" fill="none" stroke={ink} strokeWidth="1.7" strokeLinecap="round" />}
      {mouth === 1 && <path d="M17 28.5h6" fill="none" stroke={ink} strokeWidth="1.7" strokeLinecap="round" />}
      {mouth === 2 && <ellipse cx="20" cy="28.3" rx="2.4" ry="1.9" fill={ink} />}
      <circle cx="13.2" cy="27" r="1.6" fill="#FF7A6B" opacity=".45" />
      <circle cx="26.8" cy="27" r="1.6" fill="#FF7A6B" opacity=".45" />
    </svg>
  );
}
