import { parseCode } from '../adapters/code.ts';
import { parseGitea } from '../adapters/gitea.ts';
import { parseGithub } from '../adapters/github.ts';
import { parseGitlab } from '../adapters/gitlab.ts';
import codeFile from '../data/code.heatmap.json';
import giteaFile from '../data/gitea.heatmap.json';
import githubFile from '../data/github.heatmap.json';
import gitlabFile from '../data/gitlab.heatmap.json';
import type { DailyCount, PlatformSlug } from '../types.ts';

export type PlatformSources = Readonly<Record<PlatformSlug, readonly DailyCount[]>>;

/** Every platform's daily counts, parsed once at module load. */
export const SOURCES: PlatformSources = {
  code: parseCode(codeFile),
  gitea: parseGitea(giteaFile),
  github: parseGithub(githubFile),
  gitlab: parseGitlab(gitlabFile),
};
