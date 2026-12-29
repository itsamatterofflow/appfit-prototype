/** /solutions/executives: the Monday email, short or in full. */
import { useState } from 'react';
import { CloseBand, Faq, Toggle } from '../parts';
import SitePage from '../SitePage';
import { Quote, SolutionHero } from './SolutionParts';

const TEAMS = [
  [
    'Revenue',
    '$18,420 ▲ 6%',
    'good',
    'Annual plans were a third of new sales. Paid conversions up 11% after the pricing page update.',
  ],
  [
    'Product',
    '3,910 users ▲ 4%',
    'good',
    'The new budgets screen drove most of the gain. Onboarding step 3 is being fixed this sprint.',
  ],
  [
    'Growth',
    'Sign ups ▼ 12%, fix live',
    'warn',
    'A shorter sign-up form went into an A/B test Tuesday. Variant B is ahead by 9 points.',
  ],
  [
    'Mobile',
    '1 release rolled back',
    'bad',
    'Android 4.2 cut installs 31% on Tuesday. Rolled back Wednesday, normal by Thursday.',
  ],
];

const QUESTIONS = [
  [
    '“How are we doing this week?”',
    'The summary answers it at 8 AM: what went up, what went down, and by how much compared with last week and last year.',
  ],
  [
    '“Why did that number drop?”',
    'Each drop comes with what happened right before it, like a release or a pricing change, and who owns the fix.',
  ],
  [
    '“Is the team on top of it?”',
    'You see who shipped what and which tests are running. Owners add notes, so the next summary explains the result.',
  ],
  [
    '“Can the board see this?”',
    'Add board members as Viewers. Viewers are free and read the same summary you do.',
  ],
];

function CompanySummary() {
  const [full, setFull] = useState(true);
  return (
    <section className="site-section">
      <div className="site-wrap site-split site-split--top">
        <div className="site-stack site-sticky">
          <h2>A company metrics summary you can read in two minutes</h2>
          <p className="site-lede">
            Every team’s numbers roll up into one email. Switch the view to see how much detail you
            want.
          </p>
          <Toggle
            label="Detail level"
            value={full}
            onChange={setFull}
            options={[
              { value: false, label: 'Headlines' },
              { value: true, label: 'Full summary' },
            ]}
          />
          <p className="site-small" role="status">
            {full ? 'About 2 minutes to read' : 'About 20 seconds to read'}
          </p>
        </div>
        <ul role="list" className="site-card site-rows site-teams">
          {TEAMS.map(([team, headline, tone, detail]) => (
            <li key={team}>
              <p>
                <b>{team}</b>
                <b className={`is-${tone}`}>{headline}</b>
              </p>
              {full && <p>{detail}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function Executives() {
  return (
    <SitePage title="For executives">
      <SolutionHero
        title="Company metrics for executives, in one Monday email"
        text="Stop waiting on status decks. AppFit sends leaders a plain summary of every team’s numbers, and Viewers never cost a seat."
      >
        <div className="site-mail">
          <p className="site-mail__from">
            <span>From: AppFit</span>
            <span>Mon 8:00 AM</span>
          </p>
          <p>
            <b>Your week in 4 lines</b>
            Revenue $18,420, up 6%. Users 3,910, up 4%. One bad Android release, rolled back in a
            day. Retention up 3 points since the checklist.
          </p>
        </div>
      </SolutionHero>

      <CompanySummary />

      <Quote name="Dana Cole" detail="CEO at Tally, replying to the team">
        Read the Monday summary. No questions this week. Nice work on the sign-up test.
      </Quote>

      <section className="site-section site-section--tint">
        <div className="site-wrap site-stack site-stack--wide">
          <h2>Questions you stop asking in Monday meetings</h2>
          <Faq items={QUESTIONS} />
        </div>
      </section>

      <CloseBand title="Give your leadership team a Monday summary">
        Free for 14 days, and Viewers are always free. Your team connects a source and you get the
        first email tomorrow.
      </CloseBand>
    </SitePage>
  );
}
