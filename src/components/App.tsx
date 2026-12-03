import { useMemo, useState } from 'react'

import { toDay } from '../dates.ts'
import { mergeDays } from '../heatmap/merge.ts'
import { rollingYear } from '../heatmap/range.ts'
import { useTheme } from '../hooks/useTheme.ts'
import { PLATFORMS } from '../platforms/catalog.ts'
import { SOURCES } from '../platforms/sources.ts'
import Heatmap from './Heatmap.tsx'
import ThemeSwitch from './ThemeSwitch.tsx'

const ALL_PLATFORM_SLUGS = PLATFORMS.map((platform) => platform.slug)

function App() {
  const { preference, theme, choosePreference } = useTheme()
  const [today] = useState(() => toDay(new Date()))
  const days = useMemo(() => mergeDays(SOURCES, ALL_PLATFORM_SLUGS, rollingYear(today)), [today])

  return (
    <main>
      <header className="page-header">
        <h1>Contribution Log</h1>
        <ThemeSwitch preference={preference} onChange={choosePreference} />
      </header>
      <Heatmap days={days} theme={theme} year={undefined} />
    </main>
  )
}

export default App
