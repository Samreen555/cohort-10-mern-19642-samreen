import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../api/client';
import { validateForm } from '../utils/validation';
import Logo from '../components/Logo';
import AuthArt from '../components/AuthArt';
import Field from '../components/Field';
import PasswordStrength from '../components/PasswordStrength';
import '../styles/auth.css';

const COPY = {
  login: {
    title: 'Welcome back',
    sub: 'Log in to pick up where you left off.',
    tagline: 'Your notes are right where you left them.',
    cta: 'Log in',
  },
  signup: {
    title: 'Create your account',
    sub: 'Start writing in under a minute.',
    tagline: 'Write it down once. Find it any time.',
    cta: 'Create account',
  },
};

function AuthFields({ mode }) {
  const isSignup = mode === 'signup';
  const { login, signup } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);
  const refs = { name: useRef(null), email: useRef(null), password: useRef(null), confirm: useRef(null) };

  const order = isSignup ? ['name', 'email', 'password', 'confirm'] : ['email', 'password'];
  const errors = useMemo(() => validateForm(values, mode), [values, mode]);

  const visibleError = (field) => {
    const show = touched[field] || submitted || (field === 'confirm' && values.confirm.length > 0);
    return show ? errors[field] : '';
  };

  const bind = (field) => ({
    value: values[field],
    inputRef: refs[field],
    onChange: (e) => {
      setValues((v) => ({ ...v, [field]: e.target.value }));
      setServerError('');
    },
    onBlur: () => setTouched((t) => ({ ...t, [field]: true })),
    error: visibleError(field),
  });

  const submit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    setServerError('');
    const firstInvalid = order.find((f) => errors[f]);
    if (firstInvalid) {
      refs[firstInvalid].current?.focus();
      return;
    }
    setBusy(true);
    try {
      if (isSignup) await signup(values.name.trim(), values.email.trim(), values.password);
      else await login(values.email.trim(), values.password);
      navigate('/');
    } catch (err) {
      setServerError(errorMessage(err));
      setBusy(false);
    }
  };

  const confirmOk = isSignup && values.confirm && !errors.confirm ? 'Passwords match.' : '';
  let idx = 2;

  return (
    <form onSubmit={submit} noValidate className="auth-form">
      {serverError && <p role="alert" className="banner rise" style={{ '--i': 0 }}>{serverError}</p>}

      {isSignup && (
        <Field id="name" label="Name" autoComplete="name" index={idx++} {...bind('name')} />
      )}
      <Field id="email" label="Email" type="email" autoComplete="email" index={idx++} {...bind('email')} />
      <Field
        id="password"
        label="Password"
        type="password"
        revealable
        autoComplete={isSignup ? 'new-password' : 'current-password'}
        hint={isSignup ? 'Use 8+ characters with a letter and a number.' : undefined}
        index={idx++}
        {...bind('password')}
      >
        {isSignup && values.password && <PasswordStrength password={values.password} />}
      </Field>
      {isSignup && (
        <Field
          id="confirm"
          label="Confirm password"
          type="password"
          revealable
          autoComplete="new-password"
          ok={confirmOk}
          index={idx++}
          {...bind('confirm')}
        />
      )}

      <button type="submit" className="btn rise" style={{ '--i': idx++ }} disabled={busy}>
        {busy ? <span className="spinner" aria-hidden="true" /> : null}
        {busy ? 'Please wait' : COPY[mode].cta}
      </button>
    </form>
  );
}

export default function AuthForm({ mode }) {
  const copy = COPY[mode];
  const isSignup = mode === 'signup';

  return (
    <div className="auth-shell">
      <aside className="auth-art">
        <Logo onDark />
        <AuthArt />
        <p className="auth-tagline" key={mode}>{copy.tagline}</p>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <nav className="auth-tabs rise" data-mode={mode} aria-label="Account" style={{ '--i': 0 }}>
            <span className="tab-pill" aria-hidden="true" />
            <Link to="/login" aria-current={!isSignup ? 'page' : undefined}>Log in</Link>
            <Link to="/signup" aria-current={isSignup ? 'page' : undefined}>Create account</Link>
          </nav>

          <header key={`head-${mode}`} className="auth-head">
            <h1 className="rise" style={{ '--i': 1 }}>{copy.title}</h1>
            <p className="rise" style={{ '--i': 2 }}>{copy.sub}</p>
          </header>

          <AuthFields key={`fields-${mode}`} mode={mode} />

          <p className="auth-alt">
            {isSignup ? 'Already have an account? ' : 'New to Notes? '}
            <Link to={isSignup ? '/login' : '/signup'}>{isSignup ? 'Log in' : 'Create an account'}</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
