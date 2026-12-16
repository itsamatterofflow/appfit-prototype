/**
 * TextField
 * Figma: "Text field" (134:16421), M3 outlined style; states sheet "form inputs" (103:30172):
 * static, hover, focused, inputted text, error (+ supporting text), disabled.
 *
 * The label sits inside the field and floats onto the border when the field is focused or
 * filled, so it is a real, always-visible <label> (never placeholder-only).
 *
 * Props:
 * - label (required), id, name, type, value, onChange, onBlur, autoComplete, inputMode
 * - error: message shown under the field. Sets aria-invalid; the field shakes when an error appears.
 * - hint: supporting text shown when there's no error
 * - revealable: for type="password", adds a show/hide toggle (Figma trailing "eye" icon)
 * - disabled, required, autoFocus, maxLength
 */
import { useId, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import Icon from '../Icon/Icon';
import './TextField.css';

export default function TextField({
  label,
  id,
  type = 'text',
  value,
  error,
  hint,
  revealable = false,
  disabled = false,
  className = '',
  ...inputProps
}) {
  const autoId = useId();
  const inputId = id || autoId;
  const supportId = `${inputId}-support`;
  const [revealed, setRevealed] = useState(false);
  const reduce = useReducedMotion();

  const filled = value !== undefined && value !== '';
  const inputType = revealable && type === 'password' && revealed ? 'text' : type;
  const support = error || hint;

  return (
    <div className={`text-field ${className}`}>
      <motion.div
        // Re-keying on the message replays the shake each time a *new* error appears.
        key={error || 'ok'}
        className={[
          'text-field__box',
          filled && 'is-filled',
          error && 'is-error',
          disabled && 'is-disabled',
        ]
          .filter(Boolean)
          .join(' ')}
        initial={error && !reduce ? { x: 0 } : false}
        animate={error && !reduce ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <input
          id={inputId}
          className="text-field__input"
          type={inputType}
          value={value}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={support ? supportId : undefined}
          {...inputProps}
        />
        <label className="text-field__label" htmlFor={inputId}>
          {label}
        </label>
        {revealable && type === 'password' && (
          <button
            type="button"
            className="text-field__reveal"
            onClick={() => setRevealed((r) => !r)}
            aria-label={revealed ? 'Hide password' : 'Show password'}
            aria-pressed={revealed}
            disabled={disabled}
          >
            <Icon name={revealed ? 'eye-slash' : 'eye'} />
          </button>
        )}
      </motion.div>
      {support && (
        <p id={supportId} className={`text-field__support ${error ? 'is-error' : ''}`}>
          {error && <Icon name="triangle-exclamation" size={12} />}
          {support}
        </p>
      )}
    </div>
  );
}
