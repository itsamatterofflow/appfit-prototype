/**
 * Connectors: data sources feeding the project.
 * Figma: "project settings" (834:58200) "Connectors" list (badge, name, chevron) and the
 * connector sheet (719:67632). The full page isn't designed on its own; it uses the same list.
 *
 * ?connect=<id> opens that source's sheet (used by Settings, onboarding and empty states).
 *
 * Props: none (reads the timeline state)
 */
import { useSearchParams } from 'react-router';
import PageHeader from '../../components/AppShell/PageHeader';
import ConnectorSheet from '../../components/Connector/ConnectorSheet';
import SourceBadge from '../../components/Connector/SourceBadge';
import Icon from '../../components/Icon/Icon';
import { MetricListSkeleton } from '../../components/Skeleton/SkeletonLayouts';
import { useTimeline } from '../../context/TimelineContext';
import { useToast } from '../../components/Toast/ToastContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import * as storage from '../../utils/storage';
import { agoPhrase } from '../../utils/dates';
import { CONNECTOR_OPTIONS } from '../../seed/catalog';

export default function Connectors() {
  useDocumentTitle('Connectors');
  const { state, loading, switching, act } = useTimeline();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const openId = params.get('connect');

  if (loading || switching || !state) {
    return (
      <>
        <PageHeader title="Connectors" />
        <MetricListSkeleton cards={0} rows={2} />
      </>
    );
  }

  const connected = state.connectors.filter((c) => c.status === 'connected');
  const available = CONNECTOR_OPTIONS.filter((o) => !connected.some((c) => c.id === o.id));
  const open = CONNECTOR_OPTIONS.find((o) => o.id === openId);
  const openConn = connected.find((c) => c.id === openId);
  const setOpen = (id) => setParams(id ? { connect: id } : {}, { replace: !id });
  const metricCount = state.metrics.filter((m) => m.status === 'ok').length;

  return (
    <>
      <PageHeader
        title="Connectors"
        subtitle="Where AppFit gets your product data. Events sync every hour."
      />
      <div className="page-stack">
        <section className="list-section" aria-labelledby="connected-title">
          <div className="list-section__head">
            <h2 id="connected-title" className="list-section__title">
              Connected
            </h2>
          </div>
          {connected.length === 0 ? (
            <p className="list-section__desc">
              No data sources yet. Connect Amplitude or Segment to start filling in your metrics.
            </p>
          ) : (
            <ul className="list-card" role="list">
              {connected.map((c) => (
                <li key={c.id}>
                  <button type="button" className="list-row" onClick={() => setOpen(c.id)}>
                    <SourceBadge id={c.id} name={c.name} />
                    <span className="list-row__text">
                      <span className="list-row__title">{c.name} Destination</span>
                      <span className="list-row__sub">
                        <span className="status-dot" aria-hidden="true" />
                        Connected {agoPhrase(c.connectedAt)}
                        {metricCount ? ` · powering ${metricCount} metrics` : ''}
                      </span>
                    </span>
                    <Icon name="chevron-right" className="list-row__chev" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {available.length > 0 && (
          <section className="list-section" aria-labelledby="available-title">
            <h2 id="available-title" className="list-section__title">
              Available
            </h2>
            <ul className="list-card" role="list">
              {available.map((o) => (
                <li key={o.id}>
                  <button type="button" className="list-row" onClick={() => setOpen(o.id)}>
                    <SourceBadge id={o.id} name={o.name} />
                    <span className="list-row__text">
                      <span className="list-row__title">{o.name}</span>
                      <span className="list-row__sub">{o.description}</span>
                    </span>
                    <span className="connect-label">Connect</span>
                    <Icon name="chevron-right" className="list-row__chev" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {open && (
        <ConnectorSheet
          key={open.id}
          source={open}
          connection={openConn}
          onClose={() => setOpen(null)}
          onConnect={async () => {
            await act(storage.connectSource, open);
            toast.success(`${open.name} connected. First sync runs within the hour.`);
          }}
          onDisconnect={async () => {
            await act(storage.disconnectSource, open.id);
            toast.success(`${open.name} disconnected.`);
            setOpen(null);
          }}
        />
      )}
    </>
  );
}
