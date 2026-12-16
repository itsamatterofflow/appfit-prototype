/**
 * GoatCounter page views for the hosted prototype (no cookies, so no consent banner).
 *
 * Only active when VITE_GOATCOUNTER_URL is set at build time, which the GitHub Pages
 * workflow does; local dev and Netlify builds track nothing.
 *
 * The app changes screens without reloading, so the script's automatic count on load
 * is turned off (no_onload) and a view is sent for every route change instead.
 * Must render inside the router.
 */
import { useEffect } from 'react';
import { useLocation } from 'react-router';

const ENDPOINT = import.meta.env.VITE_GOATCOUNTER_URL;
const SCRIPT_SRC = 'https://gc.zgo.at/count.js';

let lastPath = null;

function count(path) {
  if (path === lastPath || !window.goatcounter?.count) return;
  lastPath = path;
  window.goatcounter.count({ path });
}

function loadScript(getPath) {
  if (document.querySelector(`script[src="${SCRIPT_SRC}"]`)) return;
  const s = document.createElement('script');
  s.async = true;
  s.src = SCRIPT_SRC;
  s.dataset.goatcounter = ENDPOINT;
  s.dataset.goatcounterSettings = JSON.stringify({ no_onload: true });
  // Count the screen the visitor is on once the script arrives.
  s.onload = () => count(getPath());
  document.head.appendChild(s);
}

export default function Analytics() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (!ENDPOINT) return;
    loadScript(() => window.location.pathname);
    count(window.location.pathname);
  }, [pathname]);

  return null;
}
