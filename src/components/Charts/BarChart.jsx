/**
 * BarChart: weekly/monthly bars with an average headline and dashed gridlines.
 * Figma: "chart widget" (220:28918) in "metric details - desktop - week 12" (596:36260):
 * "AVERAGE" label + value, 4 dashed gridlines with axis labels, thin rounded sky-blue bars,
 * x labels at the first/every 4th/last bar.
 *
 * Bars are HTML so labels never stretch; each grows from the baseline (scaleY) with a small
 * stagger. The data table under the chart (MetricDetails) is the accessible version, so
 * the bars are aria-hidden. Hover shows a value tooltip.
 *
 * Props: buckets [{ label, value, partial }], format ('count' | 'percent'), average (number),
 *        averageLabel
 */
import { motion, useReducedMotion } from 'motion/react';
import { formatValue } from '../../utils/metrics';
import { useCountUp } from '../../hooks/useCountUp';
import './Charts.css';

function niceMax(v) {
  if (v <= 0) return 1;
  const exp = 10 ** Math.floor(Math.log10(v));
  const f = v / exp;
  const nice = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return nice * exp;
}

export default function BarChart({ buckets, format = 'count', average, averageLabel = 'Average' }) {
  const reduce = useReducedMotion();
  const animatedAvg = useCountUp(average);
  const max = niceMax(Math.max(...buckets.map((b) => b.value)) * 1.05);
  const ticks = [1, 2 / 3, 1 / 3, 0].map((f) => max * f);
  const showLabel = (i) =>
    i === 0 || i === buckets.length - 1 || (buckets.length > 6 && i % 4 === 3);

  return (
    <div className="bar-chart">
      <p className="bar-chart__avg-label">{averageLabel}</p>
      <p className="bar-chart__avg" aria-live="off">
        {formatValue(animatedAvg, format)}
      </p>
      <div className="bar-chart__plot" aria-hidden="true">
        <div className="bar-chart__grid">
          {ticks.map((t) => (
            <div key={t} className="bar-chart__gridline">
              <span>{formatValue(t, format, { compactNumbers: true })}</span>
            </div>
          ))}
        </div>
        <div className="bar-chart__bars" style={{ '--bars': buckets.length }}>
          {buckets.map((b, i) => (
            <div
              key={b.label}
              className="bar-chart__col"
              title={`${b.label}: ${formatValue(b.value, format)}`}
            >
              <motion.span
                className={`bar-chart__bar ${b.partial ? 'is-partial' : ''}`}
                style={{ height: `${(b.value / max) * 100}%` }}
                initial={reduce ? false : { scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{
                  duration: 0.5,
                  delay: reduce ? 0 : i * 0.03,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
              <span className="bar-chart__tip">{formatValue(b.value, format)}</span>
              <span className={`bar-chart__x ${showLabel(i) ? '' : 'is-hidden'}`}>{b.short}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
