/**
 * SideNav: desktop/tablet sidebar.
 * Figma: "sidebar navigation/main" (413:69682 "desktop navigation"): inverse-surface panel,
 * logo, nav links. Link states: static (white), hover (green), current page (green text +
 * inverse-surface-dim pill behind the icon).
 *
 * Props: none (reads routes from navItems.js)
 */
import { NavLink } from 'react-router';
import Logo from '../Logo/Logo';
import Icon from '../Icon/Icon';
import { NAV_ITEMS } from './navItems';

export default function SideNav() {
  return (
    <nav className="side-nav" aria-label="Main">
      <div className="side-nav__brand">
        <NavLink to="/summary" className="side-nav__logo" aria-label="AppFit home">
          <Logo />
        </NavLink>
      </div>
      <ul className="side-nav__links" role="list">
        {NAV_ITEMS.map((item) => (
          <li key={item.to}>
            <NavLink to={item.to} className="nav-link">
              <span className="nav-link__pill">
                <Icon name={item.icon} />
              </span>
              <span className="nav-link__label">{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
