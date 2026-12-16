/**
 * LegacyAuthLayout: the older auth frame used by Sign Up and Verify Email (built as drawn).
 * Figma: "1.0 - Create Account" (107:14874) and "2.0 Verify Email" (107:14897): full navy
 * page, "Tablet header" logo centered on top (~41px tall), white card below. Poppins type.
 *
 * Responsive: the card is full width on phones (white page, navy header strip).
 *
 * Props: children, wide (two-panel Sign Up card, 963px)
 */
import Logo from '../Logo/Logo';
import PageTransition from '../PageTransition/PageTransition';
import { useRouteFocus } from '../../hooks/useRouteFocus';
import './LegacyAuthLayout.css';

export default function LegacyAuthLayout({ children, wide = false }) {
  useRouteFocus();
  return (
    <div className="legacy-auth">
      <header className="legacy-auth__header">
        <Logo className="legacy-auth__logo" />
      </header>
      <main id="main" className="legacy-auth__main">
        <PageTransition className={`legacy-card ${wide ? 'legacy-card--wide' : ''}`}>
          {children}
        </PageTransition>
      </main>
    </div>
  );
}
