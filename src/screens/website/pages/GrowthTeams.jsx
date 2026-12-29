/** /solutions/growth: A/B tests next to the metrics they move. */
import { useState } from 'react';
import Meter from '../Meter';
import { CloseBand, Tag } from '../parts';
import SitePage from '../SitePage';
import { Quote, SolutionHero } from './SolutionParts';

/* variants: [name, percent]; winner: index of the variant that is ahead, once it's clear */
const TESTS = [
  {
    name: 'Sign-up form length',
    meta: '4 days · Sign Ups',
    metric: 'Sign up rate',
    variants: [
      ['A · 6 fields', 31],
      ['B · 3 fields', 40],
    ],
    winner: 1,
    verdict: 'B is winning',
    tone: 'good',
    facts: [
      ['Visitors', '8,240'],
      ['Lift', '+9 pts'],
      ['Confidence', '96%'],
    ],
    next: 'Ship B to everyone. Next, test removing the phone number field.',
  },
  {
    name: 'Onboarding checklist',
    meta: '11 days · Retention',
    metric: 'Week 1 retention',
    variants: [
      ['A · No checklist', 42],
      ['B · Checklist', 45],
    ],
    verdict: 'Too early',
    tone: 'neutral',
    facts: [
      ['New users', '2,960'],
      ['Lift', '+3 pts'],
      ['Confidence', '71%'],
    ],
    next: 'Keep it running one more week. AppFit will tell you when it is clear.',
  },
  {
    name: 'Annual plan banner',
    meta: '9 days · Revenue',
    metric: 'Annual plan share',
    variants: [
      ['A · No banner', 28],
      ['B · Banner', 26],
    ],
    winner: 0,
    verdict: 'B is losing',
    tone: 'bad',
    facts: [
      ['Checkouts', '1,104'],
      ['Lift', '−2 pts'],
      ['Confidence', '88%'],
    ],
    next: 'Stop the test. The banner pulled attention from the monthly button.',
  },
];

const TIMELINE = [
  [
    'Mon 8 AM',
    'The summary flags Sign Ups down 12% while Installs held steady. The problem is the sign-up screen, not traffic.',
  ],
  [
    'Mon 11 AM',
    'You write the test: a 3-field form against the 6-field one. AppFit links the test to Sign Ups.',
  ],
  ['Tue 9 AM', 'The test is live. AppFit tracks both variants in the weekly view.'],
  [
    'Fri',
    'Variant B is ahead by 9 points. Next Monday’s summary calls it so the whole team sees the result.',
  ],
];

function Tests() {
  const [index, setIndex] = useState(0);
  const test = TESTS[index];
  return (
    <section className="site-section">
      <div className="site-wrap">
        <div className="site-intro">
          <h2>Track A/B tests next to the metrics they move</h2>
          <p>
            Pick a test. AppFit shows each variant against the weekly metric it was meant to change,
            so you know when to call it.
          </p>
        </div>
        <div className="site-tests">
          <div role="group" aria-label="Experiments" className="site-tests__list">
            {TESTS.map((t, i) => (
              <button
                key={t.name}
                type="button"
                className="site-pick"
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
              >
                <b>{t.name}</b>
                <span>{t.meta}</span>
              </button>
            ))}
          </div>
          <div className="site-card site-test" aria-live="polite">
            <div className="site-app__title">
              <h3>{test.metric}</h3>
              <Tag tone={test.tone}>{test.verdict}</Tag>
            </div>
            {/* Keyed by position so the bars slide between tests. Bars run 0 to 50%. */}
            {test.variants.map(([name, percent], i) => (
              <Meter
                key={i}
                label={name}
                value={`${percent}%`}
                percent={percent * 2}
                good={test.winner === i}
                alt={i === 1 && test.winner !== 1}
                large
              />
            ))}
            <dl>
              {test.facts.map(([label, value]) => (
                <div key={label} className="site-card">
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <p>{test.next}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function GrowthTeams() {
  return (
    <SitePage title="For growth teams">
      <SolutionHero
        title="Growth metrics that tell you which test to run next"
        text="AppFit spots the drop, points at the step that caused it and tracks the A/B test you launch to fix it. All in the same weekly view."
      >
        <div className="site-solution__head">
          <p>Sign-up form test</p>
          <Tag tone="good">B is winning</Tag>
        </div>
        <Meter label="A · 6 fields" value="31%" percent={31} />
        <Meter label="B · 3 fields" value="40%" percent={40} good />
        <p className="site-small">Launched 24 hours after the summary flagged a 12% drop.</p>
      </SolutionHero>

      <Tests />

      <Quote name="Matt Reyes" detail="Product Manager at Tally">
        Sign ups dropped 12% on Monday. Our A/B test was live by Tuesday. We used to find out a
        month later.
      </Quote>

      <section className="site-section site-section--tint">
        <div className="site-wrap site-aside-grid">
          <h2>From flagged metric to running test in a day</h2>
          <ol role="list" className="site-timeline">
            {TIMELINE.map(([time, text]) => (
              <li key={time}>
                <b>{time}</b>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <CloseBand title="Find your next test this week">
        Free for 14 days. Connect Amplitude or Segment and your first summary arrives tomorrow.
      </CloseBand>
    </SitePage>
  );
}
