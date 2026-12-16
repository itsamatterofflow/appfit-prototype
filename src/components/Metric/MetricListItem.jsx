/**
 * MetricListItem: one metric as a tappable row.
 * Figma: "metric list item" (111:19505): white, 1px outline border, 12px radius, 16px
 * padding; leading icon (primary; tertiary gray for team metrics), name in title/medium,
 * optional status line in body/medium ("No Data"), trailing chevron.
 *
 * Props: metric (catalog record), status (string under the name), to (link target)
 */
import { Link } from 'react-router';
import Icon from '../Icon/Icon';
import './Metric.css';

export default function MetricListItem({ metric, status, to }) {
  return (
    <Link to={to} className={`metric-row ${metric.team ? 'is-team' : ''}`}>
      <Icon name={metric.icon} className="metric-row__icon" />
      <span className="metric-row__text">
        <span className="metric-row__name">{metric.name}</span>
        {status && <span className="metric-row__status">{status}</span>}
      </span>
      <Icon name="chevron-right" className="metric-row__chev" />
    </Link>
  );
}
