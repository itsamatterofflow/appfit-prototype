/**
 * Button
 * Figma: "primary button" (9:1334) with type=primary | text, and the state sheet "buttons"
 * (107:15398): static, hover, selected, disabled, in light and dark.
 *
 * Props:
 * - variant: 'primary' (filled, default) | 'text' (Figma "secondary button") | 'outline'
 *            (Figma "selected") | 'tonal' (e.g. "Browse More")
 * - loading: shows a spinner, sets aria-busy, and blocks clicks so a form can't submit twice
 * - block: full width (Figma button groups are full width)
 * - leadingIcon / trailingIcon: Figma icon names
 * - as: render as another element/component (e.g. react-router <Link>)
 * - ...rest: passed to the element (type, onClick, disabled, to, ...)
 */
import { forwardRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import Icon from '../Icon/Icon';
import './Button.css';

const Button = forwardRef(function Button(
  {
    variant = 'primary',
    size = 'large',
    loading = false,
    block = false,
    leadingIcon,
    trailingIcon,
    as: As = 'button',
    className = '',
    children,
    disabled,
    onClick,
    ...rest
  },
  ref,
) {
  const reduce = useReducedMotion();
  const isButton = As === 'button';
  const Comp = isButton ? motion.button : As;
  const classes = [
    'button',
    `button--${variant}`,
    `button--${size}`,
    block && 'button--block',
    loading && 'is-loading',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Comp
      ref={ref}
      className={classes}
      // A loading button stays focusable (screen readers announce "busy") but ignores clicks.
      disabled={isButton ? disabled : undefined}
      aria-disabled={!isButton && disabled ? true : undefined}
      aria-busy={loading || undefined}
      onClick={loading || disabled ? (e) => e.preventDefault() : onClick}
      {...(isButton && { type: rest.type || 'button' })}
      {...(isButton && !reduce && !disabled && !loading && { whileTap: { scale: 0.97 } })}
      {...rest}
    >
      {loading && <span className="button__spinner" aria-hidden="true" />}
      <span className="button__content">
        {leadingIcon && <Icon name={leadingIcon} />}
        <span className="button__label">{children}</span>
        {trailingIcon && <Icon name={trailingIcon} />}
      </span>
    </Comp>
  );
});

export default Button;
