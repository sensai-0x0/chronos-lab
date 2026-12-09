import { describe, expect, test } from 'bun:test';
import { OBSERVATORY_BASE_URL, resolveRootRoute } from '../src/routes';

describe('explicit root route mapping', () => {
  test('maps home and /vision explicitly', () => {
    expect(resolveRootRoute('/')).toEqual({ kind: 'home' });
    expect(resolveRootRoute('/vision')).toEqual({ kind: 'vision' });
    expect(resolveRootRoute('/vision/')).toEqual({ kind: 'vision' });
  });

  test('maps observatory page routes explicitly to the Observatory host', () => {
    expect(resolveRootRoute('/lab')).toEqual({
      kind: 'observatory',
      targetUrl: `${OBSERVATORY_BASE_URL}/lab`,
      label: 'Memory Lab',
    });
    expect(resolveRootRoute('/journey/bach-1738')).toEqual({
      kind: 'observatory',
      targetUrl: `${OBSERVATORY_BASE_URL}/journey/bach-1738`,
      label: '300 Years',
    });
    expect(resolveRootRoute('/visual-math')).toEqual({
      kind: 'observatory',
      targetUrl: `${OBSERVATORY_BASE_URL}/visual-math`,
      label: 'Visual Math',
    });
    expect(resolveRootRoute('/mathematics/levels')).toEqual({
      kind: 'observatory',
      targetUrl: `${OBSERVATORY_BASE_URL}/mathematics/levels`,
      label: 'Math Levels',
    });
    expect(resolveRootRoute('/adventure')).toEqual({
      kind: 'observatory',
      targetUrl: `${OBSERVATORY_BASE_URL}/adventure`,
      label: 'Adventure',
    });
  });
});
