import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import { useAuth } from '../context/AuthContext';

jest.mock('../context/AuthContext');

const renderRoute = () =>
  render(
    <MemoryRouter initialEntries={['/private']}>
      <Routes>
        <Route path="/login" element={<p>Login page</p>} />
        <Route path="/private" element={<ProtectedRoute><p>Secret</p></ProtectedRoute>} />
      </Routes>
    </MemoryRouter>
  );

describe('ProtectedRoute', () => {
  it('redirects to /login without a user', () => {
    useAuth.mockReturnValue({ user: null, loading: false });
    renderRoute();
    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('renders children for a signed-in user', () => {
    useAuth.mockReturnValue({ user: { id: 1 }, loading: false });
    renderRoute();
    expect(screen.getByText('Secret')).toBeInTheDocument();
  });

  it('shows loading while the session is checked', () => {
    useAuth.mockReturnValue({ user: null, loading: true });
    renderRoute();
    expect(screen.getByText('Loading…')).toBeInTheDocument();
  });
});
