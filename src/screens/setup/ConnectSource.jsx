/**
 * ConnectSource: "How Would You Like to Connect Your Data?" (step 2 of 2).
 * Figma: "4.0 connect amplitude - initial" (107:15118): step counter, title, description,
 * two source cards (logo, name, description, tonal "Connect"). Connecting opens the
 * connector sheet (719:67632). "Descriptive text" is replaced with real copy; the step
 * counter reads 2/2 since onboarding is two steps here. Vendor logos are letter badges.
 *
 * After connecting (or "I’ll do this later") the user lands on Metrics.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router';
import AuthLayout from '../../components/AuthLayout/AuthLayout';
import Button from '../../components/Button/Button';
import Icon from '../../components/Icon/Icon';
import ConnectorSheet from '../../components/Connector/ConnectorSheet';
import SourceBadge from '../../components/Connector/SourceBadge';
import { useTimeline } from '../../context/TimelineContext';
import { useToast } from '../../components/Toast/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import * as storage from '../../utils/storage';
import { CONNECTOR_OPTIONS } from '../../seed/catalog';
import './Onboarding.css';

export default function ConnectSource() {
  useDocumentTitle('Connect your data');
  const { state, act } = useTimeline();
  const toast = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(null);
  const connected = new Set((state?.connectors ?? []).map((c) => c.id));

  return (
    <AuthLayout back={{ to: '/onboarding', label: 'Back to product details' }} wide>
      <div className="auth-form">
        <div className="auth-fields">
          <p className="ob-step">2/2</p>
          <h1 className="auth-title" tabIndex={-1} data-route-focus>
            How Would You Like to Connect Your Data?
          </h1>
          <p className="auth-lede">
            AppFit reads the events you already send to your analytics tool. Nothing to install in
            your app, and setup takes about 5 minutes.
          </p>
        </div>
        <ul className="ob-sources" role="list">
          {CONNECTOR_OPTIONS.map((o) => (
            <li key={o.id} className="ob-source">
              <SourceBadge id={o.id} name={o.name} />
              <span className="ob-source__name">{o.name}</span>
              <span className="ob-source__desc">{o.description}</span>
              {connected.has(o.id) ? (
                <span className="ob-source__done">
                  <Icon name="circle-check" /> &nbsp;Connected
                </span>
              ) : (
                <Button
                  variant="tonal"
                  size="medium"
                  onClick={() => setOpen(o)}
                  aria-label={`Connect ${o.name}`}
                >
                  Connect
                </Button>
              )}
            </li>
          ))}
        </ul>
        <div className="auth-actions">
          {connected.size > 0 ? (
            <Button block onClick={() => navigate('/metrics')}>
              Go to My Metrics
            </Button>
          ) : (
            <Button variant="text" block onClick={() => navigate('/metrics')}>
              I’ll do this later
            </Button>
          )}
        </div>
      </div>

      {open && (
        <ConnectorSheet
          source={open}
          onClose={() => setOpen(null)}
          onConnect={async () => {
            await act(storage.connectSource, open);
            toast.success(`${open.name} connected. Your first numbers land tomorrow morning.`);
            setOpen(null);
          }}
        />
      )}
    </AuthLayout>
  );
}
