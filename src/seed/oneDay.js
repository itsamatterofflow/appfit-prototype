/**
 * Timeline state: 1 DAY IN
 * Figma: "day 1 - desktop" (417:128631), "day 1 - mobile" (417:128755),
 * "summary - desktop - day 1" (152:56636).
 *
 * Onboarding is done and Amplitude was connected yesterday. Events are flowing but there
 * isn't a full day of data yet, so every metric reads "No Data".
 */
import { allMetrics, baseProject, minutesAgo, teammate } from './build';

export function build(now = new Date()) {
  return {
    timeline: 'oneDay',
    project: baseProject({ onboarded: true }),
    connectors: [
      {
        id: 'amplitude',
        name: 'Amplitude Data',
        status: 'connected',
        connectedAt: minutesAgo(now, 60 * 20),
      },
    ],
    metrics: allMetrics(() => ({ status: 'collecting' })),
    team: [teammate('u_johnny')],
    activity: [
      {
        id: 'a3',
        type: 'member',
        actor: 'Johnny Appleseed',
        text: 'joined your team.',
        at: minutesAgo(now, 2),
      },
      {
        id: 'a2',
        type: 'connector',
        text: 'You added Amplitude Data Destination as a Connector.',
        link: 'Amplitude Data Destination',
        at: minutesAgo(now, 60 * 20),
      },
      {
        id: 'a1',
        type: 'welcome',
        text: "It's your first day in AppFit.",
        at: minutesAgo(now, 60 * 21),
      },
    ],
  };
}
