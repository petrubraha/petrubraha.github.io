"""Copy a GitHub-style heatmap JSON, adding per-level randomness to the counts.

Usage:
    python randomize_heatmap.py amazon-heatmap.json amazon-heatmap-randomized.json

Each day moves by a random whole number within its level's +/- spread. The
changes within a level add up to zero, so every level's total, and the overall
total, stay the same. Days in KEEP are left as they are.
"""
import json
import random
import sys
from collections import defaultdict

SEED = 2025

# Max +/- change per level. Each stays inside its level's count range
# (1-8, 9-17, 18-25, 26+) so a day never looks like a different level.
SPREAD = {1: 2, 2: 4, 3: 3, 4: 0}

# Known exact counts (tooltip in amazon-context.jpg).
KEEP = {"2025-11-06"}


def zero_sum_offsets(n, spread, rng):
    # Random offsets in [-spread, spread], nudged one step at a time until they sum to 0.
    offsets = [rng.randint(-spread, spread) for _ in range(n)]
    while sum(offsets) != 0:
        step = -1 if sum(offsets) > 0 else 1
        movable = [i for i, o in enumerate(offsets) if -spread <= o + step <= spread]
        offsets[rng.choice(movable)] += step
    return offsets


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    with open(sys.argv[1], encoding="utf-8") as f:
        data = json.load(f)

    rng = random.Random(SEED)
    by_level = defaultdict(list)
    for day in data["contributions"]:
        if day["level"] > 0 and day["date"] not in KEEP:
            by_level[day["level"]].append(day)

    for level, days in sorted(by_level.items()):
        for day, offset in zip(days, zero_sum_offsets(len(days), SPREAD[level], rng)):
            day["count"] += offset

    with open(sys.argv[2], "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)

    print(f"total: {sum(d['count'] for d in data['contributions'])}")
    for level in range(1, 5):
        counts = sorted(d["count"] for d in data["contributions"] if d["level"] == level)
        print(f"  level {level}: {len(counts):3d} days, counts {min(counts)}-{max(counts)}, sum {sum(counts)}, values {counts}")


if __name__ == "__main__":
    main()
