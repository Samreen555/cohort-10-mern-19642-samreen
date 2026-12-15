import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Profile from '../pages/Profile';
import Navbar from '../components/Navbar';
import NoteCard from '../components/NoteCard';
import { useAuth } from '../context/AuthContext';

jest.mock('../context/AuthContext');
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({ ...jest.requireActual('react-router-dom'), useNavigate: () => mockNavigate }));

describe('Profile, Navbar, NoteCard', () => {
  it('shows user details and logs out', async () => {
    const logout = jest.fn().mockResolvedValue();
    useAuth.mockReturnValue({ user: { name: 'Sam', email: 's@s.com', created_at: '2026-01-01' }, logout });
    render(<MemoryRouter><Profile /></MemoryRouter>);
    expect(screen.getByText('s@s.com')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Log out' }));
    expect(logout).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });

  it('navbar shows the user name when signed in', () => {
    useAuth.mockReturnValue({ user: { name: 'Sam' } });
    render(<MemoryRouter><Navbar /></MemoryRouter>);
    expect(screen.getByText('Sam')).toBeInTheDocument();
  });

  it('note card truncates long previews and calls onDelete', async () => {
    const onDelete = jest.fn();
    const note = { id: 1, title: 'T', content: `<p>${'a'.repeat(200)}</p>`, updated_at: '2026-01-01' };
    render(<MemoryRouter><NoteCard note={note} onDelete={onDelete} /></MemoryRouter>);
    expect(screen.getByText(/…$/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Delete note' }));
    expect(onDelete).toHaveBeenCalledWith(note);
  });
});
