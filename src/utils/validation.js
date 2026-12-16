/**
 * Form validation rules. Each returns an error message (string) or "" when valid.
 * Messages say how to fix the problem, not just what's wrong (Nielsen #9).
 */

// Pragmatic email check: something@something.tld, no spaces.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(value) {
  const v = value.trim();
  if (!v) return 'Enter your email address.';
  if (!EMAIL.test(v)) return 'Enter an email like name@company.com.';
  return '';
}

export function validatePassword(value, { minLength = 0 } = {}) {
  if (!value) return 'Enter your password.';
  if (minLength && value.length < minLength) return `Use at least ${minLength} characters.`;
  return '';
}

/** Sign-up password rules: 8+ characters with a letter and a number. */
export function validateNewPassword(value) {
  if (!value) return 'Create a password.';
  if (value.length < 8) return 'Use at least 8 characters.';
  if (!/[a-z]/i.test(value) || !/\d/.test(value))
    return 'Include at least one letter and one number.';
  return '';
}

export function validateRequired(value, label) {
  return value.trim() ? '' : `Enter your ${label.toLowerCase()}.`;
}

export function validateMatch(value, other) {
  if (!value) return 'Re-enter your password.';
  return value === other ? '' : "Passwords don't match. Check both fields.";
}

/** 6-digit verification code. "000000" is the demo's designed error state. */
export function validateCode(value) {
  if (!/^\d{6}$/.test(value)) return 'Enter all 6 digits from the email.';
  if (value === '000000') return "That code didn't work. Check the email or request a new code.";
  return '';
}
