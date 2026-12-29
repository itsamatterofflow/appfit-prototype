/** Website routes, so the rest of the app can tell the website from the product. */
export const SITE_PATHS = [
  '/',
  '/features',
  '/integrations',
  '/pricing',
  '/changelog',
  '/contact',
  '/solutions/product-managers',
  '/solutions/growth',
  '/solutions/executives',
];

/** @param {string} pathname without the deploy base path, e.g. "/pricing" or "/pricing/" */
export const isSitePath = (pathname) => SITE_PATHS.includes(pathname.replace(/(.)\/$/, '$1'));
