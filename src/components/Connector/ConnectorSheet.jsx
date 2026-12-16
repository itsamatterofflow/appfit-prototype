/**
 * ConnectorSheet: connect (or manage) a data source.
 * Figma: Connectors page, "MacBook Pro 14" - 2" (719:67632): side sheet titled
 * "Amplitude Data Destination" with Done, an API Key box + "Copy API Key", four numbered
 * "How to Connect" steps (step 1 has an external "Login" link), a help link and "Next".
 *
 * Not connected: "Next" verifies the connection and connects. Connected: shows sync status
 * and a Disconnect action (confirmed). Vendor logos are stand-in letter badges (no licensed
 * logo assets in the prototype).
 *
 * Props: source ({ id, name }), connection (state connector record or undefined), onClose,
 *        onConnect(), onDisconnect()
 */
import { useMemo, useState } from 'react';
import Sheet from '../Sheet/Sheet';
import Button from '../Button/Button';
import Dialog from '../Dialog/Dialog';
import Icon from '../Icon/Icon';
import { useToast } from '../Toast/ToastContext';
import { createRandom, seedFrom } from '../../utils/random';
import { agoPhrase } from '../../utils/dates';
import './ConnectorSheet.css';

const STEPS = {
  amplitude: [
    {
      title: 'Log in to Amplitude',
      body: 'Open Amplitude in another window and log in with your team’s credentials. You need admin access to add a destination.',
      login: true,
    },
    {
      title: 'Add AppFit as a Data Destination',
      body: 'In Amplitude, go to Data → Destinations and add AppFit.',
    },
    {
      title: 'Paste the API Key in settings',
      body: 'In the destination’s settings panel, paste the key above into the field labeled “API Key.”',
    },
    {
      title: 'Choose events for metrics',
      body: 'Pick the events from your app that you’d like to watch in AppFit, like app_installed.',
    },
  ],
  segment: [
    {
      title: 'Log in to Segment',
      body: 'Open your Segment workspace in another window. You need workspace owner access.',
      login: true,
    },
    {
      title: 'Add AppFit as a Destination',
      body: 'In Connections → Catalog, search for “Webhooks (Actions)” and point it at AppFit.',
    },
    {
      title: 'Paste the API Key',
      body: 'Add the key above as the Authorization header value, then enable the destination.',
    },
    {
      title: 'Choose events for metrics',
      body: 'Send track calls for the events you’d like to watch in AppFit.',
    },
  ],
};

/** A stable, realistic-looking key per project + source. */
function apiKey(id) {
  const r = createRandom(seedFrom(`appfit:${id}`));
  const chars = 'ABCDEF0123456789';
  return Array.from({ length: 32 }, () => chars[Math.floor(r() * chars.length)]).join('');
}

export default function ConnectorSheet({ source, connection, onClose, onConnect, onDisconnect }) {
  const toast = useToast();
  const key = useMemo(() => apiKey(source.id), [source.id]);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const steps = STEPS[source.id] ?? STEPS.amplitude;

  async function copy() {
    try {
      await navigator.clipboard.writeText(key);
      toast.success('API key copied.');
    } catch {
      toast.error('Couldn’t copy. Select the key and copy it manually.');
    }
  }

  async function run(fn) {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sheet
      title={`${source.name} Destination`}
      onClose={onClose}
      closeLabel="Done"
      footer={
        connection ? (
          <div className="connector-footer">
            <Button block onClick={onClose}>
              Done
            </Button>
            <Button
              variant="text"
              block
              className="button--danger"
              onClick={() => setConfirm(true)}
            >
              Disconnect {source.name}
            </Button>
          </div>
        ) : (
          <Button block loading={busy} onClick={() => run(onConnect)}>
            Next
          </Button>
        )
      }
    >
      <div className="connector">
        {connection && (
          <p className="connector__status" role="status">
            <span className="status-dot" aria-hidden="true" />
            Connected {agoPhrase(connection.connectedAt)} · Syncs every hour
          </p>
        )}
        <div className="connector__key">
          <div className="connector__key-text">
            <span className="connector__key-label" id="api-key-label">
              API Key
            </span>
            <code className="connector__key-value" aria-labelledby="api-key-label">
              {key}
            </code>
          </div>
          <Button size="medium" onClick={copy}>
            Copy API Key
          </Button>
        </div>

        <h3 className="connector__how">How to Connect</h3>
        <ol className="connector__steps">
          {steps.map((s, i) => (
            <li key={s.title} className="connector__step">
              <span className="connector__num" aria-hidden="true">
                {i + 1}
              </span>
              <div className="connector__step-text">
                <p className="connector__step-title">{s.title}</p>
                <p className="connector__step-body">{s.body}</p>
              </div>
              {s.login && (
                <button
                  type="button"
                  className="connector__login"
                  onClick={() =>
                    toast.info(`In the real app this opens ${source.name} in a new tab.`)
                  }
                >
                  Login <Icon name="arrow-up-right-from-square" size={12} />
                </button>
              )}
            </li>
          ))}
        </ol>
        <button
          type="button"
          className="connector__help"
          onClick={() => toast.info('In the real app this opens the full setup guide.')}
        >
          Need more help? Read the full help article.{' '}
          <Icon name="arrow-up-right-from-square" size={12} />
        </button>
      </div>

      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title={`Disconnect ${source.name}?`}
        description="Metrics that use its events stop updating. Their history stays, and you can reconnect any time."
        actions={
          <>
            <Button variant="text" onClick={() => setConfirm(false)}>
              Keep Connected
            </Button>
            <Button className="button--danger" loading={busy} onClick={() => run(onDisconnect)}>
              Disconnect
            </Button>
          </>
        }
      />
    </Sheet>
  );
}
