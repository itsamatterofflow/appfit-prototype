/**
 * Website: the public front page, at "/".
 * Design: "AppFit landing page, v6 (UX + marketing)" on the "Motion landing page" canvas.
 */
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import Calculator from './Calculator';
import HeroReport from './HeroReport';
import Outcomes from './Outcomes';
import { CloseBand, Cta, SiteLink } from './parts';
import Pricing from './Pricing';

export default function Website() {
  useDocumentTitle();
  return (
    <>
      <section className="site-hero">
        <div className="site-wrap site-hero__grid">
          <div className="site-hero__copy">
            <h1 tabIndex={-1}>
              The weekly metrics report that tells your team what to fix by Tuesday.
            </h1>
            <p className="site-hero__lede">
              AppFit turns your Amplitude or Segment events into one Monday summary: what changed,
              by how much, and who shipped what. Product teams use it to start experiments, roll
              back bad releases and skip the slide deck.
            </p>
            <div className="site-actions">
              <Cta className="site-btn--large" />
              <SiteLink to="/tour" className="site-tour">
                <span aria-hidden="true">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7 4l13 8-13 8z" />
                  </svg>
                </span>
                Watch the 90-second tour
              </SiteLink>
            </div>
            <p className="site-hero__terms">14-day free trial · No credit card · ★ 4.8 on G2</p>
          </div>
          <HeroReport />
        </div>
      </section>

      <section id="customers" aria-label="What customers say" className="site-proof">
        <div className="site-wrap site-proof__row">
          <figure>
            <div className="site-proof__photo" aria-hidden="true">
              Matt
            </div>
            <div>
              <blockquote>
                “Sign ups dropped 12% on Monday. Our A/B test was live by Tuesday. We used to find
                out a month later.”
              </blockquote>
              <figcaption>
                Matt Reyes, Product Manager at Tally ·{' '}
                <SiteLink to="/customers/tally">Read the story</SiteLink>
              </figcaption>
            </div>
          </figure>
          {/* Customer logo slots: empty in the design until there are real logos. */}
          <div className="site-proof__logos" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>
      </section>

      <Outcomes />
      <Calculator cta={<Cta className="site-btn--large site-btn--navy" />} />
      <Pricing />

      <CloseBand title="Your first summary is ready by tomorrow">
        14-day free trial, no credit card. Plans from $29 a month with unlimited Viewers.
      </CloseBand>
    </>
  );
}
