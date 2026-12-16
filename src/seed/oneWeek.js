/**
 * Timeline state: 1 WEEK IN
 * Figma: "week 1 - desktop" (417:128809), "week 1 - mobile" (417:128921),
 * "summary - desktop - week 1" (152:56820).
 *
 * A week of data. New Accounts and New Installs are mapped to Amplitude events and show a
 * value, chart and trend. The team metric's event was renamed in the app release, so it
 * shows the designed error. The rest aren't mapped yet ("No Data Available").
 */
import { allMetrics, baseProject, minutesAgo, teammate } from './build';
import { generateDays } from './generate';

const LIVE = new Set(['new-accounts', 'new-installs']);

export function build(now = new Date()) {
  return {
    timeline: 'oneWeek',
    project: baseProject({ onboarded: true }),
    connectors: [
      {
        id: 'amplitude',
        name: 'Amplitude Data',
        status: 'connected',
        connectedAt: minutesAgo(now, 60 * 24 * 7),
      },
    ],
    metrics: allMetrics((def) => {
      if (def.team) return { status: 'error', error: 'Something went wrong.', series: [] };
      if (LIVE.has(def.id))
        return {
          status: 'ok',
          series: generateDays(def, 7, { today: now, scale: 0.66, growth: 0.04 }),
        };
      return { status: 'unmapped' };
    }),
    team: [teammate('u_johnny'), teammate('u_priya')],
    activity: [
      {
        id: 'a5',
        type: 'alert',
        text: '% of scans that failed then succeeded stopped receiving data.',
        at: minutesAgo(now, 60 * 5),
      },
      {
        id: 'a4',
        type: 'member',
        actor: 'Priya Natarajan',
        text: 'joined your team.',
        at: minutesAgo(now, 60 * 24 * 3),
      },
      {
        id: 'a3',
        type: 'member',
        actor: 'Johnny Appleseed',
        text: 'joined your team.',
        at: minutesAgo(now, 60 * 24 * 6),
      },
      {
        id: 'a2',
        type: 'connector',
        text: 'You added Amplitude Data Destination as a Connector.',
        link: 'Amplitude Data Destination',
        at: minutesAgo(now, 60 * 24 * 7),
      },
      {
        id: 'a1',
        type: 'welcome',
        text: "It's your first day in AppFit.",
        at: minutesAgo(now, 60 * 24 * 7 + 30),
      },
    ],
  };
}
