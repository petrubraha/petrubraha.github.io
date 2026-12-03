import { useMemo, useState } from 'react';

import { extractUtcDay } from '../dates.ts';
import { mergeDays } from '../heatmap/merge.ts';
import { createCalendarYear, createRollingYear } from '../heatmap/range.ts';
import { listYearsWithContributions } from '../heatmap/years.ts';
import { useQuery } from '../hooks/useQuery.ts';
import { useTheme } from '../hooks/useTheme.ts';
import { SOURCES } from '../platforms/sources.ts';
import { togglePlatform } from '../state/query.ts';
import Heatmap from './Heatmap.tsx';
import PlatformFilter from './PlatformFilter.tsx';
import ThemeSwitch from './ThemeSwitch.tsx';
import YearFilter from './YearFilter.tsx';

function App() {
  const { preference, theme, choosePreference } = useTheme();
  const [today] = useState(() => extractUtcDay(new Date()));
  const years = useMemo(() => listYearsWithContributions(SOURCES, today), [today]);
  const { query, updateQuery } = useQuery(years);
  const { year, platforms } = query;

  const days = useMemo(() => {
    const range = year === undefined ? createRollingYear(today) : createCalendarYear(year, today);
    return mergeDays(SOURCES, platforms, range);
  }, [today, year, platforms]);

  return (
    <main>
      <header className="page-header">
        <h1>Contribution Log</h1>
        <ThemeSwitch preference={preference} onChange={choosePreference} />
      </header>
      <div className="filters">
        <YearFilter
          years={years}
          year={year}
          onChange={(nextYear) => updateQuery({ ...query, year: nextYear })}
        />
        <PlatformFilter
          platforms={platforms}
          theme={theme}
          onToggle={(slug) => updateQuery({ ...query, platforms: togglePlatform(platforms, slug) })}
        />
      </div>
      <Heatmap days={days} theme={theme} year={year} />
    </main>
  );
}

export default App;
