import { Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import NoteEditorPage from './pages/NoteEditorPage';
import Profile from './pages/Profile';

const NO_NAVBAR = ['/', '/login', '/signup', '/profile'];
const guard = (el) => <ProtectedRoute>{el}</ProtectedRoute>;

export default function App() {
  const { pathname } = useLocation();
  return (
    <>
      {!NO_NAVBAR.includes(pathname) && <Navbar />}
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/" element={guard(<Dashboard />)} />
        <Route path="/notes/new" element={guard(<NoteEditorPage />)} />
        <Route path="/notes/:id" element={guard(<NoteEditorPage />)} />
        <Route path="/profile" element={guard(<Profile />)} />
      </Routes>
    </>
  );
}
