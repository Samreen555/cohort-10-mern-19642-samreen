import { passwordStrength } from '../utils/validation';

export default function PasswordStrength({ password }) {
  const { score, label, percent } = passwordStrength(password);
  return (
    <div className="strength" data-level={score} style={{ '--p': `${percent}%` }}>
      <div
        className="meter"
        role="progressbar"
        aria-label="Password strength"
        aria-valuemin={0}
        aria-valuemax={4}
        aria-valuenow={score}
      >
        <div className="meter-fill" />
      </div>
      <span className="strength-label" aria-live="polite">{label}</span>
    </div>
  );
}
