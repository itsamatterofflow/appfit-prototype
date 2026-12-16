/**
 * Avatar: circular initial.
 * Figma: header "trailing elements" button (120:15665): 34px, sky-blue-100, white initial.
 *
 * Props: name (string, initial is derived), size (px, default 34), tone 'sky' | 'brand'
 */
import './Avatar.css';

export default function Avatar({ name = '', size = 34, tone = 'sky', className = '' }) {
  const initial = name.trim().charAt(0).toUpperCase() || '?';
  return (
    <span
      className={`avatar avatar--${tone} ${className}`}
      style={{ '--avatar-size': `${size}px` }}
      aria-hidden="true"
    >
      {initial}
    </span>
  );
}
