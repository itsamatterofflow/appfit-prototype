/**
 * UserMenu: the avatar in the page header opens account actions.
 * Figma shows the avatar (120:15665) but no menu; this disclosure adds Profile, Settings,
 * the light/dark switch and Sign out, styled from the surface tokens.
 *
 * Accessibility: disclosure pattern (button + aria-expanded + list of links/buttons), so
 * Tab works naturally; Escape and outside-click close it and focus returns to the avatar.
 */
import { useEffect, useId, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import Avatar from '../Avatar/Avatar';
import Icon from '../Icon/Icon';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../Toast/ToastContext';

export default function UserMenu() {
  const { user, signOut } = useAuth();
  const { theme, toggle } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef(null);
  const buttonRef = useRef(null);
  const id = useId();
  const reduce = useReducedMotion();
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.email;

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onClick = (e) => !ref.current?.contains(e.target) && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  async function handleSignOut() {
    setBusy(true);
    await signOut();
    toast.info("You've been signed out.");
    navigate('/sign-in', { replace: true });
  }

  return (
    <div className="user-menu" ref={ref}>
      <button
        ref={buttonRef}
        type="button"
        className="user-menu__trigger"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        <Avatar name={user?.firstName || user?.email} />
        <span className="visually-hidden">Account menu for {name}</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id={id}
            className="user-menu__panel"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="user-menu__who">
              <strong>{name}</strong>
              <span>{user?.email}</span>
            </div>
            <ul role="list">
              <li>
                <Link to="/settings/profile" onClick={() => setOpen(false)}>
                  <Icon name="user" /> Profile
                </Link>
              </li>
              <li className="user-menu__mobile-only">
                <Link to="/goals" onClick={() => setOpen(false)}>
                  <Icon name="bullseye" /> Goals
                </Link>
              </li>
              <li>
                <button type="button" onClick={toggle} aria-pressed={theme === 'dark'}>
                  <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
                  {theme === 'dark' ? 'Light mode' : 'Dark mode'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={busy}
                  aria-busy={busy || undefined}
                >
                  <Icon name="sign-out" /> {busy ? 'Signing out…' : 'Sign out'}
                </button>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
