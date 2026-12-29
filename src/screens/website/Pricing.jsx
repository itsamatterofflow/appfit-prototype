/**
 * Pricing: the front page's three plans with a monthly/annual toggle.
 * The full comparison is on /pricing (PricingPage).
 */
import { useState } from 'react';
import { Toggle } from './parts';
import Plan from './Plan';
import { BILLING_OPTIONS } from './plans';

const PLANS = [
  {
    name: 'Starter',
    text: 'For small teams getting their first weekly report.',
    features: ['1 data source', 'Weekly email report', 'Unlimited Viewers', 'Email support'],
  },
  {
    name: 'Growth',
    popular: true,
    text: 'For product teams who act on metrics every week.',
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
    features: [
      'Unlimited data sources',
      'SSO and audit log',
      'Custom metrics',
      'Dedicated success manager',
    ],
  },
];

export default function Pricing() {
  const [annual, setAnnual] = useState(false);
  return (
    <section id="pricing" className="site-section">
      <div className="site-wrap site-pricing">
        <div className="site-intro site-intro--center">
          <h2>Pricing that grows with your team</h2>
          <p>Start with a 14-day free trial on any plan. No credit card required.</p>
        </div>
        <Toggle
          label="Billing period"
          value={annual}
          onChange={setAnnual}
          options={BILLING_OPTIONS}
        />
        <div className="site-plans">
          {PLANS.map((plan) => (
            <Plan
              key={plan.name}
              {...plan}
              annual={annual}
              ctaClass={plan.popular ? '' : 'site-btn--outline'}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
