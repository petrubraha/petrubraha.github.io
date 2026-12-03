import type { Level } from '../types.ts';

const QUARTER_COUNT = 4;

/** Nearest-rank quartiles Q1, Q2 and Q3 of a non-empty list of scores. */
export function computeQuartiles(scores: readonly number[]): readonly [number, number, number] {
  const sorted = [...scores].sort((first, second) => first - second);
  const findQuartile = (quarter: number): number => {
    const rank = Math.ceil((quarter * sorted.length) / QUARTER_COUNT);
    return sorted[rank - 1];
  };
  return [findQuartile(1), findQuartile(2), findQuartile(3)];
}

/** Gives each score its level: 0 for a zero score, else 1 to 4 by the non-zero quartiles. */
export function assignLevels(scores: readonly number[]): Level[] {
  const nonZeroScores = scores.filter((score) => score > 0);
  if (nonZeroScores.length === 0) {
    return scores.map(() => 0);
  }
  const [firstQuartile, secondQuartile, thirdQuartile] = computeQuartiles(nonZeroScores);
  return scores.map((score): Level => {
    if (score <= 0) return 0;
    if (score <= firstQuartile) return 1;
    if (score <= secondQuartile) return 2;
    if (score <= thirdQuartile) return 3;
    return 4;
  });
}
