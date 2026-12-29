/** /changelog: what shipped, filtered by type. */
import { useState } from 'react';
import EmailForm from '../EmailForm';
import { CloseBand, SiteLink, Tag } from '../parts';
import SitePage from '../SitePage';

/* chips: [text, dot color]; link: [label, href] */
const ENTRIES = [
  {
    date: '2026-12-15',
    type: 'New',
    title: 'Segment integration is live',
    text: 'Add AppFit as a Segment destination and pick the events to watch. Setup takes about 10 minutes.',
    chips: [
      ['Segment connected', '#00ab5a'],
      ['42 events found', '#1a8cff'],
    ],
    link: ['Set up Segment', '/integrations?tool=segment'],
  },
  {
    date: '2026-12-01',
    type: 'Improved',
    title: 'Summaries split iOS and Android',
    text: 'When a metric moves on one platform only, the summary says so and names the release that came before it.',
    chips: [
      ['iOS 701', '#1a8cff'],
      ['Android 583', '#4fe0b0'],
    ],
  },
  {
    date: '2026-11-17',
    type: 'New',
    title: 'Alerts in Slack',
    text: 'Send any alert to a Slack channel. Each one links to the metric and the release next to the change.',
    link: ['Read the alerts guide', '/guides/alerts'],
  },
  {
    date: '2026-11-17',
    type: 'Fixed',
    title: 'Weeks now start in your time zone',
    text: 'Teams west of UTC saw Sunday night counted in the next week. Weeks now follow the time zone in project settings.',
  },
  {
    date: '2026-11-03',
    type: 'Improved',
    title: 'The 12-month view loads twice as fast',
    text: 'We precompute monthly totals, so long ranges open in under a second.',
  },
  {
    date: '2026-10-20',
    type: 'New',
    title: 'Goals and history',
    text: 'Set a weekly goal for any metric and see two years of history next to it. On Growth and Business.',
    chips: [
      ['Goal 1,300', '#13e27f'],
      ['This week 1,284', '#1a8cff'],
    ],
  },
  {
    date: '2026-10-06',
    type: 'Fixed',
    title: 'CSV export uses current metric names',
    text: 'Renamed metrics showed their old names in exports. Exports now match what you see in the app.',
  },
  {
    date: '2026-09-22',
    type: 'New',
    title: 'Free Viewer role',
    text: 'Invite anyone to read summaries and charts without using a paid seat.',
    link: ['Invite your team', '/help/viewers'],
  },
  {
    date: '2026-09-08',
    type: 'Improved',
    title: 'Metric details show a planning view',
    text: 'Each metric now has a week-by-week table you can paste into planning docs.',
  },
  {
    date: '2026-08-25',
    type: 'New',
    title: 'Anomaly alerts',
    text: 'AppFit flags moves that are outside the normal range for that day of the week, with no rule to set up.',
  },
];

const TYPES = ['All', 'New', 'Improved', 'Fixed'];
const TONE = { New: 'good', Improved: 'info', Fixed: 'warn' };
const FIRST = 6; // entries shown before "Show older updates"

const ofType = (type) => ENTRIES.filter((e) => type === 'All' || e.type === type);
const formatDate = (iso) =>
  new Date(`${iso}T12:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

function Entry({ entry }) {
  return (
    <article className="site-entry">
      <time dateTime={entry.date}>{formatDate(entry.date)}</time>
      <div>
        <Tag tone={TONE[entry.type]}>{entry.type}</Tag>
        <h2>{entry.title}</h2>
        <p>{entry.text}</p>
        {entry.chips && (
          <ul role="list" className="site-card">
            {entry.chips.map(([text, color]) => (
              <li key={text} className="site-card">
                <i className="site-dot" style={{ background: color }} />
                {text}
              </li>
            ))}
          </ul>
        )}
        {entry.link && (
          <SiteLink to={entry.link[1]} className="site-link">
            {entry.link[0]} →
          </SiteLink>
        )}
      </div>
    </article>
  );
}

export default function Changelog() {
  const [type, setType] = useState('All');
  const [older, setOlder] = useState(false);
  const matches = ofType(type);
  const shown = older ? matches : matches.slice(0, FIRST);

  return (
    <SitePage title="Changelog">
      <section className="site-section--tint">
        <div className="site-wrap site-changelog__hero">
          <div className="site-stack">
            <h1 tabIndex={-1}>AppFit changelog</h1>
            <p className="site-lede">
              What we shipped and fixed, every two weeks. Most of it came from customer requests.
            </p>
          </div>
          <EmailForm
            id="site-changelog-email"
            label="Get updates by email (optional)"
            buttonClass="site-btn--outline"
            done="Subscribed. Next update lands Dec 29."
          >
            <SiteLink to="/changelog/rss.xml">Or follow the RSS feed</SiteLink>
          </EmailForm>
        </div>
      </section>

      <section className="site-wrap site-changelog">
        <div role="group" aria-label="Filter updates" className="site-changelog__filters">
          {TYPES.map((t) => (
            <button key={t} type="button" aria-pressed={t === type} onClick={() => setType(t)}>
              <span>{t}</span>
              <span>{ofType(t).length}</span>
            </button>
          ))}
        </div>
        <div>
          {shown.map((entry) => (
            <Entry key={entry.title} entry={entry} />
          ))}
          {shown.length < matches.length && (
            <button
              type="button"
              className="site-btn site-btn--outline"
              onClick={() => setOlder(true)}
            >
              Show older updates
            </button>
          )}
        </div>
      </section>

      <CloseBand title="Try what shipped this month">
        Every update is on every plan during your 14-day trial.
      </CloseBand>
    </SitePage>
  );
}
