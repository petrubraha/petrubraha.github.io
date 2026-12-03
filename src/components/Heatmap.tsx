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

/** Keys that press a button, as a native `<button>` does. */
const ACTIVATION_KEYS: ReadonlySet<string> = new Set(['Enter', ' ']);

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
  const lastDay = days.at(-1) ?? days[0];
  const range: DayRange = { start: days[0].date, end: lastDay.date };
  const tabStopDate =
    focusedDate !== undefined && dayByDate.has(focusedDate) ? focusedDate : range.end;

  const handleKeyDown = (event: KeyboardEvent<SVGRectElement>) => {
    const square = event.currentTarget;
    const currentDate = square.dataset.date;
    if (currentDate === undefined) {
      return;
    }
    if (ACTIVATION_KEYS.has(event.key)) {
      event.preventDefault();
      activate(currentDate, square);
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

  const handleBlur = (event: FocusEvent<SVGRectElement>) => {
    const isFocusLeavingGrid = !gridRef.current?.contains(event.relatedTarget);
    if (isFocusLeavingGrid) {
      clear();
    }
  };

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
      onKeyDown: handleKeyDown,
      onBlur: handleBlur,
    });
  };

  const popoverDay = activeDay === undefined ? undefined : dayByDate.get(activeDay.date);

  return (
    <section className="heatmap" aria-label="Contribution heatmap">
      <h2>{formatHeadingLabel(total, year)}</h2>
      <div ref={gridRef} onPointerLeave={clear}>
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
