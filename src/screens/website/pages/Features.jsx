/** /features: a working preview of the app, what it replaces, and the phone view. */
import { useState } from 'react';
import AppPreview from '../AppPreview';
import BarChart from '../BarChart';
import { Chips, CloseBand, SiteLink } from '../parts';
import SitePage from '../SitePage';

const REPLACES = [
  [
    'A weekly summary in plain words',
    'Every Monday at 8 AM your team gets what went up, what went down and who shipped what. Nobody has to open a dashboard to know where things stand.',
    'Replaces the Monday slide deck',
  ],
  [
    'Metrics picked for your goal',
    'Pick a focus like getting new users or keeping them. AppFit suggests the metrics to start with and keeps 12 weeks of history next to each one.',
    'Replaces a blank dashboard',
  ],
  [
    'Alerts when a number moves',
    'Set a rule once, like Installs down 20% in a day. AppFit posts it to Slack or email with the release that came right before it.',
    'Replaces checking charts every morning',
  ],
  [
    'Viewers are always free',
    'Invite the whole company to read the summary. You only pay for the people who build metrics, so leadership stops asking for status updates.',
    'Replaces status update meetings',
  ],
];

const RANGES = {
  '7 days': {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    values: [188, 140, 166, 178, 192, 205, 215],
  },
  '12 weeks': {
    labels: Array.from({ length: 12 }, (_, i) => `Week ${i + 1}`),
    values: [1120, 1180, 1150, 1210, 1260, 1240, 1300, 1284, 1330, 1310, 1390, 1420],
  },
  '12 months': {
    labels: 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '),
    values: [4100, 4380, 4250, 4700, 4900, 5100, 4980, 5320, 5500, 5610, 5800, 6020],
  },
};

function PhoneReport() {
  const [range, setRange] = useState('7 days');
  const [bar, setBar] = useState(-1);
  return (
    <section className="site-section site-section--tint">
      <div className="site-wrap site-split">
        <div className="site-stack">
          <h2>Read the weekly metrics report on your phone</h2>
          <p className="site-lede">
            The summary and every chart work on mobile. Most people read theirs on Monday before
            their first meeting.
          </p>
          <Chips
            label="Time range"
            value={range}
            onChange={(r) => {
              setRange(r);
              setBar(-1);
            }}
            options={Object.keys(RANGES).map((r) => ({ value: r, label: r }))}
          />
        </div>
        <div className="site-phone">
          <div className="site-phone__screen">
            <div className="site-app__title">
              <h3>Installs</h3>
              <span className="site-small">Last {range}</span>
            </div>
            <BarChart {...RANGES[range]} selected={bar} onSelect={setBar} height={150} />
            <p className="site-card site-phone__note">
              <b className="is-bad">Down 12% on Tuesday.</b> Android installs dropped after the 4.2
              release.
            </p>
          </div>
          <div className="site-phone__tabs" aria-hidden="true">
            <span>Metrics</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Features() {
  return (
    <SitePage title="Features">
      <section className="site-section--tint">
        <div className="site-wrap site-page__hero">
          <h1 tabIndex={-1}>Product metrics features built around one weekly decision</h1>
          <p className="site-lede">
            AppFit connects to Amplitude or Segment, watches the metrics you pick and tells your
            team what changed. Click around the app below. It works the way the real one does.
          </p>
        </div>
        <div className="site-wrap site-features__app">
          <h2 className="visually-hidden">Try the app</h2>
          <AppPreview />
          <p className="site-small">
            Example data from a made-up team. Hover the bars, step through weeks, turn alerts on and
            off.
          </p>
        </div>
      </section>

      <section className="site-section">
        <div className="site-wrap">
          <div className="site-stack site-replaces__intro">
            <h2>What each feature replaces</h2>
            <p className="site-lede">
              Most teams already track metrics. The time goes into pulling them together and
              explaining them. These are the jobs AppFit takes off your plate.
            </p>
            <SiteLink to="/changelog" className="site-link">
              See what shipped this month →
            </SiteLink>
          </div>
          <div className="site-replaces">
            {REPLACES.map(([title, text, replaces]) => (
              <div key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
                <p className="is-good">{replaces}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PhoneReport />

      <CloseBand title="Try every feature free for 14 days">
        No credit card. Connect a source today and your first summary arrives tomorrow morning.
      </CloseBand>
    </SitePage>
  );
}
