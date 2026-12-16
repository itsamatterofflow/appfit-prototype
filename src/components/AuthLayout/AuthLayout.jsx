/**
 * AuthLayout: frame for sign-in, sign-up, verify and forgot-password screens.
 * Figma: "page template - lg" (107:16413): 72px inverse-surface navigation with a centered
 * logo, then a 600px white card (32px padding, 32px gap) centered in the page.
 * Mobile "page template - sm" (107:16880): 126px navigation with a back arrow, content
 * full-bleed on white.
 *
 * Props: children, back ({ to, label, onClick? }) for the back arrow, wide (card max 720)
 */
import { Link } from 'react-router';
import Logo from '../Logo/Logo';
import Icon from '../Icon/Icon';
import PageTransition from '../PageTransition/PageTransition';
import { useRouteFocus } from '../../hooks/useRouteFocus';
import './AuthLayout.css';

export default function AuthLayout({ children, back, wide = false }) {
  useRouteFocus();
  return (
    <div className="auth-layout">
      <header className="auth-layout__nav">
        <div className="auth-layout__nav-inner">
          {back ? (
            <Link
              to={back.to}
              className="auth-layout__back"
              aria-label={back.label || 'Back'}
              // Multi-step screens step back in place instead of navigating.
              onClick={
                back.onClick
                  ? (e) => {
                      e.preventDefault();
                      back.onClick();
                    }
                  : undefined
              }
            >
              <Icon name="arrow-left" />
            </Link>
          ) : (
            <span className="auth-layout__spacer" />
          )}
          <Logo />
          <span className="auth-layout__spacer" />
        </div>
      </header>
      <main id="main" className="auth-layout__main">
        <PageTransition className={`auth-card ${wide ? 'auth-card--wide' : ''}`}>
          {children}
        </PageTransition>
      </main>
    </div>
  );
}
