/**
 * Calculator: what weekly reporting costs a team, before and after AppFit.
 * Assumes 48 working weeks a year and 10 minutes a week to read a summary.
 *
 * Props: cta (the button under the result)
 */
import { useState } from 'react';
import Meter from './Meter';

const WEEKS = 48;
const READ_HOURS = 10 / 60;
const number = new Intl.NumberFormat('en-US');

export default function Calculator({ cta }) {
  const [people, setPeople] = useState(6);
  const [hours, setHours] = useState(1.5);

  const now = Math.round(people * hours * WEEKS);
  const after = Math.round(people * READ_HOURS * WEEKS);
  const saved = now - after;
  const workWeeks = Math.round(saved / 40);
  const hoursLabel = `${hours % 1 ? hours.toFixed(1) : hours} ${hours === 1 ? 'hour' : 'hours'}`;
  const weeksLabel =
    workWeeks < 1
      ? 'less than one full work week a year'
      : `about ${workWeeks} full work ${workWeeks === 1 ? 'week' : 'weeks'} a year`;

  return (
    <section aria-labelledby="site-calc-title" className="site-section site-section--tint">
      <div className="site-wrap site-calc">
        <div className="site-calc__inputs">
          <h2 id="site-calc-title">How much time does weekly metrics reporting cost?</h2>
          <p className="site-lede">
            Move the sliders to match your team. Most teams are surprised by the yearly number.
          </p>
          <div className="site-range">
            <label htmlFor="site-people">
              <span>People who pull or read the numbers</span>
              <span aria-hidden="true">{people}</span>
            </label>
            <input
              id="site-people"
              type="range"
              min="1"
              max="30"
              value={people}
              onChange={(e) => setPeople(Number(e.target.value))}
            />
          </div>
          <div className="site-range">
            <label htmlFor="site-hours">
              <span>Hours each person spends per week</span>
              <span aria-hidden="true">{hoursLabel}</span>
            </label>
            <input
              id="site-hours"
              type="range"
              min="0.5"
              max="6"
              step="0.5"
              value={hours}
              aria-valuetext={hoursLabel}
              onChange={(e) => setHours(Number(e.target.value))}
            />
          </div>
          <p className="site-calc__note">
            Assumes 48 working weeks and about 10 minutes per person to read an AppFit summary.
          </p>
        </div>
        <div className="site-calc__result">
          <div>
            <p>Your team spends about</p>
            <p className="site-calc__total">{number.format(now)} hours</p>
            <p>a year on weekly reporting.</p>
          </div>
          <div className="site-calc__bars">
            <Meter label="Today" value={`${number.format(now)} hrs`} percent={100} bad large />
            <Meter
              label="With AppFit"
              value={`${number.format(after)} hrs`}
              percent={Math.max(2, Math.round((after / now) * 100))}
              good
              large
            />
          </div>
          <p className="site-calc__saved" aria-live="polite">
            <b>That’s {number.format(saved)} hours back</b>, {weeksLabel}.
          </p>
          {cta}
        </div>
      </div>
    </section>
  );
}
