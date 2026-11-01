"""Compare a 15-minute contribution heatmap with a per-day one.

Usage:
    python compare_heatmaps.py petru-heatmap.json petru-heatmap-pe-zile.json
"""
import json
import sys
from collections import Counter
from datetime import datetime, timedelta, timezone


def load(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def utc(ts):
    return datetime.fromtimestamp(ts, timezone.utc)


def last_sunday(year, month):
    # Last day of the month, then step back to Sunday (weekday 6).
    next_month = datetime(year + (month == 12), month % 12 + 1, 1, tzinfo=timezone.utc)
    day = next_month - timedelta(days=1)
    return day - timedelta(days=(day.weekday() - 6) % 7)


def romania_offset_hours(ts):
    # EU rule: summer time (UTC+3) from last Sunday of March 01:00 UTC
    # to last Sunday of October 01:00 UTC, otherwise UTC+2.
    year = utc(ts).year
    start = last_sunday(year, 3).replace(hour=1)
    end = last_sunday(year, 10).replace(hour=1)
    return 3 if start <= utc(ts) < end else 2


def sum_per_day(entries, offset_hours):
    # Group entries into days shifted by offset_hours, keyed by that day's midnight
    # written as a UTC timestamp (the format the daily file uses).
    days = Counter()
    for e in entries:
        local_ts = e["timestamp"] + offset_hours(e["timestamp"]) * 3600
        days[local_ts // 86400 * 86400] += e["contributions"]
    return days


def mismatches(computed, daily):
    return [
        (utc(day).date(), computed.get(day, 0), daily.get(day, 0))
        for day in sorted(set(computed) | set(daily))
        if computed.get(day, 0) != daily.get(day, 0)
    ]


def describe(name, entries):
    stamps = [e["timestamp"] for e in entries]
    total = sum(e["contributions"] for e in entries)
    print(f"{name}")
    print(f"  entries:             {len(entries)}")
    print(f"  total contributions: {total}")
    print(f"  range (UTC):         {utc(min(stamps))} -> {utc(max(stamps))}")
    print(f"  all on 15-min marks: {all(t % 900 == 0 for t in stamps)}")
    print(f"  all at midnight UTC: {all(t % 86400 == 0 for t in stamps)}")
    return total


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    fine_path, daily_path = sys.argv[1], sys.argv[2]
    fine, daily_entries = load(fine_path), load(daily_path)

    fine_total = describe(fine_path, fine)
    daily_total = describe(daily_path, daily_entries)
    print(f"\nSame total: {fine_total == daily_total}")

    daily = {e["timestamp"]: e["contributions"] for e in daily_entries}

    print("\nDays that differ when the 15-minute file is summed per day:")
    for label, offset in [
        ("UTC", lambda ts: 0),
        ("fixed UTC+3", lambda ts: 3),
        ("Romania time (UTC+2 / UTC+3 in summer)", romania_offset_hours),
    ]:
        bad = mismatches(sum_per_day(fine, offset), daily)
        print(f"  {label}: {len(bad)}")
        for day, computed, expected in bad[:5]:
            print(f"      {day}: summed {computed}, daily file has {expected}")


if __name__ == "__main__":
    main()
