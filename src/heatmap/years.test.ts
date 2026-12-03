import { describe, expect, it } from 'vitest'

import { SOURCES, type PlatformSources } from '../platforms/sources.ts'
import { yearsWithContributions } from './years.ts'

const TODAY = '2026-12-02'

describe('yearsWithContributions', () => {
  it('lists the years of the current data, newest first', () => {
    expect(yearsWithContributions(SOURCES, TODAY)).toEqual([2026, 2025, 2024, 2023])
  })

  it('skips years with only zero counts or only days after today', () => {
    const sources: PlatformSources = {
      github: [
        { date: '2022-05-01', count: 0 },
        { date: '2024-05-01', count: 2 },
        { date: '2027-01-01', count: 4 },
      ],
      gitlab: [{ date: '2025-03-01', count: 1 }],
      gitea: [],
      code: [],
    }
    expect(yearsWithContributions(sources, TODAY)).toEqual([2025, 2024])
  })
})
