/**
 * Pricing: three plans with a monthly/annual toggle.
 * Props: appPath (signed-in people get "Open AppFit" instead of the trial)
 */
import { useState } from 'react';
import { Link } from 'react-router';
import Icon from '../../components/Icon/Icon';

const PLANS = [
  {
    name: 'Starter',
    text: 'For small teams getting their first weekly report.',
    monthly: 29,
    annual: 23,
    features: ['1 data source', 'Weekly email report', 'Unlimited Viewers', 'Email support'],
  },
  {
    name: 'Growth',
    popular: true,
    text: 'For product teams who act on metrics every week.',
    monthly: 79,
    annual: 63,
    features: [
      '2 data sources',
      'Anomaly alerts',
      'Slack posting',
      'Goals and history',
      'Priority support',
    ],
  },
  {
    name: 'Business',
    text: 'For companies with many teams and products.',
    cta: 'Talk to sales',
    features: [
      'Unlimited data sources',
      'SSO and audit log',
      'Custom metrics',
      'Dedicated success manager',
    ],
  },
];

function Plan({ plan, annual, appPath }) {
  const price = annual ? plan.annual : plan.monthly;
  const billing = annual ? `Billed $${plan.annual * 12} a year` : 'Billed monthly';
  return (
    <article className={`site-plan ${plan.popular ? 'site-plan--popular' : ''}`}>
      <p className="site-plan__flag">{plan.popular && <span>Most popular</span>}</p>
      <h3>{plan.name}</h3>
      <p className="site-plan__text">{plan.text}</p>
      <p className="site-plan__price">
        {price ? (
          <>
            ${price}
            <span> /month</span>
          </>
        ) : (
          'Custom'
        )}
      </p>
      <p className="site-plan__billing">{price ? billing : 'Annual contract'}</p>
      <Link
        to={appPath || '/sign-up'}
        className={`site-btn ${plan.popular ? '' : 'site-btn--outline'}`}
      >
        {appPath ? 'Open AppFit' : plan.cta || 'Start free trial'}
      </Link>
      <ul role="list">
        {plan.features.map((f) => (
          <li key={f}>
            <Icon name="check" />
            {f}
          </li>
        ))}
      </ul>
    </article>
  );
}

export default function Pricing({ appPath }) {
  const [annual, setAnnual] = useState(false);
  return (
    <section id="pricing" className="site-section">
      <div className="site-wrap site-pricing">
        <div className="site-intro site-intro--center">
          <h2>Pricing that grows with your team</h2>
          <p>Start with a 14-day free trial on any plan. No credit card required.</p>
        </div>
        <div role="group" aria-label="Billing period" className="site-toggle">
          <button type="button" aria-pressed={!annual} onClick={() => setAnnual(false)}>
            Monthly
          </button>
          <button type="button" aria-pressed={annual} onClick={() => setAnnual(true)}>
            Annual · save 20%
          </button>
        </div>
        <div className="site-plans">
          {PLANS.map((plan) => (
            <Plan key={plan.name} plan={plan} annual={annual} appPath={appPath} />
          ))}
        </div>
      </div>
    </section>
  );
}
