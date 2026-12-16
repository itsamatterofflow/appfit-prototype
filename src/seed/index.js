/** Timeline registry: id -> label + seed builder. Order is the order shown in the demo panel. */
import { build as firstTime } from './firstTime';
import { build as oneDay } from './oneDay';
import { build as oneWeek } from './oneWeek';
import { build as oneYear } from './oneYear';

export const TIMELINES = [
  { id: 'firstTime', label: 'First time', build: firstTime },
  { id: 'oneDay', label: '1 day', build: oneDay },
  { id: 'oneWeek', label: '1 week', build: oneWeek },
  { id: 'oneYear', label: '1 year', build: oneYear },
];

export const buildTimeline = (id, now) =>
  (TIMELINES.find((t) => t.id === id) || TIMELINES[0]).build(now);
