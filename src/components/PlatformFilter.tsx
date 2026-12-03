import { computeShade } from '../color/shade.ts';
import { PLATFORMS } from '../platforms/catalog.ts';
import type { Theme } from '../theme/theme.ts';
import type { PlatformSlug } from '../types.ts';

const SWATCH_LEVEL = 3;

interface PlatformFilterProps {
  readonly platforms: readonly PlatformSlug[];
  readonly theme: Theme;
  readonly onToggle: (slug: PlatformSlug) => void;
}

/** One toggle chip per platform; the chips double as the colour legend. */
function PlatformFilter({ platforms, theme, onToggle }: PlatformFilterProps) {
  return (
    <fieldset className="chips">
      <legend className="visually-hidden">Platforms</legend>
      {PLATFORMS.map((platform) => {
        const isSelected = platforms.includes(platform.slug);
        const isLastSelected = isSelected && platforms.length === 1;
        return (
          <button
            key={platform.slug}
            type="button"
            className="chip"
            aria-pressed={isSelected}
            aria-disabled={isLastSelected}
            title={isLastSelected ? 'At least one platform stays on' : undefined}
            onClick={() => onToggle(platform.slug)}
          >
            <span
              className="swatch"
              style={{ background: computeShade(platform.hue, SWATCH_LEVEL, theme) }}
              aria-hidden="true"
            />
            <span>{platform.name}</span>
            <span className="muted">{platform.organization}</span>
          </button>
        );
      })}
    </fieldset>
  );
}

export default PlatformFilter;
