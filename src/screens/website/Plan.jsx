/**
 * Plan: one pricing card, used on the front page and on /pricing.
 * Props: name, text, features, popular, annual, ctaClass (style of the trial button)
 */
import { Link } from 'react-router';
import Icon from '../../components/Icon/Icon';
import { Cta } from './parts';
import { PRICES } from './plans';

export default function Plan({ name, text, features, popular, annual, ctaClass = '' }) {
  const price = PRICES[name];
  const billing = annual ? `Billed $${price?.annual * 12} a year` : 'Billed monthly';
  return (
    <article className={`site-plan ${popular ? 'site-plan--popular' : ''}`}>
      <p className="site-plan__flag">{popular && <span>Most popular</span>}</p>
      <h3>{name}</h3>
      <p className="site-plan__text">{text}</p>
      <p className="site-plan__price">
        {price ? (
          <>
            ${annual ? price.annual : price.monthly}
            <span> /month</span>
          </>
        ) : (
          'Custom'
        )}
      </p>
      <p className="site-plan__billing">{price ? billing : 'Annual contract'}</p>
      {price ? (
        <Cta className={ctaClass} />
      ) : (
        <Link to="/contact" className="site-btn site-btn--outline">
          Talk to sales
        </Link>
      )}
      <ul role="list">
        {features.map((f) => (
          <li key={f}>
            <Icon name="check" />
            {f}
          </li>
        ))}
      </ul>
    </article>
  );
}
