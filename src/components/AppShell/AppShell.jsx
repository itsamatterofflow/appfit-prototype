/**
 * AppShell: layout for signed-in screens.
 * Figma: "page" in the 1512 desktop frames (417:75166): sidebar (max 350px) + content
 * "wrapper" (pt 72, max 700px column); mobile (413:69755): sticky top bar + bottom nav.
 *
 * Breakpoints (mobile-first CSS):
 * - < 768px: bottom tab bar + "+" action; header is sticky
 * - 768-1199px: narrow sidebar (icon pills over labels)
 * - >= 1200px: full sidebar as in Figma
 */
import { Outlet, useLocation, useNavigate } from 'react-router';
import SideNav from './SideNav';
import MobileNav from './MobileNav';
import PageTransition from '../PageTransition/PageTransition';
import { useRouteFocus } from '../../hooks/useRouteFocus';
import './AppShell.css';

export default function AppShell() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  // Summary has a second column (Activity), so it gets the wider frame.
  const wide = pathname === '/summary';
  useRouteFocus();
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SideNav />
      <main id="main" className="app-shell__main" tabIndex={-1}>
        <PageTransition className={`app-shell__page ${wide ? 'app-shell__page--wide' : ''}`}>
          <Outlet />
        </PageTransition>
      </main>
      <MobileNav onAdd={() => navigate('/metrics/new')} />
    </div>
  );
}
