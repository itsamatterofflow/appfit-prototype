/**
 * BarChart: bars you can hover, tap or tab through; the picked bar shows its value.
 * Props: values, labels, selected (index, or -1 for the highest bar), onSelect, unit, height
 */
export default function BarChart({ values, labels, selected, onSelect, unit, height = 180 }) {
  const max = Math.max(...values);
  const top = max * 1.15; // leaves room above the highest bar
  const active = values[selected] === undefined ? values.indexOf(max) : selected;
  const average = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
  const percent = (v) => (v / top) * 100;

  return (
    <div className="site-card site-chart">
      <div className="site-chart__head">
        <div>
          <p className="site-label">Average</p>
          <p className="site-chart__average">{average.toLocaleString('en-US')}</p>
        </div>
        {unit && <span className="site-small">{unit}</span>}
      </div>
      <div className="site-chart__plot" style={{ height }}>
        {values.map((v, i) => (
          <button
            key={labels[i]}
            type="button"
            className={i === active ? 'is-active' : ''}
            aria-label={`${labels[i]}: ${v.toLocaleString('en-US')}`}
            onMouseEnter={() => onSelect(i)}
            onFocus={() => onSelect(i)}
            onClick={() => onSelect(i)}
          >
            <span style={{ height: `${percent(v)}%` }} />
          </button>
        ))}
        <div
          className="site-chart__tip"
          aria-hidden="true"
          style={{
            left: `${((active + 0.5) / values.length) * 100}%`,
            bottom: `calc(${percent(values[active])}% + 10px)`,
          }}
        >
          <span>{labels[active]}</span>
          {values[active].toLocaleString('en-US')}
        </div>
      </div>
      <div className="site-chart__ends" aria-hidden="true">
        <span>{labels[0]}</span>
        <span>{labels[labels.length - 1]}</span>
      </div>
    </div>
  );
}
