/**
 * Icon
 * Figma: "icon" component (5:233), which renders a Font Awesome 6 Pro glyph by name.
 *
 * The Figma file uses Font Awesome 6 *Pro* (paid). Until the license question is answered
 * this maps each Figma icon name to the closest Font Awesome *Free* icon. To switch to Pro
 * later, swap the imports in iconMap.js. Screens never change, because they only use Figma names.
 *
 * Props:
 * - name: Figma icon name, e.g. "chevron-right", "wave-pulse" (required)
 * - size: px size of the glyph (default 16, matching Figma's 16px glyph in a 24px box)
 * - label: accessible name. Omit for decorative icons (the default), which are aria-hidden.
 * - className
 */
import { iconMap } from './iconMap';
import './Icon.css';

export default function Icon({ name, size = 16, label, className = '' }) {
  const def = iconMap[name];
  if (!def) {
    if (import.meta.env.DEV) console.warn(`Icon: no mapping for "${name}"`);
    return null;
  }
  const [w, h, , , path] = def.icon;
  const paths = Array.isArray(path) ? path : [path];
  return (
    <span className={`icon ${className}`} style={{ '--icon-size': `${size}px` }}>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        width={size}
        height={size}
        fill="currentColor"
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        focusable="false"
      >
        {paths.map((d, i) => (
          // Duotone-style icons have two layers; draw the secondary one at reduced opacity.
          <path key={i} d={d} opacity={paths.length > 1 && i === 0 ? 0.4 : undefined} />
        ))}
      </svg>
    </span>
  );
}
