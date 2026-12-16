/**
 * MetricCard: metric with this period's value, a chart and a trend sentence.
 * Figma: expanded "metric list item" in "week 1 - desktop" (417:128809) / "last week -
 * desktop" (417:128963): header row (icon, name, chevron), value in display/small, area
 * chart, trend row (green arrow-trend-up / red arrow-trend-down + sentence).
 * Mobile ("week 1 - mobile"): value with a small gray sparkline on the right.
 *
 * Error variant (team metric, week 1): gray card, "— —" value, compact error banner.
 *
 * Props: metric, summary (from utils/metrics summarize), trend (sentence), to, error
 */
import { Link } from 'react-router';
import Icon from '../Icon/Icon';
import AreaChart from '../Charts/AreaChart';
import Banner from '../Banner/Banner';
import { formatValue } from '../../utils/metrics';
import { useCountUp } from '../../hooks/useCountUp';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import './Metric.css';

export default function MetricCard({ metric, summary, trend, to, error }) {
  const value = useCountUp(summary?.value ?? null);
  const desktop = useMediaQuery('(min-width: 768px)');
  const up = summary?.change > 0;
  const flat = !summary || summary.change === null || Math.round(summary.change * 100) === 0;

  return (
    <Link
      to={to}
      className={`metric-card ${error ? 'is-error' : ''} ${metric.team ? 'is-team' : ''}`}
    >
      <span className="metric-card__head">
        <Icon name={metric.icon} className="metric-card__icon" />
        <span className="metric-card__name">{metric.name}</span>
        <Icon name="chevron-right" className="metric-card__chev" />
      </span>

      {error ? (
        <>
          <span className="metric-card__value" aria-label="No value">
            — —
          </span>
          <Banner tone="error" compact>
            {error}
          </Banner>
        </>
      ) : (
        <>
          <span className="metric-card__body">
            <span className="metric-card__value">{formatValue(value, metric.format)}</span>
            {!desktop && <AreaChart data={summary.chart} height={36} variant="spark" />}
          </span>
          {desktop && <AreaChart data={summary.chart} height={120} />}
          <span className="metric-card__trend">
            {!flat && (
              <Icon
                name={up ? 'arrow-trend-up' : 'arrow-trend-down'}
                className={up ? 'metric-card__up' : 'metric-card__down'}
                label={up ? 'Up' : 'Down'}
              />
            )}
            <span>{trend}</span>
          </span>
        </>
      )}
    </Link>
  );
}
