export const OBSERVATORY_PAGES = [
  { path: '/lab', label: 'Memory Lab' },
  { path: '/journey', label: '300 Years' },
  { path: '/visual-math', label: 'Visual Math' },
  { path: '/mathematics/levels', label: 'Math Levels' },
  { path: '/music', label: 'Music' },
  { path: '/cyber', label: 'Cyber' },
  { path: '/adventure', label: 'Adventure' },
  { path: '/philosophy', label: 'Philosophy' },
] as const;

export type ResolvedRootRoute =
  | { readonly kind: 'home' }
  | { readonly kind: 'vision' }
  | { readonly kind: 'observatory'; readonly targetUrl: string; readonly label: string };

/**
 * Explicitly maps URL pathnames to same-origin Observatory routes.
 */
export function resolveRootRoute(pathname: string): ResolvedRootRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/vision') return { kind: 'vision' };

  const match = OBSERVATORY_PAGES.find(
    (page) => clean === page.path || clean.startsWith(`${page.path}/`),
  );
  if (match) {
    return {
      kind: 'observatory',
      targetUrl: clean,
      label: match.label,
    };
  }

  return { kind: 'home' };
}
