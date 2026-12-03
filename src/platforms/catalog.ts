import type { Platform, PlatformSlug } from '../types.ts';

export const GITHUB: Platform = {
  slug: 'github',
  name: 'GitHub',
  organization: 'Personal',
  hue: 145,
};

export const GITEA: Platform = {
  slug: 'gitea',
  name: 'Gitea',
  organization: 'Varful',
  hue: 195,
  projects: ['varful', 'varful-mobile'],
};

export const CODE: Platform = {
  slug: 'code',
  name: 'Code',
  organization: 'Amazon',
  hue: 260,
};

export const GITLAB: Platform = {
  slug: 'gitlab',
  name: 'GitLab',
  organization: 'Infineon',
  hue: 305,
};

/** Every platform, in display order. */
export const PLATFORMS: readonly Platform[] = [GITHUB, GITEA, CODE, GITLAB];

export const PLATFORMS_BY_SLUG: ReadonlyMap<PlatformSlug, Platform> = new Map(
  PLATFORMS.map((platform) => [platform.slug, platform]),
);
