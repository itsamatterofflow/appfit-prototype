/**
 * SourceBadge: round letter mark for a data source.
 * Figma uses the Amplitude and Segment logos (34px circles). The prototype has no licensed
 * vendor logos, so this shows the first letter in the same circle.
 *
 * Props: id ('amplitude' | 'segment' | ...), name
 */
export default function SourceBadge({ id, name }) {
  return (
    <span className={`source-badge source-badge--${id}`} aria-hidden="true">
      {name.charAt(0)}
    </span>
  );
}
