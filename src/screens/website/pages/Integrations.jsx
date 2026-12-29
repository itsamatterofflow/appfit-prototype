/** /integrations: search and filter tools, with setup steps for the picked one beside them. */
import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useToast } from '../../../components/Toast/ToastContext';
import { Chips, CloseBand, Cta, SiteLink, Tag } from '../parts';
import SitePage from '../SitePage';

const ANALYTICS = 'Product analytics';
const CUSTOMER = 'Customer data';
const WAREHOUSE = 'Warehouses';
const MESSAGING = 'Alerts and messaging';
const TYPES = ['All', ANALYTICS, CUSTOMER, WAREHOUSE, MESSAGING];

const TOOLS = [
  {
    name: 'Amplitude',
    color: '#1a8cff',
    type: ANALYTICS,
    status: 'Live',
    text: 'Read events and user properties from your Amplitude project.',
  },
  {
    name: 'Segment',
    color: '#00ab5a',
    type: CUSTOMER,
    status: 'Live',
    text: 'Add AppFit as a destination and pick the events to watch.',
  },
  {
    name: 'Mixpanel',
    color: '#7b4fd8',
    type: ANALYTICS,
    status: 'Beta',
    text: 'Import events from Mixpanel with a service account.',
  },
  {
    name: 'Google Analytics 4',
    color: '#e8710a',
    type: ANALYTICS,
    status: 'Beta',
    text: 'Track web sign ups and traffic next to app metrics.',
  },
  {
    name: 'RudderStack',
    color: '#13194c',
    type: CUSTOMER,
    status: 'Beta',
    text: 'Send events to AppFit the same way you send them anywhere else.',
  },
  {
    name: 'Slack',
    color: '#4a154b',
    type: MESSAGING,
    status: 'Live',
    text: 'Post the weekly summary and alerts to any channel.',
  },
  {
    name: 'Microsoft Teams',
    letter: 'T',
    color: '#4b53bc',
    type: MESSAGING,
    status: 'Beta',
    text: 'Get alerts in a Teams channel.',
  },
  {
    name: 'Email',
    letter: '@',
    color: '#555555',
    type: MESSAGING,
    status: 'Live',
    text: 'Send the summary to anyone, even people without an account.',
  },
  {
    name: 'Snowflake',
    color: '#0e7fa8',
    type: WAREHOUSE,
    status: 'Planned',
    votes: 212,
    text: 'Read metrics straight from tables you already model.',
  },
  {
    name: 'BigQuery',
    color: '#4285f4',
    type: WAREHOUSE,
    status: 'Planned',
    votes: 148,
    text: 'Use your BigQuery tables as a data source.',
  },
];

const TONE = { Live: 'good', Beta: 'info', Planned: 'neutral' };

const STEPS = {
  [ANALYTICS]: (n) => [
    [`Log in to ${n}`, `Open ${n} in another window. You need admin access.`],
    ['Add AppFit as a data destination', `In ${n}, go to the Data tab and add AppFit.`],
    ['Paste the API key in settings', 'Add the key above into the field labeled API Key.'],
    ['Choose events for metrics', 'Pick the events you want to watch in AppFit.'],
  ],
  [CUSTOMER]: (n) => [
    [`Open your ${n} workspace`, 'Go to Destinations and search for AppFit.'],
    ['Paste the API key', 'Use the key above to connect the destination.'],
    ['Pick a source', 'Choose the app or site whose events AppFit should read.'],
    ['Choose events for metrics', 'Pick the events you want to watch in AppFit.'],
  ],
  [MESSAGING]: (n) => [
    [`Connect ${n}`, 'Sign in and allow AppFit to post messages.'],
    ['Pick where it goes', 'Choose a channel or list of people.'],
    ['Choose what to send', 'The Monday summary, alerts, or both.'],
  ],
};

const EXAMPLE_KEY = '8238DA59DEXS295TDMAP9D41'; // made up, from the design

function ToolTile({ tool }) {
  return (
    <span className="site-tool__tile" style={{ background: tool.color }} aria-hidden="true">
      {tool.letter || tool.name[0]}
    </span>
  );
}

function CopyKey() {
  const [copied, setCopied] = useState(false);
  const toast = useToast();
  async function copy() {
    try {
      await navigator.clipboard.writeText(EXAMPLE_KEY);
      setCopied(true);
    } catch {
      toast.info('Your browser blocked copying. Select the key and copy it instead.');
    }
  }
  return (
    <div className="site-card site-key">
      <span className="site-small">API Key</span>
      <div>
        <code>{EXAMPLE_KEY}</code>
        <button type="button" className="site-btn site-btn--indigo" onClick={copy}>
          {copied ? 'Copied ✓' : 'Copy API Key'}
        </button>
      </div>
    </div>
  );
}

function Setup({ ref, tool, voted, onVote }) {
  const planned = tool.status === 'Planned';
  const suffix = planned ? '(planned)' : tool.type === MESSAGING ? 'Alerts' : 'Data Destination';
  return (
    <aside ref={ref} className="site-setup" aria-label="How to connect">
      <h2>
        <ToolTile tool={tool} />
        {tool.name} {suffix}
      </h2>
      {planned ? (
        <>
          <p>{tool.name} is on the roadmap. Votes decide what we build next.</p>
          <div className="site-card site-votes">
            <span>
              <b>{tool.votes + (voted ? 1 : 0)}</b> teams asked
            </span>
            <button
              type="button"
              className="site-btn site-btn--outline"
              aria-pressed={voted}
              onClick={onVote}
            >
              {voted ? 'Voted ✓' : 'I want this'}
            </button>
          </div>
          <SiteLink to="/changelog">Follow progress in the changelog</SiteLink>
        </>
      ) : (
        <>
          <CopyKey key={tool.name} />
          <h3>How to Connect</h3>
          <ol role="list">
            {STEPS[tool.type](tool.name).map(([title, text]) => (
              <li key={title} className="site-card">
                <p>
                  <b>{title}</b>
                  {text}
                </p>
              </li>
            ))}
          </ol>
          <SiteLink to="/help">Read the full {tool.name} setup guide</SiteLink>
          <Cta className="site-btn--large" />
        </>
      )}
    </aside>
  );
}

function RequestTool() {
  const [tool, setTool] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  function submit(e) {
    e.preventDefault();
    const name = tool.trim();
    setError(name ? '' : 'Type the name of a tool first.');
    setMessage(name && `Thanks. We added a vote for ${name}.`);
    if (name) setTool('');
  }
  return (
    <section className="site-section">
      <div className="site-wrap site-split">
        <div className="site-stack">
          <h2>Don’t see your data source?</h2>
          <p className="site-lede">
            Tell us what you use. Most requests ship as a beta within a quarter, and you get early
            access.
          </p>
        </div>
        <form className="site-email-form site-request" onSubmit={submit} noValidate>
          <label htmlFor="site-request">Tool name</label>
          <div className="site-email-form__row">
            <input
              id="site-request"
              className="site-field"
              placeholder="For example, PostHog"
              value={tool}
              onChange={(e) => {
                setTool(e.target.value);
                setError('');
                setMessage('');
              }}
              aria-invalid={error ? true : undefined}
              aria-describedby="site-request-status"
            />
            <button type="submit" className="site-btn site-btn--outline">
              Request it
            </button>
          </div>
          <p
            id="site-request-status"
            role="status"
            className={`site-email-form__status ${error ? 'is-error' : ''}`}
          >
            {error || message}
          </p>
        </form>
      </div>
    </section>
  );
}

export default function Integrations() {
  const [params] = useSearchParams(); // ?tool=segment opens with that tool picked
  const [picked, setPicked] = useState(
    () => (TOOLS.find((t) => t.name.toLowerCase() === params.get('tool')) || TOOLS[0]).name,
  );
  const setup = useRef(null);
  const [query, setQuery] = useState('');
  const [type, setType] = useState('All');
  const [votes, setVotes] = useState([]);

  // On small screens the steps sit below the whole list, so bring them into view.
  function pick(name) {
    setPicked(name);
    if (setup.current.getBoundingClientRect().top > window.innerHeight * 0.8) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setup.current.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    }
  }

  const q = query.trim().toLowerCase();
  const shown = TOOLS.filter(
    (t) => (type === 'All' || t.type === type) && `${t.name} ${t.type}`.toLowerCase().includes(q),
  );

  return (
    <SitePage title="Integrations">
      <section className="site-hero">
        <div className="site-wrap site-page__hero site-page__hero--tall">
          <h1 tabIndex={-1}>
            AppFit integrations: connect Amplitude or Segment in about 10 minutes
          </h1>
          <p className="site-lede">
            Your events stay where they are. AppFit reads them, builds your weekly summary and posts
            alerts where your team already talks.
          </p>
          <div className="site-search">
            <label htmlFor="site-search">Search integrations</label>
            <input
              id="site-search"
              className="site-field"
              type="search"
              placeholder="Try Mixpanel or Slack"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="site-section--tint">
        <div className="site-wrap site-tools">
          <Chips
            label="Filter by type"
            value={type}
            onChange={setType}
            options={TYPES.map((t) => ({ value: t, label: t }))}
          />
          <div className="site-tools__columns">
            <div>
              <p className="site-small" aria-live="polite">
                {shown.length} {shown.length === 1 ? 'integration' : 'integrations'}
                {type !== 'All' && ` in ${type.toLowerCase()}`}
              </p>
              <div className="site-tools__grid">
                {shown.map((t) => (
                  <button
                    key={t.name}
                    type="button"
                    className="site-tool"
                    aria-pressed={t.name === picked}
                    onClick={() => pick(t.name)}
                  >
                    <span className="site-tool__top">
                      <ToolTile tool={t} />
                      <Tag tone={TONE[t.status]}>{t.status}</Tag>
                    </span>
                    <b>{t.name}</b>
                    <span>{t.text}</span>
                  </button>
                ))}
                {shown.length === 0 && (
                  <div className="site-tools__none">
                    <b>{q ? `No match for “${query.trim()}” yet.` : 'Nothing here yet.'}</b>
                    <p>Ask for it below and we will tell you when it ships.</p>
                  </div>
                )}
              </div>
            </div>
            <Setup
              ref={setup}
              tool={TOOLS.find((t) => t.name === picked)}
              voted={votes.includes(picked)}
              onVote={() =>
                setVotes(
                  votes.includes(picked) ? votes.filter((v) => v !== picked) : [...votes, picked],
                )
              }
            />
          </div>
        </div>
      </section>

      <RequestTool />

      <CloseBand title="Connect your first source today">
        Most teams finish setup in under 10 minutes. Your first weekly summary lands the next
        morning.
      </CloseBand>
    </SitePage>
  );
}
