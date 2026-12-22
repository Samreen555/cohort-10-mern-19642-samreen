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
const type = (label, text) => userEvent.type(screen.getByLabelText(label), text);

describe('Login form', () => {
  beforeEach(() => jest.clearAllMocks());

  it('logs in and navigates to the dashboard', async () => {
    const login = jest.fn().mockResolvedValue();
    setup(<Login />, { login });
    await type('Email', 'a@a.com');
    await type('Password', 'secret1');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
    expect(login).toHaveBeenCalledWith('a@a.com', 'secret1');
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });

  it('shows inline errors for empty fields and does not submit', async () => {
    const login = jest.fn();
    setup(<Login />, { login });
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
    expect(screen.getByText('Enter your email.')).toBeInTheDocument();
    expect(screen.getByText('Enter your password.')).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it('flags an invalid email after the field loses focus', async () => {
    setup(<Login />, { login: jest.fn() });
    await type('Email', 'not-an-email');
    await userEvent.tab();
    expect(screen.getByText(/Enter a valid email/)).toBeInTheDocument();
  });

  it('shows the server error when login fails', async () => {
    const login = jest.fn().mockRejectedValue({ response: { data: { message: 'Invalid email or password' } } });
    setup(<Login />, { login });
    await type('Email', 'a@a.com');
    await type('Password', 'secret1');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  });

  it('toggles password visibility', async () => {
    setup(<Login />, { login: jest.fn() });
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'text');
  });
});

describe('Signup form', () => {
  beforeEach(() => jest.clearAllMocks());

  it('validates password rules inline', async () => {
    setup(<Signup />, { signup: jest.fn() });
    await type('Password', 'abc');
    await userEvent.tab();
    expect(screen.getByText('Use at least 8 characters.')).toBeInTheDocument();
  });

  it('updates the strength meter live', async () => {
    setup(<Signup />, { signup: jest.fn() });
    await type('Password', 'abc');
    expect(screen.getByText('Too short')).toBeInTheDocument();
    await type('Password', 'defghij1');
    expect(screen.getByText('Weak')).toBeInTheDocument();
    await type('Password', 'K!xyz');
    expect(screen.getByText('Strong')).toBeInTheDocument();
  });

  it('checks the confirm password in real time', async () => {
    setup(<Signup />, { signup: jest.fn() });
    await type('Password', 'Password1');
    await type('Confirm password', 'Password');
    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument();
    await type('Confirm password', '1');
    expect(screen.getByText('Passwords match.')).toBeInTheDocument();
  });

  it('blocks submit with invalid fields and focuses the first one', async () => {
    const signup = jest.fn();
    setup(<Signup />, { signup });
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(signup).not.toHaveBeenCalled();
    expect(screen.getByText('Enter your name.')).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toHaveFocus();
  });

  it('creates the account with valid input', async () => {
    const signup = jest.fn().mockResolvedValue();
    setup(<Signup />, { signup });
    await type('Name', 'Sam');
    await type('Email', 'a@a.com');
    await type('Password', 'Password1');
    await type('Confirm password', 'Password1');
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(signup).toHaveBeenCalledWith('Sam', 'a@a.com', 'Password1');
    expect(mockNavigate).toHaveBeenCalledWith('/');
  });
});
