import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Profile from '../pages/Profile';
import Navbar from '../components/Navbar';
import * as notesApi from '../api/notes';
import { useAuth } from '../context/AuthContext';

jest.mock('../context/AuthContext');
jest.mock('../api/notes');
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({ ...jest.requireActual('react-router-dom'), useNavigate: () => mockNavigate }));

const user = { name: 'Sam', email: 's@s.com', created_at: '2026-01-05T00:00:00Z' };

describe('Profile page', () => {
  beforeEach(() => jest.clearAllMocks());

  it('shows user details and note stats, then logs out', async () => {
    const logout = jest.fn().mockResolvedValue();
    useAuth.mockReturnValue({ user, logout });
    notesApi.fetchNotes.mockResolvedValue([
      { id: 1, is_favorite: true, is_archived: false, deleted_at: null },
      { id: 2, is_favorite: false, is_archived: false, deleted_at: null },
      { id: 3, is_favorite: false, is_archived: true, deleted_at: null },
      { id: 4, is_favorite: true, is_archived: false, deleted_at: '2026-12-01' },
    ]);
    render(<MemoryRouter><Profile /></MemoryRouter>);
    expect(screen.getAllByText('s@s.com').length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: /Back to notes/ })).toHaveAttribute('href', '/');
    const stats = await screen.findByLabelText('Your notes at a glance');
    expect(stats).toHaveTextContent('2Notes');
    expect(stats).toHaveTextContent('1Favorites');
    expect(stats).toHaveTextContent('1Archived');
    await userEvent.click(screen.getByRole('button', { name: /Log out/ }));
    expect(logout).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });

  it('still renders when the stats request fails', async () => {
    useAuth.mockReturnValue({ user, logout: jest.fn() });
    notesApi.fetchNotes.mockRejectedValue(new Error('offline'));
    render(<MemoryRouter><Profile /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: 'Sam' })).toBeInTheDocument();
    expect(screen.getAllByText('–')).toHaveLength(3);
  });
});

describe('Navbar', () => {
  it('shows the user name when signed in', () => {
    useAuth.mockReturnValue({ user: { name: 'Sam' } });
    render(<MemoryRouter><Navbar /></MemoryRouter>);
    expect(screen.getByText('Sam')).toBeInTheDocument();
  });
});
