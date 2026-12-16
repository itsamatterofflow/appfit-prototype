/**
 * PageHeader: page title + avatar (and optional back link, subtitle and actions).
 * Figma: "header" (417:75171): M3/display/small 30px title with the avatar on the right;
 * mobile "top nav" (413:69755): sticky, same content.
 *
 * The <h1> gets focus after every route change (useRouteFocus), so screen-reader users
 * hear the new page name.
 *
 * Props: title (required), subtitle, icon (Figma icon name before the title), back
 * ({ to, label }), actions (node), showUser (default true)
 */
import { Link } from 'react-router';
import Icon from '../Icon/Icon';
import UserMenu from './UserMenu';

export default function PageHeader({ title, subtitle, icon, back, actions, showUser = true }) {
  return (
    <header className="page-header">
      <div className="page-header__row">
        {back && (
          <Link to={back.to} className="page-header__back" aria-label={back.label || 'Back'}>
            <Icon name="arrow-left" />
          </Link>
        )}
        <div className="page-header__titles">
          <h1 className="page-header__title" tabIndex={-1} data-route-focus>
            {icon && <Icon name={icon} size={20} className="page-header__icon" />}
            {title}
          </h1>
          {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
        </div>
        {actions && <div className="page-header__actions">{actions}</div>}
        {showUser && <UserMenu />}
      </div>
    </header>
  );
}
