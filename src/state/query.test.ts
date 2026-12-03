import { describe, expect, it } from 'vitest'

import { parseQuery, serializeQuery } from './query.ts'

const YEARS = [2026, 2025, 2024, 2023]

describe('parseQuery', () => {
  it('reads a year that has data', () => {
    expect(parseQuery('?year=2025', YEARS)).toEqual({ year: 2025 })
  })

  it('means the rolling year without a parameter', () => {
    expect(parseQuery('', YEARS)).toEqual({ year: undefined })
  })

  it.each(['?year=abc', '?year=2025.5', '?year=', '?year=1e3', '?year=02025'])(
    'turns the invalid year in %s into the rolling year',
    (search) => {
      expect(parseQuery(search, YEARS).year).toBeUndefined()
    },
  )

  it('turns a year without data into the rolling year', () => {
    expect(parseQuery('?year=2019', YEARS).year).toBeUndefined()
  })
})

describe('serializeQuery', () => {
  it('writes the year', () => {
    expect(serializeQuery({ year: 2024 })).toBe('year=2024')
  })

  it('drops the parameter for the rolling year', () => {
    expect(serializeQuery({ year: undefined })).toBe('')
  })

  it('round-trips through parseQuery', () => {
    const query = { year: 2023 }
    expect(parseQuery(serializeQuery(query), YEARS)).toEqual(query)
  })
})
