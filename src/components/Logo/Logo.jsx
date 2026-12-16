/**
 * Logo
 * Figma: "appfit-logo" (Style=Standard): appfit-logomark (112:30) + appfit-wordmark (112:29).
 * The wordmark SVG is white, so the logo is designed to sit on the dark navigation surface.
 *
 * Props:
 * - markOnly: show only the logomark (used for compact mobile nav and the splash screen)
 * - className
 */
import logomark from '../../assets/brand/logomark.svg';
import wordmark from '../../assets/brand/wordmark.svg';
import './Logo.css';

export default function Logo({ markOnly = false, className = '' }) {
  return (
    <span className={`logo ${className}`} role="img" aria-label="AppFit">
      <img className="logo__mark" src={logomark} width="38.8451" height="32" alt="" />
      {!markOnly && (
        <img className="logo__word" src={wordmark} width="86.3515" height="32" alt="" />
      )}
    </span>
  );
}
