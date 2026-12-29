/** Outcomes: five example stories about what teams did with their weekly report. */
import Meter from './Meter';

function Story({ tag, tone, title, text, wide, children }) {
  return (
    <article className={`site-story ${wide ? 'site-story--wide' : ''}`}>
      <p className={`site-tag site-tag--${tone}`}>{tag}</p>
      <h3>{title}</h3>
      <p className="site-story__text">{text}</p>
      {children}
    </article>
  );
}

const RETENTION = [50, 52, 55, 68, 74, 80]; // the checklist shipped after week 3

export default function Outcomes() {
  return (
    <section id="outcomes" className="site-section">
      <div className="site-wrap">
        <div className="site-intro">
          <h2>What product teams do with their weekly metrics report</h2>
          <p>
            The summary is only useful if it changes what you do on Tuesday. Here’s what that looked
            like for product teams in their first weeks.
          </p>
        </div>
        <div className="site-stories">
          <Story
            wide
            tone="bad"
            tag="Flagged Monday: Sign Ups ▼ 12%"
            title="Sign ups fell 12%. An A/B test was live in 24 hours."
            text="Installs held steady, so the drop pointed straight at the sign-up screen. The team shipped a shorter form as a test the next morning instead of waiting for the monthly review."
          >
            <div className="site-story__pair">
              <ol className="site-log">
                <li>
                  <b>Mon</b>
                  <span className="is-bad">
                    Summary flags Sign Ups ▼ 12% while Installs hold steady
                  </span>
                </li>
                <li>
                  <b>Tue</b>
                  <span>Shorter sign-up form ships as an A/B test</span>
                </li>
                <li>
                  <b>Fri</b>
                  <span className="is-good">Variant B wins: Sign Ups back up 9%</span>
                </li>
              </ol>
              <div className="site-panel">
                <b>Sign-up form test · 4 days</b>
                <Meter label="A · 6 fields" value="31%" percent={31} />
                <Meter label="B · 3 fields" value="40%" percent={40} good />
              </div>
            </div>
          </Story>

          <Story
            tone="info"
            tag="Every Monday at 8:00 AM"
            title="Sprint planning got its hour back"
            text="The team opened the summary instead of building slides, agreed on three priorities and spent the rest of the meeting on the work."
          >
            <div className="site-panel site-story__end">
              <b>Sprint planning · per week</b>
              <Meter label="Before · slides" value="60 min" percent={100} />
              <Meter label="With AppFit" value="20 min" percent={33} good />
            </div>
          </Story>

          <Story
            tone="bad"
            tag="Flagged Tuesday: Android ▼ 31%"
            title="A bad release rolled back in a day"
            text="Android installs dropped right after a release. The summary flagged it Tuesday, before anyone had opened a dashboard."
          >
            <ul className="site-events site-story__end" role="list">
              <li>
                <b className="is-bad">Tue</b> Android installs ▼ 31% after 4.2
              </li>
              <li>
                <b>Wed</b> Sam rolls back 4.2
              </li>
              <li>
                <b className="is-good">Thu</b> Installs back to normal
              </li>
            </ul>
          </Story>

          <Story
            tone="info"
            tag="Read by the whole company"
            title="Leadership stopped asking for status updates"
            text="The Monday email answers “how are we doing?” before the CEO asks, so the team stays heads down."
          >
            <p className="site-email site-story__end">
              <b>From: Dana (CEO)</b>
              “Read the Monday summary. No questions this week. Nice work on the sign-up test.”
            </p>
          </Story>

          <Story
            tone="good"
            tag="Trend: Retention ▲ 3 pts"
            title="Proved the onboarding fix worked"
            text="Six weeks of history showed week 4 retention up 3 points after the checklist shipped. That chart won the next quarter’s roadmap debate."
          >
            <div className="site-bars site-story__end" aria-hidden="true">
              {RETENTION.map((h, i) => (
                <span
                  key={h}
                  className={i > 2 ? 'is-after' : undefined}
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
            <p className="site-story__caption">
              Week 4 retention, 3 weeks before and after the checklist
            </p>
          </Story>
        </div>
      </div>
    </section>
  );
}
