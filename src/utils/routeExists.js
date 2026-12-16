/**
 * Which routes exist in which timeline state. The demo panel uses this to keep you on the
 * current screen when you switch states, or send you somewhere sensible when it doesn't exist.
 */
export function routeExistsIn(pathname, state) {
  if (pathname.startsWith('/metrics/') && !['/metrics/new'].includes(pathname)) {
    const id = pathname.split('/')[2];
    return state.metrics.some((m) => m.id === id);
  }
  return true;
}
