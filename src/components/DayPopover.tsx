import {
  autoUpdate,
  flip,
  FloatingPortal,
  offset,
  shift,
  useDismiss,
  useFloating,
  useInteractions,
  useRole,
} from '@floating-ui/react';

import { computeShade } from '../color/shade.ts';
import { formatDay } from '../dates.ts';
import { formatCountLabel } from '../heatmap/labels.ts';
import { PLATFORMS_BY_SLUG } from '../platforms/catalog.ts';
import type { Theme } from '../theme/theme.ts';
import type { CombinedDay, PlatformCount } from '../types.ts';

const ANCHOR_GAP_PX = 8;
const SCREEN_EDGE_PADDING_PX = 8;
const SWATCH_LEVEL = 3;

interface DayPopoverProps {
  readonly day: CombinedDay;
  readonly anchor: Element;
  readonly theme: Theme;
  readonly onClose: () => void;
}

interface PlatformRowProps {
  readonly contribution: PlatformCount;
  readonly theme: Theme;
}

function PlatformRow({ contribution, theme }: PlatformRowProps) {
  const platform = PLATFORMS_BY_SLUG.get(contribution.platform);
  if (platform === undefined) {
    return null;
  }
  const swatchColor = computeShade(platform.hue, SWATCH_LEVEL, theme);

  return (
    <li className="day-popover-row">
      <span className="swatch" style={{ background: swatchColor }} aria-hidden="true" />
      <span className="day-popover-platform">
        <span>{platform.name}</span>
        <span className="muted">{platform.organization}</span>
      </span>
      <span className="day-popover-count">{contribution.count}</span>
      {platform.projects !== undefined && (
        <span className="day-popover-projects muted">
          Projects on this platform: {platform.projects.join(', ')}
        </span>
      )}
    </li>
  );
}

/** One shared popover with the exact counts of the active day, anchored to its square. */
function DayPopover({ day, anchor, theme, onClose }: DayPopoverProps) {
  const { refs, floatingStyles, context } = useFloating({
    open: true,
    onOpenChange: (isOpen) => {
      if (!isOpen) onClose();
    },
    elements: { reference: anchor },
    placement: 'top',
    middleware: [offset(ANCHOR_GAP_PX), flip(), shift({ padding: SCREEN_EDGE_PADDING_PX })],
    whileElementsMounted: autoUpdate,
  });
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: 'tooltip' });
  const { getFloatingProps } = useInteractions([dismiss, role]);

  const rows = [...day.contributions].sort((first, second) => second.count - first.count);

  return (
    <FloatingPortal>
      <div
        ref={refs.setFloating}
        style={floatingStyles}
        className="day-popover"
        {...getFloatingProps()}
      >
        <div className="muted">{formatDay(day.date)}</div>
        <strong className="day-popover-total">{formatCountLabel(day.count)}</strong>
        {rows.length > 0 && (
          <ul className="day-popover-rows">
            {rows.map((contribution) => (
              <PlatformRow key={contribution.platform} contribution={contribution} theme={theme} />
            ))}
          </ul>
        )}
      </div>
    </FloatingPortal>
  );
}

export default DayPopover;
