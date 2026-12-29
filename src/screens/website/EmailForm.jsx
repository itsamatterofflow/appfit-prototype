/**
 * EmailForm: one email field and a Subscribe button. Checks the address and confirms;
 * it's a prototype, so nothing is sent.
 *
 * Props: id, label, buttonClass, done (message shown after subscribing), children
 */
import { useState } from 'react';
import { validateEmail } from '../../utils/validation';

export default function EmailForm({ id, label, buttonClass = '', done = '', children }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  function submit(e) {
    e.preventDefault();
    const problem = validateEmail(email);
    setError(problem);
    setSubscribed(!problem);
  }

  return (
    <form className="site-email-form" onSubmit={submit} noValidate>
      <label htmlFor={id}>{label}</label>
      <div className="site-email-form__row">
        <input
          id={id}
          className="site-field"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError('');
            setSubscribed(false);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-status`}
        />
        <button type="submit" className={`site-btn ${buttonClass}`}>
          {subscribed ? 'Subscribed ✓' : 'Subscribe'}
        </button>
      </div>
      <p
        id={`${id}-status`}
        className={`site-email-form__status ${error ? 'is-error' : ''}`}
        role="status"
      >
        {error || (subscribed && done)}
      </p>
      {children}
    </form>
  );
}
