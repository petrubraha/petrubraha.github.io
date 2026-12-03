import { PLATFORMS } from '../platforms/catalog.ts';
import type { PlatformSlug } from '../types.ts';

const YEAR_PARAMETER = 'year';
const PLATFORMS_PARAMETER = 'platforms';
const PLATFORM_SEPARATOR = ',';
const YEAR_PATTERN = /^\d{4}$/;

const CATALOG_SLUGS: readonly PlatformSlug[] = PLATFORMS.map((platform) => platform.slug);

/** The view filters kept in the query string. */
export interface ViewQuery {
  /** A calendar year, or `undefined` for the rolling last year. */
  readonly year: number | undefined;
  /** The selected platforms in catalog order; never empty. */
  readonly platforms: readonly PlatformSlug[];
}

function parseYear(value: string | null, years: readonly number[]): number | undefined {
  if (value === null || !YEAR_PATTERN.test(value)) {
    return undefined;
  }
  const year = Number(value);
  return years.includes(year) ? year : undefined;
}

/** Keeps the known slugs once each, in catalog order; an empty result means every platform. */
function parsePlatforms(value: string | null): readonly PlatformSlug[] {
  const requested = new Set(value?.split(PLATFORM_SEPARATOR) ?? []);
  const platforms = CATALOG_SLUGS.filter((slug) => requested.has(slug));
  return platforms.length === 0 ? CATALOG_SLUGS : platforms;
}

/** Reads the filters from a query string, falling back to the defaults for invalid values. */
export function parseQuery(search: string, years: readonly number[]): ViewQuery {
  const parameters = new URLSearchParams(search);
  return {
    year: parseYear(parameters.get(YEAR_PARAMETER), years),
    platforms: parsePlatforms(parameters.get(PLATFORMS_PARAMETER)),
  };
}

/** Writes the filters as a query string without the `?`, leaving out defaults. */
export function serializeQuery(query: ViewQuery): string {
  const parameters = new URLSearchParams();
  if (query.year !== undefined) {
    parameters.set(YEAR_PARAMETER, String(query.year));
  }
  const platforms = CATALOG_SLUGS.filter((slug) => query.platforms.includes(slug));
  if (platforms.length < CATALOG_SLUGS.length) {
    parameters.set(PLATFORMS_PARAMETER, platforms.join(PLATFORM_SEPARATOR));
  }
  // Slugs are plain letters, so the separator needs no escaping.
  return parameters.toString().replaceAll('%2C', PLATFORM_SEPARATOR);
}

/** Turns a platform on or off in catalog order; the last selected platform stays on. */
export function togglePlatform(
  platforms: readonly PlatformSlug[],
  slug: PlatformSlug,
): readonly PlatformSlug[] {
  const isSelected = platforms.includes(slug);
  if (isSelected && platforms.length === 1) {
    return platforms;
  }
  return CATALOG_SLUGS.filter((catalogSlug) => {
    const isToggled = catalogSlug === slug;
    return isToggled ? !isSelected : platforms.includes(catalogSlug);
  });
}
