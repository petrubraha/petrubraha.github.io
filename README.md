# Amazon heatmap

## Endpoints

- [gitea](https://host/api/v1/users/petrubraha/heatmap?token=token)
- [github](https://docs.github.com/en/rest/activity/events?apiVersion=2026-03-10#list-events-for-the-authenticated-user)
- [gitlab](https://gitlab.com/users/petrubraha/calendar.json)

## How the data was made

1. **From the picture:** `amazon_heatmap_to_json.py` reads the orange squares in `amazon-heatmap.jpg` (7 Jul – 6 Nov 2025). Each square's shade gives its level, from 1 to 4. A shade doesn't show the exact count, so each level gets the middle of an equal-sized count range. The ranges are sized so all days add up to 773, the total in `amazon-context.txt`. 6 Nov is set to 1, from the tooltip. Output: `amazon-heatmap.json`.
2. **Randomized:** `randomize_heatmap.py` shifts each day's count by a random amount within its level's range. Each level's ups and downs cancel out, so the total stays 773. Output: `amazon-heatmap-randomized.json`.

## Tables

Base count per level and how much it was randomized:

| Level | Base count | Random change     |
| ----- | ---------- | ----------------- |
| 1     | 5          | ±2                |
| 2     | 13         | ±4                |
| 3     | 22         | ±3                |
| 4     | 34         | none (single day) |

Final counts in `amazon-heatmap-randomized.json`:

| Level | Days | Counts          |
| ----- | ---- | --------------- |
| 1     | 50   | 3–7 (6 Nov = 1) |
| 2     | 21   | 9–17            |
| 3     | 10   | 20–25           |
| 4     | 1    | 34              |
