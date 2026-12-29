/**
 * SiteLayout: announcement bar, nav and footer around every website page (routes in
 * sitePaths.js). Design: the "Motion landing page" canvas, Page 2
 * (https://claude.ai/artifact/GMdERjX1FYMSuZc8JE2SKQ). The website is light only, so it
 * uses the fixed palette tokens and ignores dark mode.
 */
import { Suspense, useEffect, useRef } from 'react';
import { Link, Outlet, useLocation, useNavigationType } from 'react-router';
import Logo from '../../components/Logo/Logo';
import EmailForm from './EmailForm';
import { Cta, SiteLink } from './parts';
import { useAppPath } from './useAppPath';
import './Website.css';
import './SitePages.css';

const NAV = [
  ['Features', '/features'],
  ['Solutions', '/solutions/product-managers', '/solutions/'],
  ['Integrations', '/integrations'],
  ['Pricing', '/pricing'],
  ['Changelog', '/changelog'],
  ['Contact', '/contact'],
];

const FOOTER = [
  [
    'Product',
    [
      ['Features', '/features'],
      ['Integrations', '/integrations'],
      ['Pricing', '/pricing'],
      ['Changelog', '/changelog'],
    ],
  ],
  [
    'Solutions',
    [
      ['Product managers', '/solutions/product-managers'],
      ['Growth teams', '/solutions/growth'],
      ['Executives', '/solutions/executives'],
    ],
  ],
  [
    'Company',
    [
      ['About', '/about'],
      ['Customers', '/#customers'],
      ['Careers', '/careers'],
      ['Contact', '/contact'],
    ],
  ],
];

const LEGAL = [
  ['Privacy', '/privacy'],
  ['Terms', '/terms'],
  ['Security', '/security'],
];

/**
 * After moving between pages: go to the linked section, or to the top with focus on the
 * new heading. The browser restores the scroll position itself on back/forward.
 * Rendered next to the page inside Suspense, so the page's elements exist by then.
 */
function PageArrival() {
  const { pathname, hash, key } = useLocation();
  const type = useNavigationType();
  const first = useRef(true);
  useEffect(() => {
    const initial = first.current;
    first.current = false;
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
      return;
    }
    if (initial || type === 'POP') return;
    window.scrollTo({ top: 0 });
    document.querySelector('.site h1')?.focus({ preventScroll: true });
  }, [pathname, hash, key, type]);
  return null;
}

export default function SiteLayout() {
  const appPath = useAppPath();
  const { pathname } = useLocation();
  // Leaving for the app from far down the page: start the next screen at its top.
  useEffect(() => () => window.scrollTo({ top: 0 }), []);

  return (
    <div className="site">
      <a className="skip-link" href="#site-main">
        Skip to content
      </a>
      <div className="site-announce">
        New: Segment integration is live. <SiteLink to="/changelog">See what’s new →</SiteLink>
      </div>

      <header className="site-header">
        <nav aria-label="Main" className="site-wrap site-nav">
          <Link to="/" aria-label="AppFit home" className="site-logo">
            <Logo />
          </Link>
          <div className="site-nav__links">
            {NAV.map(([label, to, section = to]) => (
              <Link
                key={label}
                to={to}
                aria-current={pathname.startsWith(section) ? 'page' : undefined}
              >
                {label}
              </Link>
            ))}
          </div>
          <div className="site-nav__actions">
            {!appPath && (
              <Link to="/sign-in" className="site-btn site-btn--ghost site-btn--small">
                Log in
              </Link>
            )}
            <Cta className="site-btn--small" />
          </div>
        </nav>
      </header>

      <main id="site-main" tabIndex={-1}>
        <Suspense fallback={<div className="site-loading" />}>
          <Outlet />
          <PageArrival />
        </Suspense>
      </main>

      <footer className="site-footer">
        <div className="site-wrap site-footer__grid">
          <div className="site-footer__brand">
            <Logo />
            <EmailForm id="site-news" label="Get product metrics tips every month" />
            <p className="site-footer__email">hello@appfit.com</p>
          </div>
          {FOOTER.map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <b>{title}</b>
              {links.map(([label, to]) => (
                <SiteLink key={label} to={to}>
                  {label}
                </SiteLink>
              ))}
            </nav>
          ))}
        </div>
        <div className="site-wrap site-footer__base">
          <span>
            © 2026 AppFit, Inc. All rights reserved. This is a design prototype: people, quotes,
            ratings and prices are examples, and forms don’t send anything.
          </span>
          <span className="site-footer__legal">
            {LEGAL.map(([label, to]) => (
              <SiteLink key={label} to={to}>
                {label}
              </SiteLink>
            ))}
          </span>
        </div>
      </footer>
    </div>
  );
}
