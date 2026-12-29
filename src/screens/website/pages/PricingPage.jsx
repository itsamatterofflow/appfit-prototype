/** /pricing: plans, a plan finder, the comparison table and common questions. */
import { useState } from 'react';
import Icon from '../../../components/Icon/Icon';
import { Chips, CloseBand, Faq, SiteLink, TableScroll, Toggle } from '../parts';
import Plan from '../Plan';
import { BILLING_OPTIONS, PRICES } from '../plans';
import SitePage from '../SitePage';

const PLANS = [
  {
    name: 'Starter',
    text: 'For small teams getting their first weekly report.',
    features: [
      '1 data source',
      '3 editors',
      'Weekly email summary',
      'Unlimited Viewers',
      'Email support',
    ],
  },
  {
    name: 'Growth',
    popular: true,
    text: 'For product teams who act on metrics every week.',
    features: [
      '2 data sources',
      '10 editors',
      'Alerts in Slack and email',
      'Experiment tracking',
      'Goals and 2 years of history',
      'Priority support',
    ],
  },
  {
    name: 'Business',
    text: 'For companies with many teams and products.',
    features: [
      'Unlimited data sources',
      'Unlimited editors',
      'SSO and audit log',
      'Custom metrics',
      'Dedicated success manager',
    ],
  },
];

/* Per plan: text, or true/false for included or not. */
const COMPARE = [
  [
    'Data',
    [
      ['Data sources', '1', '2', 'Unlimited'],
      ['History', '12 weeks', '2 years', 'Unlimited'],
      ['Warehouse sources (planned)', false, false, true],
    ],
  ],
  [
    'Reports',
    [
      ['Weekly email summary', true, true, true],
      ['Alerts in Slack and email', false, true, true],
      ['Experiment tracking', false, true, true],
      ['Custom metrics', false, false, true],
    ],
  ],
  [
    'Team',
    [
      ['Editors', '3', '10', 'Unlimited'],
      ['Viewers', 'Unlimited, free', 'Unlimited, free', 'Unlimited, free'],
    ],
  ],
  [
    'Security',
    [
      ['SSO (SAML)', false, false, true],
      ['Audit log', false, false, true],
    ],
  ],
  ['Support', [['Support', 'Email', 'Priority email and chat', 'Dedicated manager']]],
];

const QUESTIONS = [
  [
    'Who counts as an editor?',
    'Anyone who connects sources or builds and edits metrics. People who only read the summary or charts are Viewers, and Viewers are free on every plan.',
  ],
  [
    'What happens when the free trial ends?',
    'You pick a plan or your account pauses. We keep your setup for 30 days, so you can come back without starting over.',
  ],
  [
    'Can I change plans later?',
    'Yes. Upgrades start right away and we charge the difference for the rest of the month. Downgrades start at your next bill.',
  ],
  [
    'Do you offer discounts?',
    'Annual billing saves 20%. Nonprofits and schools get 50% off Growth. Ask us through the contact page.',
  ],
  [
    'How much does an AppFit weekly metrics report cost?',
    'Plans start at $29 a month, or $23 a month billed yearly. Every plan includes the weekly summary.',
  ],
];

/** The smallest plan that covers the answers, and why. */
function suggest({ sources, editors, sso }) {
  if (sso) return ['Business', 'SSO comes with Business. Talk to sales for a quote.'];
  if (sources > 2) {
    return ['Business', 'More than 2 data sources needs Business. Talk to sales for a quote.'];
  }
  if (editors > 10) {
    return ['Business', 'More than 10 editors needs Business. Talk to sales for a quote.'];
  }
  if (sources > 1 || editors > 3) {
    return [
      'Growth',
      'Covers up to 2 sources and 10 editors, plus alerts and experiment tracking.',
    ];
  }
  return ['Starter', 'Covers 1 source and up to 3 editors. Upgrade when you add a second source.'];
}

function PlanFinder({ annual }) {
  const [sources, setSources] = useState(1);
  const [editors, setEditors] = useState(4);
  const [sso, setSso] = useState(false);
  const [plan, why] = suggest({ sources, editors, sso });
  const price = PRICES[plan]?.[annual ? 'annual' : 'monthly'];

  return (
    <section className="site-section">
      <div className="site-wrap site-split site-split--top">
        <div className="site-stack">
          <h2>Which plan fits your team?</h2>
          <p className="site-lede">Answer three questions. You can switch plans any time.</p>
        </div>
        <div className="site-card site-finder">
          <div className="site-range">
            <b id="site-sources">Data sources you want to connect</b>
            <Chips
              labelledBy="site-sources"
              value={sources}
              onChange={setSources}
              options={[1, 2, 3, 4].map((n) => ({ value: n, label: n === 4 ? '4+' : n }))}
            />
          </div>
          <div className="site-range">
            <label htmlFor="site-editors">
              <span>People who build metrics</span>
              <span>{editors}</span>
            </label>
            <input
              id="site-editors"
              type="range"
              min="1"
              max="25"
              value={editors}
              onChange={(e) => setEditors(Number(e.target.value))}
              aria-describedby="site-editors-note"
            />
            <p id="site-editors-note" className="site-small">
              Viewers do not count. Invite as many as you want.
            </p>
          </div>
          <label className="site-check">
            <input type="checkbox" checked={sso} onChange={(e) => setSso(e.target.checked)} />
            We need single sign-on (SSO)
          </label>
          <div className="site-card site-finder__result" role="status">
            <p className="site-small">We suggest</p>
            <p className="site-finder__plan">
              <b>{plan}</b> {price ? `$${price} a month` : 'custom price'}
            </p>
            <p>{why}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Cell({ value }) {
  if (value === true) return <Icon name="check" size={18} label="Included" />;
  if (value === false) {
    return (
      <span className="site-small">
        <span aria-hidden="true">–</span>
        <span className="visually-hidden">Not included</span>
      </span>
    );
  }
  return value;
}

function Compare() {
  return (
    <section className="site-section site-section--tint">
      <div className="site-wrap site-stack site-stack--wide">
        <h2>Compare AppFit plans</h2>
        <TableScroll label="Compare AppFit plans">
          <table className="site-table site-table--compare">
            <thead>
              <tr>
                <th scope="col">Feature</th>
                {PLANS.map((p) => (
                  <th key={p.name} scope="col">
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            {COMPARE.map(([group, rows]) => (
              <tbody key={group}>
                <tr>
                  <th colSpan={4} scope="rowgroup" className="site-table__group">
                    {group}
                  </th>
                </tr>
                {rows.map(([feature, ...values]) => (
                  <tr key={feature}>
                    <th scope="row">{feature}</th>
                    {values.map((value, i) => (
                      <td key={PLANS[i].name}>
                        <Cell value={value} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </TableScroll>
      </div>
    </section>
  );
}

export default function PricingPage() {
  const [annual, setAnnual] = useState(false);
  return (
    <SitePage title="Pricing">
      <section className="site-section--tint">
        <div className="site-wrap site-pricing site-pricing--page">
          <div className="site-intro site-intro--center">
            <h1 tabIndex={-1}>AppFit pricing: plans from $29 a month, Viewers always free</h1>
            <p>
              Pay for the people who build metrics. Everyone who reads the summary is free. Every
              plan starts with a 14-day trial, no credit card.
            </p>
          </div>
          <Toggle
            label="Billing period"
            value={annual}
            onChange={setAnnual}
            options={BILLING_OPTIONS}
          />
          <h2 className="visually-hidden">Plans</h2>
          <div className="site-plans">
            {PLANS.map((plan) => (
              <Plan key={plan.name} {...plan} annual={annual} />
            ))}
          </div>
        </div>
      </section>

      <PlanFinder annual={annual} />
      <Compare />

      <section className="site-section">
        <div className="site-wrap site-aside-grid">
          <div className="site-stack">
            <h2>Pricing questions</h2>
            <p className="site-lede">
              Still unsure? <SiteLink to="/contact">Ask Ana</SiteLink>. She replies within one
              business day.
            </p>
          </div>
          <Faq items={QUESTIONS} />
        </div>
      </section>

      <CloseBand title="Start free, pick a plan later">
        14 days with every Growth feature. No credit card needed.
      </CloseBand>
    </SitePage>
  );
}
