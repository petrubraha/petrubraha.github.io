import { describe, expect, it } from 'vitest';

import { assignLevels, computeQuartiles } from '../../src/heatmap/levels.ts';

describe('computeQuartiles', () => {
  it('uses nearest-rank values', () => {
    expect(computeQuartiles([8, 1, 7, 2, 6, 3, 5, 4])).toEqual([2, 4, 6]);
  });
});

describe('assignLevels', () => {
  it('lets quartiles coincide for few equal scores', () => {
    expect(assignLevels([1, 1, 1, 5])).toEqual([1, 1, 1, 4]);
  });

  it('spreads distinct scores over all four levels', () => {
    expect(assignLevels([1, 2, 3, 4, 5, 6, 7, 8])).toEqual([1, 1, 2, 2, 3, 3, 4, 4]);
  });

  it('gives zero scores level 0 and ignores them in the quartiles', () => {
    expect(assignLevels([0, 1, 0, 1, 1, 5])).toEqual([0, 1, 0, 1, 1, 4]);
  });

  it('gives an all-zero range level 0 everywhere', () => {
    expect(assignLevels([0, 0, 0])).toEqual([0, 0, 0]);
  });
});
