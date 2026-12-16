/**
 * Timeline state: 1 YEAR IN
 * Figma: "last week - desktop" (417:128963), "last month" (450:33666),
 * "metric details - desktop - week 12/13/14" (596:36260, 728:99788).
 *
 * Every metric is mapped with 365 days of history from generateYear(), including the
 * New Year budgeting spike. The team metric's event was fixed months ago.
 */
import { allMetrics, baseProject, goal, minutesAgo, teammate } from './build';
import { generateYear } from './generate';

export function build(now = new Date()) {
  const metrics = allMetrics((def) => ({ status: 'ok', series: generateYear(def, now) }));
  return {
    timeline: 'oneYear',
    project: baseProject({ onboarded: true }),
    connectors: [
      {
        id: 'amplitude',
        name: 'Amplitude Data',
        status: 'connected',
        connectedAt: minutesAgo(now, 60 * 24 * 365),
      },
      {
        id: 'segment',
        name: 'Segment',
        status: 'connected',
        connectedAt: minutesAgo(now, 60 * 24 * 200),
      },
    ],
    metrics,
    team: [teammate('u_johnny'), teammate('u_priya'), teammate('u_sam')],
    goals: [
      goal(metrics, 'new-installs', { lift: 1.0, owner: 'u_demo', now }),
      goal(metrics, 'new-subscribers', { lift: 1.3, owner: 'u_priya', now }),
      goal(metrics, 'scan-retry-success', { lift: 1.0, owner: 'u_johnny', now }),
      goal(metrics, 'active-users', { lift: 0.97, owner: 'u_sam', period: 'month', now }),
    ],
    activity: [
      {
        id: 'a6',
        type: 'goal',
        text: 'New Installs beat last week by 12%.',
        at: minutesAgo(now, 45),
      },
      {
        id: 'a5',
        type: 'member',
        actor: 'Priya Natarajan',
        text: 'changed the team focus to Acquiring new users.',
        at: minutesAgo(now, 60 * 26),
      },
      {
        id: 'a1',
        type: 'welcome',
        text: 'Your team has been on AppFit for a year. 365 days of data, no gaps.',
        at: minutesAgo(now, 60 * 24 * 2),
      },
      {
        id: 'a4',
        type: 'connector',
        text: 'Segment synced 1.2M events this week.',
        at: minutesAgo(now, 60 * 24 * 3),
      },
      {
        id: 'a3',
        type: 'member',
        actor: 'Sam Okafor',
        text: 'joined your team.',
        at: minutesAgo(now, 60 * 24 * 40),
      },
      {
        id: 'a2',
        type: 'alert',
        text: '% of scans that failed then succeeded is receiving data again.',
        at: minutesAgo(now, 60 * 24 * 90),
      },
    ],
  };
}
