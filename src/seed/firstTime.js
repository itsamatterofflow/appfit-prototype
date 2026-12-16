/**
 * Timeline state: FIRST TIME
 * Figma: "this week - empty" (453:46580), "summary - desktop - start" (152:56439),
 * "metric details - start - without connector" (728:126073), "desktop - main" set-up guide.
 *
 * The user has just created an account: onboarding isn't done, no data source is connected,
 * and every metric is empty. Screens show empty states with one clear next action.
 */
import { allMetrics, baseProject, minutesAgo } from './build';

export function build(now = new Date()) {
  return {
    timeline: 'firstTime',
    project: baseProject({ onboarded: false, team: 'Growth' }),
    connectors: [],
    metrics: allMetrics(() => ({ status: 'empty' })),
    team: [],
    activity: [
      {
        id: 'a1',
        type: 'welcome',
        text: 'Welcome to AppFit! Set up your project to start tracking metrics.',
        at: minutesAgo(now, 2),
      },
    ],
  };
}
