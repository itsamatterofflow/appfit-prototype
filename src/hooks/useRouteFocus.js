/**
 * After each route change, move focus to the page's <h1 data-route-focus> so screen-reader
 * and keyboard users start at the new page's heading (WCAG 2.4.3). Skipped on first load
 * so the page doesn't steal focus from the browser chrome.
 */
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

export function useRouteFocus() {
  const { pathname } = useLocation();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return undefined;
    }
    // Wait a frame so lazy screens / skeleton swaps have rendered their heading.
    const raf = requestAnimationFrame(() => {
      const h = document.querySelector('[data-route-focus]');
      h?.focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    });
    return () => cancelAnimationFrame(raf);
  }, [pathname]);
}
