import {
  cloneElement,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
} from 'react';
import { ActivityCalendar, type Activity, type BlockElement } from 'react-activity-calendar';

import { mixHue } from '../color/hue.ts';
import { computeShade } from '../color/shade.ts';
import { formatDayLabel, formatHeadingLabel } from '../heatmap/labels.ts';
import { findNextDay } from '../heatmap/navigation.ts';
import type { DayRange } from '../heatmap/range.ts';
import { useActiveDay } from '../hooks/useActiveDay.ts';
import type { Theme } from '../theme/theme.ts';
import type { CombinedDay } from '../types.ts';
import DayPopover from './DayPopover.tsx';

interface HeatmapProps {
  readonly days: CombinedDay[];
  readonly theme: Theme;
  /** The calendar year on show, or `undefined` for the rolling last year. */
  readonly year: number | undefined;
}

function Heatmap({ days, theme, year }: HeatmapProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const { activeDay, activate, clear } = useActiveDay();
  const [focusedDate, setFocusedDate] = useState<string | undefined>(undefined);

  const dayByDate = useMemo(() => new Map(days.map((day) => [day.date, day])), [days]);
  const fillByDate = useMemo(
    () =>
      new Map(
        days.map((day) => [day.date, computeShade(mixHue(day.contributions), day.level, theme)]),
      ),
    [days, theme],
  );
  const total = useMemo(() => days.reduce((sum, day) => sum + day.count, 0), [days]);
  const range: DayRange = { start: days[0].date, end: days[days.length - 1].date };
  const tabStopDate =
    focusedDate !== undefined && dayByDate.has(focusedDate) ? focusedDate : range.end;

  const renderBlock = (block: BlockElement, activity: Activity) => {
    const day = dayByDate.get(activity.date);
    if (day === undefined) {
      return block;
    }
    return cloneElement(block, {
      fill: fillByDate.get(day.date),
      role: 'button',
      tabIndex: day.date === tabStopDate ? 0 : -1,
      'aria-label': formatDayLabel(day),
      onPointerEnter: (event) => activate(day.date, event.currentTarget),
      onClick: (event) => activate(day.date, event.currentTarget),
      onFocus: (event) => {
        setFocusedDate(day.date);
        activate(day.date, event.currentTarget);
      },
    });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const currentDate = (event.target as Element).getAttribute('data-date');
    if (currentDate === null) {
      return;
    }
    const nextDate = findNextDay(currentDate, event.key, range);
    if (nextDate === undefined) {
      return;
    }
    event.preventDefault();
    const nextSquare = gridRef.current?.querySelector<SVGRectElement>(
      `rect[data-date="${nextDate}"]`,
    );
    nextSquare?.focus();
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    const isFocusLeavingGrid = !event.currentTarget.contains(event.relatedTarget);
    if (isFocusLeavingGrid) {
      clear();
    }
  };

  const popoverDay = activeDay === undefined ? undefined : dayByDate.get(activeDay.date);

  return (
    <section className="heatmap" aria-label="Contribution heatmap">
      <h2>{formatHeadingLabel(total, year)}</h2>
      <div ref={gridRef} onKeyDown={handleKeyDown} onBlur={handleBlur} onPointerLeave={clear}>
        <ActivityCalendar
          data={days}
          colorScheme={theme}
          showColorLegend={false}
          showTotalCount={false}
          renderBlock={renderBlock}
        />
      </div>
      {activeDay !== undefined && popoverDay !== undefined && (
        <DayPopover day={popoverDay} anchor={activeDay.element} theme={theme} onClose={clear} />
      )}
    </section>
  );
}

export default Heatmap;
