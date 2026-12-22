import { passwordStrength, validateConfirm, validateEmail, validateName, validatePassword } from '../utils/validation';

describe('validation', () => {
  it('validates names', () => {
    expect(validateName(' ')).toMatch(/Enter your name/);
    expect(validateName('A')).toMatch(/at least 2/);
    expect(validateName('x'.repeat(101))).toMatch(/100/);
    expect(validateName('Sam')).toBe('');
  });

  it('validates emails', () => {
    expect(validateEmail('')).toMatch(/Enter your email/);
    expect(validateEmail('a@b')).toMatch(/valid email/);
    expect(validateEmail('a@b.com')).toBe('');
  });

  it('validates passwords per mode', () => {
    expect(validatePassword('', 'login')).toMatch(/Enter your password/);
    expect(validatePassword('x', 'login')).toBe('');
    expect(validatePassword('short1', 'signup')).toMatch(/8 characters/);
    expect(validatePassword('onlyletters', 'signup')).toMatch(/letter and one number/);
    expect(validatePassword('Password1', 'signup')).toBe('');
  });

  it('validates the confirm field', () => {
    expect(validateConfirm('', 'a')).toMatch(/Re-enter/);
    expect(validateConfirm('b', 'a')).toMatch(/do not match/);
    expect(validateConfirm('a', 'a')).toBe('');
  });

  it('scores password strength', () => {
    expect(passwordStrength('').score).toBe(0);
    expect(passwordStrength('abc').label).toBe('Too short');
    expect(passwordStrength('abcdefgh').label).toBe('Weak');
    expect(passwordStrength('Password1').label).toBe('Good');
    expect(passwordStrength('Password1!long').label).toBe('Strong');
  });
});
