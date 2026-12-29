/**
 * /contact: pick sales, support or something else, then a short form.
 * It's a prototype: the form checks the fields and confirms, but sends nothing.
 */
import { useEffect, useRef, useState } from 'react';
import { validateEmail } from '../../../utils/validation';
import { Person, SiteLink } from '../parts';
import SitePage from '../SitePage';

const TOPICS = [
  {
    id: 'sales',
    title: 'Talk to sales',
    text: 'Demo, pricing or a Business quote',
    askName: true,
    emailLabel: 'Work email',
    select: [
      'Team size',
      ['1 to 10 people', '11 to 50 people', '51 to 200 people', 'More than 200'],
    ],
    messageLabel: 'What do you want to see?',
    placeholder: 'For example, how alerts work with Segment',
    button: 'Send to sales',
    reply: 'Ana replies within one business day.',
    done: (email) =>
      `Ana will email ${email} within one business day with times for a 15-minute call.`,
  },
  {
    id: 'support',
    title: 'Get support',
    text: 'Help with setup or your account',
    emailLabel: 'Email',
    select: [
      'Topic',
      ['Connecting a data source', 'Metrics look wrong', 'Billing', 'Something else'],
    ],
    messageLabel: 'What happened?',
    placeholder: 'What you tried and what you saw',
    button: 'Send to support',
    reply: 'Most support replies come within 4 hours on weekdays.',
    done: (email) =>
      `Marcus will reply to ${email}, usually within 4 hours. You can also check the help center.`,
  },
  {
    id: 'other',
    title: 'Something else',
    text: 'Press, partners or feedback',
    emailLabel: 'Email',
    messageLabel: 'Message',
    button: 'Send message',
    reply: 'We read everything, usually within two days.',
    done: (email) => `We will reply to ${email} within two days.`,
  },
];

const PEOPLE = [
  ['sales', 'Sales', 'Ana Ruiz', 'Replies within one business day'],
  ['support', 'Support', 'Marcus Lee', 'Replies within 4 hours on weekdays'],
  ['other', 'Founder', 'Priya Shah', 'Reads partner and press notes'],
];

function Field({ id, label, error, children }) {
  return (
    <div className="site-form__field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error && (
        <p id={`${id}-error`} className="is-bad">
          {error}
        </p>
      )}
    </div>
  );
}

const errorProps = (id, error) =>
  error ? { 'aria-invalid': true, 'aria-describedby': `${id}-error` } : {};

function ContactForm({ topic, values, setValues, onSent }) {
  const [errors, setErrors] = useState({});
  const set = (key) => (e) => {
    setValues({ ...values, [key]: e.target.value });
    setErrors({ ...errors, [key]: '' });
  };

  function submit(e) {
    e.preventDefault();
    const found = {
      name:
        topic.askName && !values.name.trim() ? 'Add your name so Ana knows who to ask for.' : '',
      email: validateEmail(values.email),
    };
    setErrors(found);
    if (found.name) document.getElementById('contact-name').focus();
    else if (found.email) document.getElementById('contact-email').focus();
    else onSent();
  }

  return (
    <form className="site-card site-form" onSubmit={submit} noValidate>
      {topic.askName && (
        <Field id="contact-name" label="Your name" error={errors.name}>
          <input
            id="contact-name"
            className="site-field"
            autoComplete="name"
            value={values.name}
            onChange={set('name')}
            {...errorProps('contact-name', errors.name)}
          />
        </Field>
      )}
      <Field id="contact-email" label={topic.emailLabel} error={errors.email}>
        <input
          id="contact-email"
          className="site-field"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          value={values.email}
          onChange={set('email')}
          {...errorProps('contact-email', errors.email)}
        />
      </Field>
      {topic.select && (
        <Field id="contact-select" label={topic.select[0]}>
          <select id="contact-select" className="site-field">
            {topic.select[1].map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </Field>
      )}
      <Field
        id="contact-message"
        label={
          <>
            {topic.messageLabel} <span>(optional)</span>
          </>
        }
      >
        <textarea
          id="contact-message"
          className="site-field"
          placeholder={topic.placeholder}
          value={values.message}
          onChange={set('message')}
        />
      </Field>
      <button type="submit" className="site-btn site-btn--large">
        {topic.button}
      </button>
      <p className="site-small">{topic.reply}</p>
    </form>
  );
}

/** Replaces the form, so it takes focus and is read out. */
function Sent({ topic, values, onReset }) {
  const heading = useRef(null);
  useEffect(() => heading.current.focus(), []);
  const name = values.name.trim().split(' ')[0] || 'there';
  return (
    <div className="site-card site-form site-form--sent">
      <h2 ref={heading} tabIndex={-1}>
        Thanks, {name}. Your message is in.
      </h2>
      <p>{topic.done(values.email.trim())}</p>
      <button type="button" className="site-btn site-btn--outline" onClick={onReset}>
        Send another message
      </button>
    </div>
  );
}

export default function Contact() {
  const [topicId, setTopicId] = useState('sales');
  const [values, setValues] = useState({ name: '', email: '', message: '' });
  const [sent, setSent] = useState(false);
  const topic = TOPICS.find((t) => t.id === topicId);

  return (
    <SitePage title="Contact">
      <section className="site-section--tint">
        <div className="site-wrap site-contact">
          <div className="site-contact__main">
            <div className="site-stack">
              <h1 tabIndex={-1}>Contact AppFit sales and support</h1>
              <p className="site-lede">
                A real person reads every message. Tell us what you need and we will route it.
              </p>
            </div>
            <div role="group" aria-labelledby="contact-topic">
              <p id="contact-topic" className="site-contact__legend">
                What can we help with?
              </p>
              <div className="site-contact__topics">
                {TOPICS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className="site-pick"
                    aria-pressed={t.id === topicId}
                    onClick={() => {
                      setTopicId(t.id);
                      setSent(false);
                    }}
                  >
                    <b>{t.title}</b>
                    <span>{t.text}</span>
                  </button>
                ))}
              </div>
            </div>
            {sent ? (
              <Sent
                topic={topic}
                values={values}
                onReset={() => {
                  setSent(false);
                  setValues({ ...values, message: '' });
                }}
              />
            ) : (
              <ContactForm
                key={topicId}
                topic={topic}
                values={values}
                setValues={setValues}
                onSent={() => setSent(true)}
              />
            )}
          </div>

          <aside className="site-contact__side">
            <div>
              <h2>Who you will hear from</h2>
              <ul role="list" className="site-card site-rows">
                {PEOPLE.map(([id, role, name, note]) => (
                  <Person key={id} role={role} name={name} note={note} selected={id === topicId} />
                ))}
              </ul>
            </div>
            <div className="site-card site-contact__other">
              <h2>Other ways to reach us</h2>
              <p>Email hello@appfit.com</p>
              <p>
                <SiteLink to="/help">Help center</SiteLink>: setup guides for every integration
              </p>
              <p>
                <SiteLink to="/status">System status</SiteLink>:{' '}
                <b className="is-good">All systems normal</b>
              </p>
            </div>
            <div className="site-contact__photo">Photo of the AppFit team</div>
          </aside>
        </div>
      </section>
    </SitePage>
  );
}
