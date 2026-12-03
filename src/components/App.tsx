import { useMemo, useState } from 'react';

import { toDay } from '../dates.ts';
import { mergeDays } from '../heatmap/merge.ts';
import { calendarYear, rollingYear } from '../heatmap/range.ts';
import { yearsWithContributions } from '../heatmap/years.ts';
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
  const [today] = useState(() => toDay(new Date()));
  const years = useMemo(() => yearsWithContributions(SOURCES, today), [today]);
  const { query, updateQuery } = useQuery(years);
  const { year, platforms } = query;

  const days = useMemo(() => {
    const range = year === undefined ? rollingYear(today) : calendarYear(year, today);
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
