import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Avatar from './Avatar';
import Icon from './Icon';

export default function ProfileMenu({ onExport, onImport }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const root = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (!root.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="profile" ref={root}>
      <button type="button" className="avatar-btn" aria-label="Account menu" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Avatar name={user.name} />
      </button>
      {open && (
        <div className="menu" role="menu">
          <div className="menu-head">
            <Avatar name={user.name} size={44} />
            <div>
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </div>
          </div>
          <Link to="/profile" role="menuitem" className="menu-item"><Icon name="user" size={18} /> Profile</Link>
          <button type="button" role="menuitem" className="menu-item" onClick={() => { setOpen(false); onExport(); }}><Icon name="download" size={18} /> Export notes</button>
          <button type="button" role="menuitem" className="menu-item" onClick={() => { setOpen(false); onImport(); }}><Icon name="upload" size={18} /> Import notes</button>
          <button type="button" role="menuitem" className="menu-item" onClick={handleLogout}><Icon name="logout" size={18} /> Log out</button>
        </div>
      )}
    </div>
  );
}
