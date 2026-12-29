/** HeroReport: the example Weekly Summary card in the website hero. The line draws in once. */
const W = 520;
const H = 170;
const PAD = 18;
const INSTALLS = [188, 140, 166, 178, 192, 205, 215]; // Mon..Sun, Tuesday dips
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const min = Math.min(...INSTALLS);
const max = Math.max(...INSTALLS);
const points = INSTALLS.map((v, i) => [
  (i * W) / (INSTALLS.length - 1),
  H - PAD - ((v - min) / (max - min)) * (H - PAD * 2.4),
]);

/** Catmull-Rom curve through the points, as drawn in the design. */
const line = points.slice(0, -1).reduce(
  (d, p1, i) => {
    const p0 = points[i - 1] || p1;
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    return `${d} C${[c1, c2, p2].map((p) => p.map((n) => n.toFixed(1)).join(' ')).join(' ')}`;
  },
  `M${points[0].map((n) => n.toFixed(1)).join(' ')}`,
);
const [dipX, dipY] = points[1];

export default function HeroReport() {
  return (
    <div className="site-report">
      <div className="site-report__head">
        <p>Weekly Summary</p>
        <p>Tally · Growth team</p>
      </div>
      <div className="site-report__card">
        <div className="site-report__metric">
          <div>
            <p className="site-report__name">Installs</p>
            <p className="site-report__range">Mon Jan 5 to Sun Jan 11</p>
          </div>
          <p className="site-report__value">1,284</p>
        </div>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Installs by day. A dip on Tuesday, then a steady climb through Sunday."
        >
          <path d={`${line} L${W} ${H} L0 ${H} Z`} className="site-report__area" />
          <path d={line} className="site-report__line" />
          <line x1={dipX} y1={dipY} x2={dipX} y2={H} className="site-report__drop" />
          <circle cx={dipX} cy={dipY} r="6" className="site-report__dot" />
        </svg>
        <div className="site-report__days" aria-hidden="true">
          {DAYS.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
        <p className="site-report__note">
          <b className="is-bad">Down 12% on Tuesday.</b> Android installs dropped after the 4.2
          release. Sam rolled it back Wednesday.
        </p>
      </div>
    </div>
  );
}
