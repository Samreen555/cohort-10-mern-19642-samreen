import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user } = useAuth();
  return (
    <header className="nav">
      <Link to="/" className="brand">Notes</Link>
      {user && <Link to="/profile" className="nav-user">{user.name}</Link>}
    </header>
  );
}
