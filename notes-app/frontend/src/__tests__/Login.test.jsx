import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Login from '../pages/Login';
import Signup from '../pages/Signup';
import { useAuth } from '../context/AuthContext';

jest.mock('../context/AuthContext');
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({ ...jest.requireActual('react-router-dom'), useNavigate: () => mockNavigate }));

const setup = (ui, auth) => {
  useAuth.mockReturnValue(auth);
  return render(<MemoryRouter>{ui}</MemoryRouter>);
};

describe('auth forms', () => {
  beforeEach(() => jest.clearAllMocks());

  it('logs in and navigates to the dashboard', async () => {
    const login = jest.fn().mockResolvedValue();
    setup(<Login />, { login });
    await userEvent.type(screen.getByLabelText('Email'), 'a@a.com');
    await userEvent.type(screen.getByLabelText('Password'), 'secret1');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
    expect(login).toHaveBeenCalledWith('a@a.com', 'secret1');
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('shows the server error when login fails', async () => {
    const login = jest.fn().mockRejectedValue({ response: { data: { message: 'Invalid email or password' } } });
    setup(<Login />, { login });
    await userEvent.type(screen.getByLabelText('Email'), 'a@a.com');
    await userEvent.type(screen.getByLabelText('Password'), 'secret1');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  });

  it('blocks short passwords on signup', async () => {
    const signup = jest.fn();
    setup(<Signup />, { signup });
    await userEvent.type(screen.getByLabelText('Name'), 'Sam');
    await userEvent.type(screen.getByLabelText('Email'), 'a@a.com');
    await userEvent.type(screen.getByLabelText('Password'), '123');
    await userEvent.click(screen.getByRole('button', { name: 'Sign up' }));
    expect(signup).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('at least 6');
  });
});
