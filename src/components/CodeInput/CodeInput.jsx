/**
 * CodeInput: 6-digit verification code.
 * Figma: "form" of six "Text field"s in "Check your email" (107:41352 mobile, 107:16094
 * desktop), error variant "Error message underneath." (107:44764).
 *
 * Built as ONE real input laid over six display boxes. That keeps it a single form field
 * for screen readers, password managers and iOS/Android "one-time-code" autofill, and
 * paste just works. The boxes are decorative (aria-hidden).
 *
 * Props: value, onChange(value), error, label, disabled, onComplete(value)
 */
import { useId, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import './CodeInput.css';

const LENGTH = 6;

export default function CodeInput({
  value,
  onChange,
  onComplete,
  error,
  label = 'Verification code',
  disabled,
}) {
  const id = useId();
  const [focused, setFocused] = useState(false);
  const reduce = useReducedMotion();

  function handleChange(e) {
    // Keep digits only, so a pasted "123 456" or "123-456" still works.
    const next = e.target.value.replace(/\D/g, '').slice(0, LENGTH);
    onChange(next);
    if (next.length === LENGTH) onComplete?.(next);
  }

  const active = Math.min(value.length, LENGTH - 1);

  return (
    <div className="code-input">
      <label className="visually-hidden" htmlFor={id}>
        {label}
      </label>
      <motion.div
        key={error || 'ok'}
        className={`code-input__boxes ${error ? 'is-error' : ''}`}
        animate={error && !reduce ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
        transition={{ duration: 0.35 }}
      >
        {Array.from({ length: LENGTH }, (_, i) => (
          <span
            key={i}
            aria-hidden="true"
            className={[
              'code-input__box',
              value[i] && 'is-filled',
              focused && i === active && 'is-active',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {value[i] || ''}
          </span>
        ))}
        <input
          id={id}
          className="code-input__field"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          maxLength={LENGTH}
          value={value}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        />
      </motion.div>
      {error && (
        <p id={`${id}-error`} className="code-input__error">
          {error}
        </p>
      )}
    </div>
  );
}
