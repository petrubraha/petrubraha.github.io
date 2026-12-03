import { describe, expect, it } from 'vitest';

import {
  parseQuery,
  serializeQuery,
  togglePlatform,
  type ViewQuery,
} from '../../src/state/query.ts';

const YEARS = [2026, 2025, 2024, 2023];
const ALL_PLATFORMS = ['github', 'gitea', 'code', 'gitlab'];

describe('parseQuery', () => {
  it('reads a year that has data', () => {
    expect(parseQuery('?year=2025', YEARS).year).toBe(2025);
  });

  it('means the rolling year and every platform without parameters', () => {
    expect(parseQuery('', YEARS)).toEqual({ year: undefined, platforms: ALL_PLATFORMS });
  });

  it.each(['?year=abc', '?year=2025.5', '?year=', '?year=1e3', '?year=02025'])(
    'turns the invalid year in %s into the rolling year',
    (search) => {
      expect(parseQuery(search, YEARS).year).toBeUndefined();
    },
  );

  it('turns a year without data into the rolling year', () => {
    expect(parseQuery('?year=2019', YEARS).year).toBeUndefined();
  });

  it('reads platforms in catalog order', () => {
    expect(parseQuery('?platforms=gitlab,github', YEARS).platforms).toEqual(['github', 'gitlab']);
  });

  it('drops unknown and duplicate slugs', () => {
    expect(parseQuery('?platforms=gitea,svn,gitea,GitHub', YEARS).platforms).toEqual(['gitea']);
  });

  it.each(['?platforms=', '?platforms=svn,cvs', '?platforms=,,'])(
    'means every platform for %s',
    (search) => {
      expect(parseQuery(search, YEARS).platforms).toEqual(ALL_PLATFORMS);
    },
  );
});

describe('serializeQuery', () => {
  it('writes the year and the platforms in catalog order', () => {
    const query: ViewQuery = { year: 2024, platforms: ['gitlab', 'github'] };
    expect(serializeQuery(query)).toBe('year=2024&platforms=github,gitlab');
  });

  it('drops both parameters for the defaults', () => {
    expect(
      serializeQuery({ year: undefined, platforms: ['gitlab', 'code', 'gitea', 'github'] }),
    ).toBe('');
  });

  it.each<ViewQuery>([
    { year: 2023, platforms: ['github', 'gitea'] },
    { year: undefined, platforms: ['code'] },
    { year: 2025, platforms: ['github', 'gitea', 'code', 'gitlab'] },
  ])('round-trips %j through parseQuery', (query) => {
    expect(parseQuery(serializeQuery(query), YEARS)).toEqual(query);
  });
});

describe('togglePlatform', () => {
  it('turns a selected platform off', () => {
    expect(togglePlatform(['github', 'gitea'], 'github')).toEqual(['gitea']);
  });

  it('turns a platform on in catalog order', () => {
    expect(togglePlatform(['gitlab'], 'github')).toEqual(['github', 'gitlab']);
  });

  it('keeps the last selected platform on', () => {
    expect(togglePlatform(['code'], 'code')).toEqual(['code']);
  });
});
