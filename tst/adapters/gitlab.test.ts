import { describe, expect, it } from 'vitest';

import { parseGitlab } from '../../src/adapters/gitlab.ts';
import gitlabFile from '../../src/data/gitlab.heatmap.json';

describe('parseGitlab', () => {
  it('gives no days for an empty object', () => {
    expect(parseGitlab({})).toEqual([]);
  });

  it('passes dates through unchanged', () => {
    expect(parseGitlab({ '2026-04-09': 3, '2026-04-10': 2 })).toEqual([
      { date: '2026-04-09', count: 3 },
      { date: '2026-04-10', count: 2 },
    ]);
  });

  it('reads every day of the real file', () => {
    const days = parseGitlab(gitlabFile);
    expect(days).toHaveLength(Object.keys(gitlabFile).length);
    expect(days[0]).toEqual({ date: '2026-04-09', count: 3 });
  });
});
