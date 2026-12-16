/**
 * Fake network latency so loading states are visible in the prototype.
 * Returns a promise that resolves after a random 600-1200ms (the brief's range).
 * Tests set VITE_NO_DELAY to skip the wait.
 */
export function fakeDelay(min = 600, max = 1200) {
  if (import.meta.env?.MODE === 'test') return Promise.resolve();
  const ms = Math.round(min + Math.random() * (max - min));
  return new Promise((resolve) => setTimeout(resolve, ms));
}
