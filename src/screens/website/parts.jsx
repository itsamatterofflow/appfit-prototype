/** Small pieces shared by the website pages. */
import { Link, useHref, useNavigate } from 'react-router';
import Icon from '../../components/Icon/Icon';
import { useToast } from '../../components/Toast/ToastContext';
import { useTimeline } from '../../context/TimelineContext';
import { isSitePath } from './sitePaths';
import { useAppPath } from './useAppPath';

/** Link to a website page. Pages that don't exist yet say so in a toast instead. */
export function SiteLink({ to, children, ...rest }) {
  const toast = useToast();
  const href = useHref(to);
  if (isSitePath(to.split(/[?#]/)[0])) {
    return (
      <Link to={to} {...rest}>
        {children}
      </Link>
    );
  }
  const onClick = (e) => {
    e.preventDefault();
    toast.info('That page isn’t part of this prototype yet.');
  };
  return (
    <a href={href} onClick={onClick} {...rest}>
      {children}
    </a>
  );
}

/** The main button: starts the trial, or opens the app for signed-in people. */
export function Cta({ className = '' }) {
  const appPath = useAppPath();
  return (
    <Link to={appPath || '/sign-up'} className={`site-btn ${className}`}>
      {appPath ? 'Open AppFit' : 'Start free trial'}
    </Link>
  );
}

/** Opens the app with a year of sample data, no sign-up. Hidden once signed in. */
export function LiveDemo({ children, className = '' }) {
  const appPath = useAppPath();
  const { switchTimeline, switching } = useTimeline();
  const navigate = useNavigate();
  if (appPath) return null;
  async function open() {
    await switchTimeline('oneYear');
    navigate('/metrics');
  }
  return (
    <button
      type="button"
      className={`site-textlink ${className}`}
      onClick={open}
      disabled={switching}
    >
      {switching ? 'Opening the live demo…' : children}
    </button>
  );
}

/** Navy band that closes a page. */
export function CloseBand({ title, children }) {
  return (
    <section className="site-close">
      <div className="site-wrap site-close__grid">
        <div>
          <h2>{title}</h2>
          <p>{children}</p>
        </div>
        <div className="site-actions">
          <Cta className="site-btn--large" />
          <LiveDemo>Or try the live demo first</LiveDemo>
        </div>
      </div>
    </section>
  );
}

/** Pill buttons for picking one option. options: [{ value, label }] */
export function Chips({ label, options, value, onChange, labelledBy }) {
  return (
    <div role="group" aria-label={label} aria-labelledby={labelledBy} className="site-chips">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className="site-chip"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Two-option switch in one rounded outline. options: [{ value, label }] */
export function Toggle({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="site-toggle">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Tag({ tone, children }) {
  return <span className={`site-tag site-tag--${tone}`}>{children}</span>;
}

/** A person's row: initial, role, name and a short note. */
export function Person({ role, name, note, selected }) {
  return (
    <li className={`site-person ${selected ? 'is-selected' : ''}`}>
      <span className="site-person__initial" aria-hidden="true">
        {name[0]}
      </span>
      <span>
        <span className="site-person__role">{role}</span>
        <span className="site-person__name">{name}</span>
        <span className="site-person__note">{note}</span>
      </span>
    </li>
  );
}

/** Questions that open and close. items: [[question, answer]] */
export function Faq({ items }) {
  return (
    <div className="site-faq">
      {items.map(([question, answer]) => (
        <details key={question}>
          <summary>
            {question}
            <Icon name="chevron-down" size={12} />
          </summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  );
}

/** Lets a wide table scroll sideways on small screens, with the keyboard too. */
export function TableScroll({ label, children }) {
  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- keyboard users need focus to scroll it
    <div className="site-table-scroll" role="region" aria-label={label} tabIndex={0}>
      {children}
    </div>
  );
}
