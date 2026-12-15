import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from '../context/AuthContext';
import api, { getToken } from '../api/client';

jest.mock('../api/client', () => {
  const store = {};
  return {
    __esModule: true,
    default: { get: jest.fn(), post: jest.fn() },
    getToken: jest.fn(() => store.t || null),
    setToken: jest.fn((t) => { store.t = t; }),
    clearToken: jest.fn(() => { delete store.t; }),
  };
});

function Probe() {
  const { user, loading, login, logout } = useAuth();
  if (loading) return <p>loading</p>;
  return (
    <div>
      <p>{user ? `hi ${user.name}` : 'anon'}</p>
      <button onClick={() => login('a@a.com', 'secret1')}>login</button>
      <button onClick={logout}>logout</button>
    </div>
  );
}

describe('AuthContext', () => {
  it('logs in then logs out', async () => {
    api.post.mockResolvedValueOnce({ data: { token: 't', user: { id: 1, name: 'Sam' } } });
    api.post.mockResolvedValueOnce({ data: {} });
    render(<AuthProvider><Probe /></AuthProvider>);
    expect(screen.getByText('anon')).toBeInTheDocument();
    await userEvent.click(screen.getByText('login'));
    expect(await screen.findByText('hi Sam')).toBeInTheDocument();
    await userEvent.click(screen.getByText('logout'));
    expect(await screen.findByText('anon')).toBeInTheDocument();
  });

  it('clears the user on an auth:logout event', async () => {
    api.post.mockResolvedValueOnce({ data: { token: 't', user: { id: 1, name: 'Sam' } } });
    render(<AuthProvider><Probe /></AuthProvider>);
    await userEvent.click(screen.getByText('login'));
    await screen.findByText('hi Sam');
    act(() => { window.dispatchEvent(new Event('auth:logout')); });
    await waitFor(() => expect(screen.getByText('anon')).toBeInTheDocument());
    expect(getToken).toBeDefined();
  });
});
