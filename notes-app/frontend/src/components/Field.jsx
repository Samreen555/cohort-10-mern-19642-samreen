import { useState } from 'react';

export default function Field({
  id, label, error, ok, hint, index = 0, inputRef, revealable = false, type = 'text', children, ...inputProps
}) {
  const [shown, setShown] = useState(false);
  const message = error || ok || hint;
  const kind = error ? 'error' : ok ? 'ok' : 'hint';

  return (
    <div className={`field rise${error ? ' is-invalid' : ''}${ok && !error ? ' is-valid' : ''}`} style={{ '--i': index }}>
      <label htmlFor={id}>{label}</label>
      <div className={`control${revealable ? " control--reveal" : ""}`}>
        <input
          id={id}
          ref={inputRef}
          type={revealable && shown ? 'text' : type}
          aria-invalid={Boolean(error)}
          aria-describedby={message ? `${id}-msg` : undefined}
          {...inputProps}
        />
        {revealable && (
          <button
            type="button"
            className="reveal"
            aria-pressed={shown}
            aria-label={`${shown ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
            onClick={() => setShown((s) => !s)}
          >
            {shown ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {message && <p id={`${id}-msg`} className={`msg msg--${kind}`}>{message}</p>}
      {children}
    </div>
  );
}
