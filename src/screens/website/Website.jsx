/**
 * Website: the public front page, at "/".
 * Design: "AppFit landing page, v6 (UX + marketing)" on the "Motion landing page" canvas
 * (https://claude.ai/artifact/GMdERjX1FYMSuZc8JE2SKQ). It is light only, so it uses the
 * fixed palette tokens and ignores dark mode.
 *
 * Links go to real screens where the prototype has them: sign up, sign in, the sections on
 * this page, and the live demo (one year of sample data, no sign-up). Pages that don't
 * exist yet say so in a toast (PageLink).
 *
 * Props: appPath (where "Open AppFit" goes; null when signed out)
 */
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import Logo from '../../components/Logo/Logo';
import { useToast } from '../../components/Toast/ToastContext';
import { useTimeline } from '../../context/TimelineContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { validateEmail } from '../../utils/validation';
import Calculator from './Calculator';
import HeroReport from './HeroReport';
import Outcomes from './Outcomes';
import Pricing from './Pricing';
import './Website.css';

/** A link to a page the prototype doesn't have. "#id" hrefs are sections on this page. */
function PageLink({ href, children, ...rest }) {
  const toast = useToast();
  const onClick = (e) => {
    if (href.startsWith('#')) return;
    e.preventDefault();
    toast.info('That page isn’t part of this prototype yet.');
  };
  return (
    <a href={href} onClick={onClick} {...rest}>
      {children}
    </a>
  );
}

function Cta({ appPath, className = '' }) {
  return (
    <Link to={appPath || '/sign-up'} className={`site-btn ${className}`}>
      {appPath ? 'Open AppFit' : 'Start free trial'}
    </Link>
  );
}

function LiveDemo() {
  const { switchTimeline, switching } = useTimeline();
  const navigate = useNavigate();
  async function open() {
    await switchTimeline('oneYear');
    navigate('/metrics');
  }
  return (
    <button type="button" className="site-textlink" onClick={open} disabled={switching}>
      {switching ? 'Opening the live demo…' : 'Or try the live demo first'}
    </button>
  );
}

function Newsletter() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  function submit(e) {
    e.preventDefault();
    const problem = validateEmail(email);
    setError(problem);
    setDone(!problem);
  }
  return (
    <form className="site-news" onSubmit={submit} noValidate>
      <label htmlFor="site-news">Get product metrics tips every month</label>
      <div className="site-news__row">
        <input
          id="site-news"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError('');
            setDone(false);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby="site-news-status"
        />
        <button type="submit" className="site-btn">
          {done ? 'Subscribed ✓' : 'Subscribe'}
        </button>
      </div>
      <p id="site-news-status" className="site-news__error" role="status">
        {error}
      </p>
    </form>
  );
}

const NAV = [
  ['Product', '#outcomes'],
  ['Customers', '#customers'],
  ['Integrations', '/integrations'],
  ['Pricing', '#pricing'],
  ['Resources', '/resources'],
];

const FOOTER = [
  [
    'Product',
    [
      ['Features', '#outcomes'],
      ['Integrations', '/integrations'],
      ['Pricing', '#pricing'],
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
      ['Customers', '#customers'],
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

export default function Website({ appPath = null }) {
  useDocumentTitle();
  // Leaving from far down the page: start the next screen at its top.
  useEffect(() => () => window.scrollTo({ top: 0 }), []);

  return (
    <div className="site">
      <a className="skip-link" href="#site-main">
        Skip to content
      </a>
      <div className="site-announce">
        New: Segment integration is live. <PageLink href="/blog/segment">See what’s new →</PageLink>
      </div>

      <header className="site-header">
        <nav aria-label="Main" className="site-wrap site-nav">
          <Link to="/" aria-label="AppFit home" className="site-logo">
            <Logo />
          </Link>
          <div className="site-nav__links">
            {NAV.map(([label, href]) => (
              <PageLink key={label} href={href}>
                {label}
              </PageLink>
            ))}
          </div>
          <div className="site-nav__actions">
            {!appPath && (
              <Link to="/sign-in" className="site-btn site-btn--ghost site-btn--small">
                Log in
              </Link>
            )}
            <Cta appPath={appPath} className="site-btn--small" />
          </div>
        </nav>
      </header>

      <main id="site-main" tabIndex={-1}>
        <section className="site-hero">
          <div className="site-wrap site-hero__grid">
            <div className="site-hero__copy">
              <h1>The weekly metrics report that tells your team what to fix by Tuesday.</h1>
              <p className="site-hero__lede">
                AppFit turns your Amplitude or Segment events into one Monday summary: what changed,
                by how much, and who shipped what. Product teams use it to start experiments, roll
                back bad releases and skip the slide deck.
              </p>
              <div className="site-actions">
                <Cta appPath={appPath} className="site-btn--large" />
                <PageLink href="/tour" className="site-tour">
                  <span aria-hidden="true">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M7 4l13 8-13 8z" />
                    </svg>
                  </span>
                  Watch the 90-second tour
                </PageLink>
              </div>
              <p className="site-hero__terms">14-day free trial · No credit card · ★ 4.8 on G2</p>
            </div>
            <HeroReport />
          </div>
        </section>

        <section id="customers" aria-label="What customers say" className="site-proof">
          <div className="site-wrap site-proof__row">
            <figure>
              <div className="site-proof__photo" aria-hidden="true">
                Matt
              </div>
              <div>
                <blockquote>
                  “Sign ups dropped 12% on Monday. Our A/B test was live by Tuesday. We used to find
                  out a month later.”
                </blockquote>
                <figcaption>
                  Matt Reyes, Product Manager at Tally ·{' '}
                  <PageLink href="/customers/tally">Read the story</PageLink>
                </figcaption>
              </div>
            </figure>
            {/* Customer logo slots: empty in the design until there are real logos. */}
            <div className="site-proof__logos" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
          </div>
        </section>

        <Outcomes />
        <Calculator cta={<Cta appPath={appPath} className="site-btn--large site-btn--navy" />} />
        <Pricing appPath={appPath} />

        <section className="site-close">
          <div className="site-wrap site-close__grid">
            <div>
              <h2>Your first summary is ready by tomorrow</h2>
              <p>
                14-day free trial, no credit card. Plans from $29 a month with unlimited Viewers.
              </p>
            </div>
            <div className="site-actions">
              <Cta appPath={appPath} className="site-btn--large" />
              {!appPath && <LiveDemo />}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="site-wrap site-footer__grid">
          <div className="site-footer__brand">
            <Logo />
            <Newsletter />
          </div>
          {FOOTER.map(([title, links]) => (
            <nav key={title} aria-label={title}>
              <b>{title}</b>
              {links.map(([label, href]) => (
                <PageLink key={label} href={href}>
                  {label}
                </PageLink>
              ))}
            </nav>
          ))}
        </div>
        <div className="site-wrap site-footer__base">
          <span>
            © 2026 AppFit, Inc. All rights reserved. This is a design prototype: people, quotes,
            ratings and prices are examples.
          </span>
          <span className="site-footer__legal">
            {LEGAL.map(([label, href]) => (
              <PageLink key={label} href={href}>
                {label}
              </PageLink>
            ))}
          </span>
        </div>
      </footer>
    </div>
  );
}
