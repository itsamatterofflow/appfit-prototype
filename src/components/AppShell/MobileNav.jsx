/**
 * MobileNav: sticky bottom tab bar + floating "add" action (< 768px).
 * Figma: "mobile navigation" (413:69755) "bottom nav": pill icon over label; current page
 * green on an inverse-surface-dim pill; green circular action button ("+") that overlaps the
 * bar top-right. The action adds a metric.
 */
import { NavLink } from 'react-router';
import Icon from '../Icon/Icon';
import { MOBILE_NAV_ITEMS } from './navItems';

export default function MobileNav({ onAdd }) {
  return (
    <nav className="mobile-nav" aria-label="Main">
      {onAdd && (
        <button type="button" className="mobile-nav__fab" onClick={onAdd} aria-label="Add a metric">
          <Icon name="plus" size={20} />
        </button>
      )}
      <ul className="mobile-nav__links" role="list">
        {MOBILE_NAV_ITEMS.map((item) => (
          <li key={item.to}>
            <NavLink to={item.to} className="mobile-nav__link">
              <span className="nav-link__pill">
                <Icon name={item.icon} />
              </span>
              <span className="mobile-nav__label">{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
