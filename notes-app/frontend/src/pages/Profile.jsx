import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchNotes } from '../api/notes';
import Logo from '../components/Logo';
import Avatar from '../components/dashboard/Avatar';
import Icon from '../components/dashboard/Icon';
import '../styles/profile.css';

const formatDate = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? '—'
    : d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
};

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let alive = true;
    fetchNotes()
      .then((list) => {
        if (!alive) return;
        const live = list.filter((n) => !n.deleted_at);
        setStats({
          notes: live.filter((n) => !n.is_archived).length,
          favorites: live.filter((n) => n.is_favorite && !n.is_archived).length,
          archived: live.filter((n) => n.is_archived).length,
        });
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const tiles = [['Notes', stats?.notes], ['Favorites', stats?.favorites], ['Archived', stats?.archived]];

  return (
    <div className="me-shell">
      <header className="me-top">
        <Logo />
        <Link to="/" className="me-back"><Icon name="chevron" size={18} /> Back to notes</Link>
      </header>

      <main className="me-card">
        <div className="me-banner" aria-hidden="true">
          <svg viewBox="0 0 560 120" preserveAspectRatio="xMidYMid slice">
            <circle cx="470" cy="38" r="34" fill="#FFC24B" />
            <circle cx="470" cy="38" r="52" fill="none" stroke="#FFC24B" strokeOpacity=".3" strokeDasharray="2 10" strokeLinecap="round" />
            <rect x="60" y="30" width="90" height="110" rx="12" fill="#7C6CFF" transform="rotate(-10 105 85)" />
            <rect x="110" y="26" width="90" height="110" rx="12" fill="#F6F4FB" transform="rotate(6 155 81)" />
            <rect x="124" y="46" width="42" height="7" rx="3.5" fill="#1E1B4B" transform="rotate(6 155 81)" />
            <rect x="124" y="62" width="58" height="5" rx="2.5" fill="#D9D4EE" transform="rotate(6 155 81)" />
            <circle cx="330" cy="86" r="5" fill="#FF7A6B" />
            <circle cx="40" cy="96" r="4" fill="#7C6CFF" />
          </svg>
        </div>

        <div className="me-avatar"><Avatar name={user.name} size={96} /></div>
        <h1 className="me-name">{user.name}</h1>
        <p className="me-email">{user.email}</p>

        <ul className="me-stats" aria-label="Your notes at a glance">
          {tiles.map(([label, value], i) => (
            <li key={label} style={{ '--i': i }}>
              <strong>{value ?? '–'}</strong>
              <span>{label}</span>
            </li>
          ))}
        </ul>

        <dl className="me-details">
          <dt>Name</dt><dd>{user.name}</dd>
          <dt>Email</dt><dd>{user.email}</dd>
          <dt>Member since</dt><dd>{formatDate(user.created_at)}</dd>
        </dl>

        <button type="button" className="me-logout" onClick={handleLogout}>
          <Icon name="logout" size={18} /> Log out
        </button>
      </main>
    </div>
  );
}
