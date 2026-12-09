import { describe, expect, test } from 'bun:test';
import { resolveRootRoute } from '../src/routes';

describe('explicit root route mapping', () => {
  test('maps home and /vision explicitly', () => {
    expect(resolveRootRoute('/')).toEqual({ kind: 'home' });
    expect(resolveRootRoute('/vision')).toEqual({ kind: 'vision' });
    expect(resolveRootRoute('/vision/')).toEqual({ kind: 'vision' });
  });

  test('maps observatory page routes explicitly on the same origin', () => {
    expect(resolveRootRoute('/lab')).toEqual({
      kind: 'observatory',
      targetUrl: '/lab',
      label: 'Memory Lab',
    });
    expect(resolveRootRoute('/journey/bach-1738')).toEqual({
      kind: 'observatory',
      targetUrl: '/journey/bach-1738',
      label: '300 Years',
    });
    expect(resolveRootRoute('/visual-math')).toEqual({
      kind: 'observatory',
      targetUrl: '/visual-math',
      label: 'Visual Math',
    });
    expect(resolveRootRoute('/mathematics/levels')).toEqual({
      kind: 'observatory',
      targetUrl: '/mathematics/levels',
      label: 'Math Levels',
    });
    expect(resolveRootRoute('/adventure')).toEqual({
      kind: 'observatory',
      targetUrl: '/adventure',
      label: 'Adventure',
    });
  });
});
