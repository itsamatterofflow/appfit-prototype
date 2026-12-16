/**
 * useForm: tiny form-state helper with the brief's validation rules:
 * - validate a field on blur (not on every keystroke, so people aren't scolded mid-typing)
 * - once a field has shown an error, re-validate it as they type so the error clears promptly
 * - validate everything on submit and focus the first invalid field
 *
 * @param {object} initial     { fieldName: initialValue }
 * @param {object} validators  { fieldName: (value, allValues) => errorString }
 */
import { useCallback, useState } from 'react';

export function useForm(initial, validators = {}) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const validateField = useCallback(
    (name, vals) => (validators[name] ? validators[name](vals[name], vals) : ''),
    [validators],
  );

  const field = useCallback(
    (name) => ({
      name,
      value: values[name],
      error: touched[name] ? errors[name] : undefined,
      onChange: (e) => {
        const v = e?.target
          ? e.target.type === 'checkbox'
            ? e.target.checked
            : e.target.value
          : e;
        setValues((prev) => {
          const next = { ...prev, [name]: v };
          if (touched[name]) setErrors((er) => ({ ...er, [name]: validateField(name, next) }));
          return next;
        });
      },
      onBlur: () => {
        setTouched((t) => ({ ...t, [name]: true }));
        setErrors((er) => ({ ...er, [name]: validateField(name, values) }));
      },
    }),
    [values, errors, touched, validateField],
  );

  /** Validate all fields; returns true when valid. Focuses the first invalid input. */
  const validateAll = useCallback(() => {
    const next = {};
    for (const name of Object.keys(validators)) next[name] = validateField(name, values);
    setErrors(next);
    setTouched(Object.fromEntries(Object.keys(validators).map((n) => [n, true])));
    const firstBad = Object.keys(validators).find((n) => next[n]);
    if (firstBad) document.querySelector(`[name="${firstBad}"]`)?.focus();
    return !firstBad;
  }, [validators, validateField, values]);

  return { values, setValues, errors, setErrors, field, validateAll };
}
