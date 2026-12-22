import '../styles/brand.css';

export default function Logo({ size = 40, onDark = false }) {
  return (
    <span className={`logo${onDark ? ' logo--dark' : ''}`}>
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
        <rect width="40" height="40" rx="11" fill="#5B4BFF" />
        <path d="M12 8h12l7 7v17a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z" fill="#F6F4FB" />
        <path d="M24 8v5a2 2 0 0 0 2 2h5z" fill="#C9C3E8" />
        <path d="M15 21h10M15 26.5h6" stroke="#5B4BFF" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="29" cy="29.5" r="5.5" fill="#FFC24B" />
        <path d="M27 29.5l1.6 1.6 2.6-3.2" fill="none" stroke="#1E1B4B" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="logo-word">Notes</span>
    </span>
  );
}
