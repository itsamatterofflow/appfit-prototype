/**
 * Meter: a labelled horizontal bar on the website.
 * Props: label, value (text shown on the right), percent (bar length), good (green, bold),
 *        bad (red bar), alt (blue bar), large (thicker bar)
 */
export default function Meter({ label, value, percent, good, bad, alt, large }) {
  const classes = [
    'site-meter',
    good && 'is-good-bar',
    bad && 'is-bad-bar',
    alt && 'is-alt-bar',
    large && 'is-large',
  ];
  return (
    <div className={classes.filter(Boolean).join(' ')}>
      <div className="site-meter__text">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="site-meter__track">
        <div style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
