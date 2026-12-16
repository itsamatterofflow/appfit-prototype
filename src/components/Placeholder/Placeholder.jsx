/**
 * Placeholder: gray box standing in for a missing asset or undesigned area (brief:
 * "never leave a broken image"). The label says exactly what belongs there.
 *
 * Props: label (e.g. "Placeholder: onboarding illustration, 240x240"), w, h
 */
import './Placeholder.css';

export default function Placeholder({ label, w = '100%', h = 200 }) {
  return (
    <div className="placeholder" style={{ width: w, minHeight: h }} role="img" aria-label={label}>
      <span>{label}</span>
    </div>
  );
}
