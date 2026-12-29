/** /solutions/product-managers: a product manager's week, day by day. */
import { useState } from 'react';
import { CloseBand, SiteLink, TableScroll } from '../parts';
import SitePage from '../SitePage';
import { Quote, SolutionHero } from './SolutionParts';

/* rows: [label, value, tone] shown in the small app card */
const DAYS = [
  {
    day: 'Mon',
    time: '8:00 AM',
    title: 'The summary is waiting',
    text: 'Before standup you know adoption went up and onboarding step 3 lost people. You walk in with the one thing to talk about.',
    saved: 'About 1 hour saved on prep',
    card: 'Weekly Summary',
    rows: [
      ['Feature adoption', '▲ 38%', 'good'],
      ['Onboarding finish', '▼ 61%', 'bad'],
      ['Weekly active users', '▲ 4%', 'good'],
    ],
  },
  {
    day: 'Tue',
    time: '10:00 AM',
    title: 'Sprint planning uses the same numbers',
    text: 'Engineering, design and you look at one list. The fix for step 3 goes to the top without a debate about whose dashboard is right.',
    saved: 'Planning down to 20 minutes',
    card: 'Sprint priorities',
    rows: [
      ['Fix onboarding step 3', 'P1', 'bad'],
      ['Budgets screen polish', 'P2', 'info'],
      ['Step 5 (paused)', 'Later', 'soft'],
    ],
  },
  {
    day: 'Wed',
    time: '2:00 PM',
    title: 'An alert catches a bad release',
    text: 'Android crashes spike after 4.2. AppFit posts to Slack with the release next to the drop, and Sam rolls it back the same afternoon.',
    saved: 'Found in hours, not at month end',
    card: 'Alert in #product',
    rows: [
      ['Android installs', '▼ 31%', 'bad'],
      ['After release', '4.2', 'info'],
      ['Rolled back', '3:40 PM', 'good'],
    ],
  },
  {
    day: 'Thu',
    time: '11:00 AM',
    title: 'You check if the fix worked',
    text: 'Step 3 finish rate is back up. You add a note to the metric so next week’s summary explains the jump.',
    saved: 'No analyst ticket needed',
    card: 'Onboarding step 3',
    rows: [
      ['Before fix', '48%', 'bad'],
      ['After fix', '67%', 'good'],
      ['Note added', 'Copy change', 'info'],
    ],
  },
  {
    day: 'Fri',
    time: '4:00 PM',
    title: 'Leadership already knows',
    text: 'Dana read Monday’s summary as a Viewer. Nobody asks you for a Friday status deck.',
    saved: 'No status meeting',
    card: 'Read by',
    rows: [
      ['Dana (CEO)', 'Read Mon', 'good'],
      ['Ana (Design)', 'Read Mon', 'good'],
      ['Sam (Eng)', 'Read Tue', 'good'],
    ],
  },
];

const STARTERS = [
  [
    'Feature adoption',
    'Shows if what you shipped gets used',
    'Fewer than 20% try it in the first 2 weeks',
  ],
  [
    'Onboarding finish rate',
    'Where new users give up',
    'One step loses 15 points more than last week',
  ],
  ['Weekly active users', 'The pulse of the whole product', 'It drops two weeks in a row'],
  ['Retention, week 4', 'If people come back after the novelty', 'It moves 3 points either way'],
];

function Week() {
  const [index, setIndex] = useState(0);
  const day = DAYS[index];
  return (
    <section className="site-section">
      <div className="site-wrap">
        <div className="site-intro">
          <h2>A product manager’s week with AppFit</h2>
          <p>Pick a day to see what AppFit does and what you do with it.</p>
        </div>
        <div role="group" aria-label="Day of the week" className="site-days">
          {DAYS.map((d, i) => (
            <button
              key={d.day}
              type="button"
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            >
              <b>{d.day}</b>
              <span>{d.time}</span>
            </button>
          ))}
        </div>
        <div className="site-split site-split--top" aria-live="polite">
          <div className="site-day">
            <h3>{day.title}</h3>
            <p>{day.text}</p>
            <p className="is-good">{day.saved}</p>
          </div>
          <div className="site-card site-day__card">
            <p className="site-label">{day.card}</p>
            <ul role="list">
              {day.rows.map(([label, value, tone]) => (
                <li key={label} className="site-card">
                  <span>{label}</span>
                  <b className={`is-${tone}`}>{value}</b>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function ProductManagers() {
  return (
    <SitePage title="For product managers">
      <SolutionHero
        title="Weekly product metrics for PMs, without building the report"
        text="Know what your last release did before Monday standup. AppFit turns your Amplitude or Segment events into a short summary your whole team reads."
      >
        <div className="site-solution__head">
          <p>Weekly Summary</p>
          <span className="site-small">Mon 8:00 AM</span>
        </div>
        <p>
          <b className="is-good">▲ Feature adoption 38%.</b> Budgets screen drove most of it.
        </p>
        <p>
          <b className="is-bad">▼ Onboarding finish rate 61%.</b> Step 3 lost the most people.
        </p>
        <p>
          <b className="is-info">Your call:</b> fix step 3 before adding step 5.
        </p>
      </SolutionHero>

      <Week />

      <Quote name="Matt Reyes" detail="Product Manager at Tally">
        I stopped making the Monday deck. The summary says what moved and I spend that hour on the
        fix instead.
      </Quote>

      <section className="site-section site-section--tint">
        <div className="site-wrap site-stack site-stack--wide">
          <h2>Product metrics PMs start with</h2>
          <TableScroll label="Product metrics PMs start with">
            <table className="site-table">
              <thead>
                <tr>
                  <th scope="col">Metric</th>
                  <th scope="col">Why it matters</th>
                  <th scope="col">AppFit flags it when</th>
                </tr>
              </thead>
              <tbody>
                {STARTERS.map(([metric, why, when]) => (
                  <tr key={metric}>
                    <th scope="row">{metric}</th>
                    <td>{why}</td>
                    <td>{when}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScroll>
          <SiteLink to="/guides/product-metrics" className="site-link">
            Read the product metrics guide →
          </SiteLink>
        </div>
      </section>

      <CloseBand title="Get your first summary before next standup">
        Free for 14 days. Connect a source today and it arrives tomorrow at 8 AM.
      </CloseBand>
    </SitePage>
  );
}
