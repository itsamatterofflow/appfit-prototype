/**
 * WeekPicker: period title + range box with previous/next week buttons.
 * Figma: "date picker" (417:75175): "This week" in M3/headline/small (24 Light); a 52px
 * white box with the range text, then 46px chevron cells. The "next" cell uses the
 * disabled-container fill when you're on the current week.
 *
 * Props: label, range, onPrev, onNext, canPrev, canNext, busy
 */
import Icon from '../Icon/Icon';
import './WeekPicker.css';

export default function WeekPicker({
  label,
  range,
  onPrev,
  onNext,
  canPrev = true,
  canNext = false,
}) {
  return (
    <div className="week-picker">
      <h2 className="week-picker__label" aria-live="polite">
        {label}
      </h2>
      <div className="week-picker__box" role="group" aria-label="Choose week">
        <span className="week-picker__range">{range}</span>
        <button
          type="button"
          className="week-picker__step"
          onClick={onPrev}
          disabled={!canPrev}
          aria-label="Previous week"
        >
          <Icon name="chevron-left" />
        </button>
        <button
          type="button"
          className="week-picker__step"
          onClick={onNext}
          disabled={!canNext}
          aria-label="Next week"
        >
          <Icon name="chevron-right" />
        </button>
      </div>
    </div>
  );
}
