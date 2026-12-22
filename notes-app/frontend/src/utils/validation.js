const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const validateName = (value) => {
  const v = value.trim();
  if (!v) return 'Enter your name.';
  if (v.length < 2) return 'Name must be at least 2 characters.';
  if (v.length > 100) return 'Name must be 100 characters or fewer.';
  return '';
};

export const validateEmail = (value) => {
  const v = value.trim();
  if (!v) return 'Enter your email.';
  if (v.length > 150) return 'Email must be 150 characters or fewer.';
  if (!EMAIL_RE.test(v)) return 'Enter a valid email, like name@example.com.';
  return '';
};

export const validatePassword = (value, mode) => {
  if (!value) return 'Enter your password.';
  if (mode === 'login') return '';
  if (value.length < 8) return 'Use at least 8 characters.';
  if (value.length > 100) return 'Use 100 characters or fewer.';
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) return 'Include at least one letter and one number.';
  return '';
};

export const validateConfirm = (value, password) => {
  if (!value) return 'Re-enter your password.';
  if (value !== password) return 'Passwords do not match.';
  return '';
};

export const validateForm = (values, mode) => {
  const errors = {
    email: validateEmail(values.email),
    password: validatePassword(values.password, mode),
  };
  if (mode === 'signup') {
    errors.name = validateName(values.name);
    errors.confirm = validateConfirm(values.confirm, values.password);
  }
  return errors;
};

/** Returns { score: 0-4, label, percent } for the strength meter. */
export const passwordStrength = (password) => {
  if (!password) return { score: 0, label: '', percent: 0 };
  if (password.length < 8) return { score: 1, label: 'Too short', percent: 25 };
  const points = [
    true, // 8+ characters
    password.length >= 12,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;
  if (points <= 2) return { score: 2, label: 'Weak', percent: 50 };
  if (points === 3) return { score: 3, label: 'Good', percent: 75 };
  return { score: 4, label: 'Strong', percent: 100 };
};
