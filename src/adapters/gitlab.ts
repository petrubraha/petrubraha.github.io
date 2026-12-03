import type { DailyCount } from '../types.ts';

/** The GitLab calendar export: each `YYYY-MM-DD` key maps to that day's count. */
export type GitlabFile = Readonly<Record<string, number>>;

export function parseGitlab(file: GitlabFile): DailyCount[] {
  return Object.entries(file).map(([date, count]) => ({ date, count }));
}
