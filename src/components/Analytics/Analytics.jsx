/**
 * GoatCounter screen views. The script tag in index.html counts the first page load;
 * the app then changes screens without reloading, so this sends a view for each
 * later route change. Must render inside the router.
 */
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

export default function Analytics() {
  const { pathname } = useLocation();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false; // the script's own load count covers this one
      return;
    }
    window.goatcounter?.count?.({ path: window.location.pathname });
  }, [pathname]);

  return null;
}
