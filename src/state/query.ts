const YEAR_PARAMETER = 'year'
const YEAR_PATTERN = /^\d{4}$/

/** The view filters kept in the query string. */
export interface ViewQuery {
  /** A calendar year, or `undefined` for the rolling last year. */
  readonly year: number | undefined
}

function parseYear(value: string | null, years: readonly number[]): number | undefined {
  if (value === null || !YEAR_PATTERN.test(value)) {
    return undefined
  }
  const year = Number(value)
  return years.includes(year) ? year : undefined
}

/** Reads the filters from a query string; an invalid or data-less year means the rolling year. */
export function parseQuery(search: string, years: readonly number[]): ViewQuery {
  const parameters = new URLSearchParams(search)
  return { year: parseYear(parameters.get(YEAR_PARAMETER), years) }
}

/** Writes the filters as a query string without the `?`, leaving out defaults. */
export function serializeQuery(query: ViewQuery): string {
  const parameters = new URLSearchParams()
  if (query.year !== undefined) {
    parameters.set(YEAR_PARAMETER, String(query.year))
  }
  return parameters.toString()
}
