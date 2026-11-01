"""Turn the orange (Amazon) part of amazon-heatmap.jpg into GitHub-heatmap JSON.

Usage (needs Pillow: pip install pillow):
    python amazon_heatmap_to_json.py amazon-heatmap.jpg amazon-heatmap.json

The squares only come in 4 shades, so a day's exact count can't be read from
the picture. Counts are estimated from the shade and scaled so that they add up
to the real total from amazon-context.txt (773 changes since 2025-07-07).
"""
import json
import sys
from datetime import date, timedelta

from PIL import Image

# Pixel position of the top-left corner of each orange column / row in the image.
COLUMN_X = [602, 625, 648, 671, 694, 717, 740, 763, 786, 809, 832, 855, 878, 901, 924, 948, 971, 993]
ROW_Y = [98, 122, 147, 172, 196, 221, 246]  # Sunday .. Saturday
CELL = 19
FIRST_SUNDAY = date(2025, 7, 6)  # first orange column

# Data range, from amazon-context.txt and the "1 on Thursday November 6th 2025" tooltip.
START, END = date(2025, 7, 7), date(2025, 11, 6)
TOTAL = 773
KNOWN = {date(2025, 11, 6): 1}

# Shades measured in the image, by level. "None" marks squares past the last day.
SHADES = {
    None: (1, 1, 1),
    0: (7, 8, 13),
    1: (55, 21, 2),
    2: (144, 31, 0),
    3: (170, 94, 65),
    4: (255, 208, 120),
}


def cell_colour(img, x, y):
    # Median of the square's inner pixels, skipping the edges and any outline.
    pixels = [img.getpixel((px, py)) for px in range(x + 5, x + CELL - 5) for py in range(y + 5, y + CELL - 5)]
    return tuple(sorted(channel)[len(channel) // 2] for channel in zip(*pixels))


def closest_level(colour):
    return min(SHADES, key=lambda level: sum((a - b) ** 2 for a, b in zip(SHADES[level], colour)))


def read_levels(path):
    img = Image.open(path).convert("RGB")
    levels = {}
    for col, x in enumerate(COLUMN_X):
        for row, y in enumerate(ROW_Y):
            level = closest_level(cell_colour(img, x, y))
            day = FIRST_SUNDAY + timedelta(weeks=col, days=row)
            if level is not None and START <= day <= END:
                levels[day] = level
    return levels


def estimate_counts(levels):
    # Assume each level covers an equal-width range of counts (level k = (k-1)*w+1 .. k*w)
    # and give each day the middle of its range: (k - 0.5) * w + 0.5.
    # w is chosen so that all days add up to TOTAL.
    unknown = {day: k for day, k in levels.items() if k > 0 and day not in KNOWN}
    remaining = TOTAL - sum(KNOWN.values())
    width = (remaining - 0.5 * len(unknown)) / sum(k - 0.5 for k in unknown.values())
    counts = {day: round((k - 0.5) * width + 0.5) for day, k in unknown.items()}

    # The top level has no upper bound, so it absorbs the rounding difference.
    top = max(unknown.values())
    top_days = sorted(day for day, k in unknown.items() if k == top)
    diff = remaining - sum(counts.values())
    for i, day in enumerate(top_days):
        counts[day] += diff // len(top_days) + (i < diff % len(top_days))

    counts.update(KNOWN)
    return counts, width


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    levels = read_levels(sys.argv[1])
    counts, width = estimate_counts(levels)

    contributions = []
    day = date(2025, 1, 1)
    while day.year == 2025:
        contributions.append({"date": day.isoformat(), "count": counts.get(day, 0), "level": levels.get(day, 0)})
        day += timedelta(days=1)

    with open(sys.argv[2], "w", encoding="utf-8") as f:
        json.dump({"total": {"2025": sum(counts.values())}, "contributions": contributions}, f, indent=2)

    active = sorted(levels.values())
    print(f"days with contributions: {sum(1 for k in active if k)}")
    for k in range(1, 5):
        values = sorted({counts[d] for d, lv in levels.items() if lv == k})
        print(f"  level {k}: {active.count(k):3d} days, counts {values}")
    print(f"level width w = {width:.2f}, total = {sum(counts.values())}")


if __name__ == "__main__":
    main()
