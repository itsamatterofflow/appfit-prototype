/** Hero and quote shared by the three Solutions pages. */
import { NavLink } from 'react-router';
import { Cta, LiveDemo } from '../parts';

const AUDIENCES = [
  ['Product managers', '/solutions/product-managers'],
  ['Growth teams', '/solutions/growth'],
  ['Executives', '/solutions/executives'],
];

/** children: the example card on the right */
export function SolutionHero({ title, text, children }) {
  return (
    <section className="site-section--tint">
      <div className="site-wrap site-solution">
        <nav aria-label="Solutions" className="site-chips">
          {AUDIENCES.map(([label, to]) => (
            <NavLink key={to} to={to} className="site-chip">
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="site-split">
          <div className="site-stack site-stack--loose">
            <h1 tabIndex={-1}>{title}</h1>
            <p className="site-lede">{text}</p>
            <div className="site-actions">
              <Cta className="site-btn--large" />
              <LiveDemo className="site-link">Try the live demo</LiveDemo>
            </div>
            <p className="site-small">14-day free trial · No credit card · Viewers always free</p>
          </div>
          <div className="site-card site-solution__card">{children}</div>
        </div>
      </div>
    </section>
  );
}

export function Quote({ name, detail, children }) {
  return (
    <section className="site-quote">
      <figure className="site-wrap">
        <span className="site-person__initial" aria-hidden="true">
          {name[0]}
        </span>
        <div>
          <blockquote>“{children}”</blockquote>
          <figcaption>
            {name}, {detail}
          </figcaption>
        </div>
      </figure>
    </section>
  );
}
