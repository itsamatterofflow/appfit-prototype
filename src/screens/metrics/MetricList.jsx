/**
 * MetricList: the Metrics home.
 * Figma:
 * - "day 1 - desktop" (417:128631): rows only, team metric "No Data"
 * - "week 1 - desktop" (417:128809) / "week 1 - mobile" (417:128921): cards for live metrics,
 *   team metric error card, "No Data Available" rows
 * - "last week - desktop" (417:128963): week picker on a past week
 * - start state (Summary "start", 152:56820 family): empty sections with a create button
 *
 * Layout: header, WeekPicker, "{Team} Metrics", "Standard Metrics", "No Data Available".
 * Sections are 2 columns from 640px and 1 column on phones. Cards count up and stagger in.
 *
 * Props: none (reads the timeline state)
 */
import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import PageHeader from '../../components/AppShell/PageHeader';
import WeekPicker from '../../components/WeekPicker/WeekPicker';
import MetricCard from '../../components/Metric/MetricCard';
import MetricListItem from '../../components/Metric/MetricListItem';
import Button from '../../components/Button/Button';
import Icon from '../../components/Icon/Icon';
import { MetricListSkeleton } from '../../components/Skeleton/SkeletonLayouts';
import { useTimeline } from '../../context/TimelineContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { minWeekOffset, summarize, trendSentence, weekWindow } from '../../utils/metrics';
import { itemVariants, listVariants } from '../../utils/motion';
import '../../components/Metric/Metric.css';

/** One metric in the current week → what to render. */
function present(metric, week, isCurrentWeek) {
  if (metric.status === 'error') return { kind: 'error' };
  if (metric.status === 'collecting')
    return { kind: 'row', status: metric.team ? 'No Data' : null };
  if (metric.status === 'unmapped') return { kind: 'nodata' };
  if (metric.status === 'ok') {
    const summary = summarize(metric, week);
    if (!summary) return { kind: 'row', status: 'No data for this week' };
    return { kind: 'card', summary, trend: trendSentence(metric, summary, isCurrentWeek) };
  }
  return { kind: 'hidden' };
}

function Item({ metric, view }) {
  const to = `/metrics/${metric.id}`;
  let content;
  if (view.kind === 'card')
    content = <MetricCard metric={metric} summary={view.summary} trend={view.trend} to={to} />;
  else if (view.kind === 'error')
    content = (
      <MetricCard metric={metric} error={metric.error || 'Something went wrong.'} to={to} />
    );
  else content = <MetricListItem metric={metric} status={view.status} to={to} />;
  return <motion.li variants={itemVariants}>{content}</motion.li>;
}

function Grid({ items, label }) {
  return (
    <motion.ul
      className="metric-grid"
      role="list"
      aria-label={label}
      variants={listVariants}
      initial="hidden"
      animate="show"
    >
      {items.map(({ metric, view }) => (
        <Item key={metric.id} metric={metric} view={view} />
      ))}
    </motion.ul>
  );
}

function Section({ id, title, description, action, children }) {
  return (
    <section className="metric-section" aria-labelledby={id}>
      <div className="metric-section__head">
        <div className="metric-section__titles">
          <h2 id={id} className="metric-section__title">
            {title}
          </h2>
          {description && <p className="metric-section__desc">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export default function MetricList() {
  useDocumentTitle('Metrics');
  const { state, loading, switching } = useTimeline();
  const [offset, setOffset] = useState(0);

  const metrics = useMemo(() => state?.metrics ?? [], [state]);
  const minOffset = useMemo(() => minWeekOffset(metrics), [metrics]);
  const week = weekWindow(offset);
  const isCurrentWeek = offset === 0;

  const groups = useMemo(() => {
    const team = [];
    const standard = [];
    const noData = [];
    for (const metric of metrics) {
      const view = present(metric, week, isCurrentWeek);
      if (view.kind === 'hidden') continue;
      if (metric.team) team.push({ metric, view });
      else if (view.kind === 'nodata') noData.push({ metric, view });
      else standard.push({ metric, view });
    }
    // Cards first, then rows, so the grid reads cleanly.
    standard.sort((a, b) => (a.view.kind === 'card' ? 0 : 1) - (b.view.kind === 'card' ? 0 : 1));
    return { team, standard, noData };
    // week is derived from offset; recompute when it changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [metrics, offset]);

  if (loading || switching || !state) {
    return (
      <>
        <PageHeader title="Metrics" />
        <MetricListSkeleton />
      </>
    );
  }

  const teamName = state.project?.team ? `${state.project.team} Metrics` : 'Team Metrics';
  const collecting = metrics.some((m) => m.status === 'collecting');

  return (
    <>
      <PageHeader title="Metrics" />
      <div className="metric-page">
        <WeekPicker
          label={week.label}
          range={week.range}
          onPrev={() => setOffset((o) => o - 1)}
          onNext={() => setOffset((o) => o + 1)}
          canPrev={offset > minOffset}
          canNext={offset < 0}
        />

        <Section
          id="team-metrics"
          title={teamName}
          description={
            groups.team.length === 0
              ? "You haven't added any custom metrics to your project yet. Add one now."
              : null
          }
          action={
            <Link to="/metrics/new" className="metric-section__add" aria-label="Add a team metric">
              <Icon name="add" size={16} />
            </Link>
          }
        >
          {groups.team.length ? (
            <Grid items={groups.team} label={teamName} />
          ) : (
            <Button
              as={Link}
              to="/metrics/new"
              variant="tonal"
              leadingIcon="gear"
              block
              className="metric-create"
            >
              Create Team Metric
            </Button>
          )}
        </Section>

        <Section
          id="standard-metrics"
          title="Standard Metrics"
          description={
            groups.standard.length === 0 && groups.noData.length === 0
              ? "You haven't connected any standard metrics to your project yet. Add one now."
              : collecting
                ? 'Amplitude is syncing your events. The first full day of data lands tomorrow morning.'
                : null
          }
        >
          {groups.standard.length > 0 ? (
            <Grid items={groups.standard} label="Standard Metrics" />
          ) : (
            groups.noData.length === 0 && (
              <Button
                as={Link}
                to="/connectors"
                variant="tonal"
                leadingIcon="code-branch"
                block
                className="metric-create"
              >
                Connect a Data Source
              </Button>
            )
          )}
        </Section>

        {groups.noData.length > 0 && (
          <Section
            id="no-data-metrics"
            title="No Data Available"
            description="These metrics aren't mapped to an event yet. Open one to choose its event."
          >
            <Grid items={groups.noData} label="No Data Available" />
          </Section>
        )}
      </div>
    </>
  );
}
