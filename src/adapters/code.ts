import type { DailyCount } from '../types.ts';
import { parseGithub, type CalendarFile } from './github.ts';

/** The Code file has the GitHub shape today; this file lets it diverge without touching GitHub. */
export function parseCode(file: CalendarFile): DailyCount[] {
  return parseGithub(file);
}
