import { cloneElement, useMemo } from 'react'
import { ActivityCalendar, type Activity, type BlockElement } from 'react-activity-calendar'

import { mixHue } from '../color/hue.ts'
import { shade } from '../color/shade.ts'
import type { Theme } from '../theme/theme.ts'
import type { CombinedDay } from '../types.ts'

const COUNT_FORMAT = new Intl.NumberFormat('en-US')

interface HeatmapProps {
  readonly days: CombinedDay[]
  readonly theme: Theme
  /** The calendar year on show, or `undefined` for the rolling last year. */
  readonly year: number | undefined
}

function headingText(total: number, year: number | undefined): string {
  const noun = total === 1 ? 'contribution' : 'contributions'
  const period = year === undefined ? 'the last year' : String(year)
  return `${COUNT_FORMAT.format(total)} ${noun} in ${period}`
}

function Heatmap({ days, theme, year }: HeatmapProps) {
  const dayByDate = useMemo(() => new Map(days.map((day) => [day.date, day])), [days])
  const total = useMemo(() => days.reduce((sum, day) => sum + day.count, 0), [days])

  const renderBlock = (block: BlockElement, activity: Activity) => {
    const day = dayByDate.get(activity.date)
    if (day === undefined) {
      return block
    }
    const fill = shade(mixHue(day.contributions), day.level, theme)
    return cloneElement(block, { fill })
  }

  return (
    <section className="heatmap" aria-label="Contribution heatmap">
      <h2>{headingText(total, year)}</h2>
      <ActivityCalendar
        data={days}
        colorScheme={theme}
        showColorLegend={false}
        showTotalCount={false}
        renderBlock={renderBlock}
      />
    </section>
  )
}

export default Heatmap
