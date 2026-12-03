import { useMemo, useState } from 'react'

import { toDay } from '../dates.ts'
import { mergeDays } from '../heatmap/merge.ts'
import { calendarYear, rollingYear } from '../heatmap/range.ts'
import { yearsWithContributions } from '../heatmap/years.ts'
import { useQuery } from '../hooks/useQuery.ts'
import { useTheme } from '../hooks/useTheme.ts'
import { PLATFORMS } from '../platforms/catalog.ts'
import { SOURCES } from '../platforms/sources.ts'
import Heatmap from './Heatmap.tsx'
import ThemeSwitch from './ThemeSwitch.tsx'
import YearFilter from './YearFilter.tsx'

const ALL_PLATFORM_SLUGS = PLATFORMS.map((platform) => platform.slug)

function App() {
  const { preference, theme, choosePreference } = useTheme()
  const [today] = useState(() => toDay(new Date()))
  const years = useMemo(() => yearsWithContributions(SOURCES, today), [today])
  const { query, updateQuery } = useQuery(years)
  const { year } = query

  const days = useMemo(() => {
    const range = year === undefined ? rollingYear(today) : calendarYear(year, today)
    return mergeDays(SOURCES, ALL_PLATFORM_SLUGS, range)
  }, [today, year])

  return (
    <main>
      <header className="page-header">
        <h1>Contribution Log</h1>
        <ThemeSwitch preference={preference} onChange={choosePreference} />
      </header>
      <div className="filters">
        <YearFilter years={years} year={year} onChange={(nextYear) => updateQuery({ ...query, year: nextYear })} />
      </div>
      <Heatmap days={days} theme={theme} year={year} />
    </main>
  )
}

export default App
