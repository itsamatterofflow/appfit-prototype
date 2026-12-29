/** AppPreview: the small working copy of the app on the Features page, with example data. */
import { useState } from 'react';
import Icon from '../../components/Icon/Icon';
import Logo from '../../components/Logo/Logo';
import BarChart from './BarChart';
import { Person, Tag } from './parts';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEKS = [
  {
    label: 'Nov 17 to Nov 23',
    installs: [182, 176, 190, 201, 188, 160, 150],
    ios: 640,
    android: 607,
  },
  {
    label: 'Nov 24 to Nov 30',
    installs: [170, 185, 179, 192, 210, 171, 166],
    ios: 662,
    android: 611,
  },
  {
    label: 'Dec 1 to Dec 7',
    installs: [188, 140, 166, 178, 192, 205, 215],
    ios: 701,
    android: 583,
  },
  {
    label: 'Dec 8 to Dec 14',
    installs: [196, 204, 199, 214, 222, 208, 230],
    ios: 742,
    android: 731,
  },
];

function WeekTotals({ title, week, max }) {
  const width = (n) => ({ width: `${(n / max) * 50}%` });
  return (
    <div className="site-week">
      <p className="site-label">{title}</p>
      <p className="site-small">{week.label}</p>
      <p className="site-week__total">{(week.ios + week.android).toLocaleString('en-US')}</p>
      <div className="site-week__bar" aria-hidden="true">
        <span style={width(week.ios)} />
        <span className="is-android" style={width(week.android)} />
      </div>
      <p className="site-week__key">
        <span>
          <i className="site-dot" /> iOS {week.ios}
        </span>
        <span>
          <i className="site-dot is-android" /> Android {week.android}
        </span>
      </p>
    </div>
  );
}

function Metrics() {
  const [index, setIndex] = useState(2);
  const [bar, setBar] = useState(1);
  const week = WEEKS[index];
  const last = WEEKS[index - 1];
  const total = (w) => (w ? w.ios + w.android : 0);
  const max = Math.max(total(week), total(last));
  const go = (step) => {
    setIndex(index + step);
    setBar(-1);
  };
  return (
    <>
      <h3>Installs</h3>
      <div className="site-app__week">
        <span>This Week</span>
        <div className="site-stepper">
          <span aria-live="polite">{week.label}</span>
          <button type="button" aria-label="Previous week" disabled={!last} onClick={() => go(-1)}>
            <Icon name="chevron-left" size={12} />
          </button>
          <button
            type="button"
            aria-label="Next week"
            disabled={index === WEEKS.length - 1}
            onClick={() => go(1)}
          >
            <Icon name="chevron-right" size={12} />
          </button>
        </div>
      </div>
      <div className="site-app__metrics">
        <BarChart
          values={week.installs}
          labels={DAYS}
          selected={bar}
          onSelect={setBar}
          unit="Installs per day"
        />
        <div>
          <h4>Weekly Progress</h4>
          <div className="site-card">
            <WeekTotals title="This week" week={week} max={max} />
            {last && <WeekTotals title="Last week" week={last} max={max} />}
          </div>
        </div>
      </div>
    </>
  );
}

const SUMMARY = [
  [
    'good',
    'Up',
    'Weekly Active Users 3,910, up 4%',
    'Most of the gain came from the new budgets screen Priya shipped Thursday.',
  ],
  [
    'bad',
    'Down',
    'Android installs down 31% on Tuesday',
    'Right after release 4.2. Sam rolled it back Wednesday and installs were normal by Thursday.',
  ],
  [
    'info',
    'Shipped',
    '2 releases, 1 experiment',
    'Android 4.2 (Sam), budgets screen (Priya), shorter sign-up form test (Matt, 4 days in).',
  ],
];

function Summary() {
  return (
    <>
      <div className="site-app__title">
        <h3>Weekly Summary</h3>
        <span className="site-small">Tally · Growth team · Mon 8:00 AM</span>
      </div>
      {SUMMARY.map(([tone, tag, title, body]) => (
        <div key={tag} className="site-card site-summary-row">
          <Tag tone={tone}>{tag}</Tag>
          <p>
            <b>{title}</b>
            {body}
          </p>
        </div>
      ))}
      <p className="site-small">Sent to 14 people. 11 opened it before 10 AM.</p>
    </>
  );
}

const ALERTS = [
  ['Installs drop', 'Installs down 20% or more in a day'],
  ['Sign up conversion', 'Sign Ups per install below 45%'],
  ['Churn spike', 'Cancellations up 30% week over week'],
  ['Revenue milestone', 'Weekly revenue passes $20,000'],
];

function Alerts({ on, setOn }) {
  return (
    <>
      <h3>Alerts</h3>
      <ul role="list" className="site-card site-rows">
        {ALERTS.map(([name, rule], i) => (
          <li key={name} className="site-alert">
            <p>
              <b>{name}</b>
              {rule}
            </p>
            <button
              type="button"
              role="switch"
              className="site-switch"
              aria-checked={on[i]}
              aria-label={`${name} alert`}
              onClick={() => setOn(on.map((v, j) => (j === i ? !v : v)))}
            >
              <span />
            </button>
          </li>
        ))}
      </ul>
      <p className="site-small" role="status">
        {on.filter(Boolean).length} of {ALERTS.length} alerts on. They post to #growth in Slack and
        email the metric owner.
      </p>
    </>
  );
}

const TEAM = [
  ['Admin', 'Ana Ruiz (You)', 'Builds metrics'],
  ['Admin', 'Matt Reyes', 'Owns sign-up metrics'],
  ['Viewer', 'Dana Cole', 'Reads the summary'],
  ['Viewer', 'Sam Okafor', 'Reads the summary'],
  ['Viewer', 'Priya Shah', 'Reads the summary'],
];

function Team() {
  return (
    <>
      <h3>Team Members</h3>
      <ul role="list" className="site-card site-rows">
        {TEAM.map(([role, name, note]) => (
          <Person key={name} role={role} name={name} note={note} />
        ))}
      </ul>
      <p className="site-small">
        Admins build metrics. Viewers read the summary and are always free.
      </p>
    </>
  );
}

const VIEWS = ['Metrics', 'Summary', 'Alerts', 'Team'];

export default function AppPreview() {
  const [view, setView] = useState('Metrics');
  const [alerts, setAlerts] = useState([true, true, false, true]);
  return (
    <div className="site-app">
      <div className="site-app__side">
        <Logo />
        <div role="group" aria-label="App screens">
          {VIEWS.map((v) => (
            <button key={v} type="button" aria-pressed={v === view} onClick={() => setView(v)}>
              {v}
            </button>
          ))}
        </div>
      </div>
      <div className={`site-app__view ${view === 'Metrics' ? '' : 'is-narrow'}`}>
        {view === 'Metrics' && <Metrics />}
        {view === 'Summary' && <Summary />}
        {view === 'Alerts' && <Alerts on={alerts} setOn={setAlerts} />}
        {view === 'Team' && <Team />}
      </div>
    </div>
  );
}
