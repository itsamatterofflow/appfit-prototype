/**
 * SelectField: outlined dropdown with a floating label, matching TextField.
 * Figma: "dropdown button" (868:87689) in the metric editor: 56px outlined box, small label
 * on the border, optional leading icon or avatar, chevron-down on the right.
 *
 * A native <select> underneath, so keyboard, screen readers and mobile pickers work for free.
 *
 * Props: label (required), value, onChange(value), options [{ value, label }], placeholder,
 *        leading (node: icon or avatar), error, hint, disabled, id, name
 */
import { useId } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import Icon from '../Icon/Icon';
import './SelectField.css';

export default function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder = 'Choose one…',
  leading,
  error,
  hint,
  disabled = false,
  id,
  name,
  className = '',
  onBlur,
}) {
  const autoId = useId();
  const selectId = id || autoId;
  const supportId = `${selectId}-support`;
  const reduce = useReducedMotion();
  const support = error || hint;

  return (
    <div className={`select-field ${className}`}>
      <motion.div
        key={error || 'ok'}
        className={`select-field__box ${error ? 'is-error' : ''} ${disabled ? 'is-disabled' : ''}`}
        initial={error && !reduce ? { x: 0 } : false}
        animate={error && !reduce ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        {leading && <span className="select-field__leading">{leading}</span>}
        <select
          id={selectId}
          name={name}
          className={`select-field__select ${value ? '' : 'is-placeholder'}`}
          value={value ?? ''}
          onChange={(e) => onChange?.(e.target.value)}
          onBlur={onBlur}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={support ? supportId : undefined}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <label className="select-field__label" htmlFor={selectId}>
          {label}
        </label>
        <Icon name="chevron-down" className="select-field__chev" />
      </motion.div>
      {support && (
        <p id={supportId} className={`select-field__support ${error ? 'is-error' : ''}`}>
          {error && <Icon name="triangle-exclamation" size={12} />}
          {support}
        </p>
      )}
    </div>
  );
}
