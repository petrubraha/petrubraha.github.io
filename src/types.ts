export type PlatformSlug = 'code' | 'gitea' | 'github' | 'gitlab';

export type Level = 0 | 1 | 2 | 3 | 4;

export interface Platform {
  readonly slug: PlatformSlug;
  readonly name: string;
  readonly organization: string;
  /** OKLCH hue in degrees. */
  readonly hue: number;
  readonly projects?: readonly string[];
}

export interface DailyCount {
  /** A UTC calendar day as `YYYY-MM-DD`. */
  readonly date: string;
  readonly count: number;
}

export interface PlatformCount {
  readonly platform: PlatformSlug;
  readonly count: number;
  /** The count divided by the platform's median day in the visible range. */
  readonly weight: number;
}

export interface CombinedDay {
  readonly date: string;
  /** Raw sum of contributions over the selected platforms. */
  readonly count: number;
  readonly level: Level;
  /** Platforms with a count above 0 only. */
  readonly contributions: readonly PlatformCount[];
}
