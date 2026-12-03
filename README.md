# Contribution Log

A static website with one contribution heatmap that combines my GitHub, Gitea, Code and GitLab activity, live at [petrubraha.github.io](https://petrubraha.github.io). Each platform has its own hue, so a day's colour hints at where the work happened; hovering, focusing or tapping a day shows its exact count per platform. Year and platform filters live in the URL, so every view can be shared.

## Run Locally

Use Node 22.

```sh
npm ci
npm run dev
```

`npm test` runs the unit tests in `tst/` with coverage, `npm run lint` runs `oxlint`, `npm run format` applies Prettier (with semicolons) and `npm run build` writes the site to `dist/`. Every push to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`.

## Endpoints

- [gitea](https://host/api/v1/users/petrubraha/heatmap?token=token)
- [github](https://docs.github.com/en/rest/activity/events?apiVersion=2026-03-10#list-events-for-the-authenticated-user)
- [gitlab](https://gitlab.com/users/petrubraha/calendar.json)

## Code Data

The Code data comes from my Amazon internship (7 Jul to 6 Nov 2025). The internal platform has no export, so a screenshot of its heatmap was the only source. Each square's shade gave a level from 1 to 4. Counts were generated per level so that all days add up to 773, the real total, then randomized within each level's range.

The total and the active days are real; the per-day counts are not. The website shows the shape of the work over time, an approximation of the real activity rather than an exact log.

## How the data was made

1. **From the picture:** `amazon_heatmap_to_json.py` reads the orange squares in `amazon-heatmap.jpg` (7 Jul to 6 Nov 2025). Each square's shade gives its level, from 1 to 4. A shade doesn't show the exact count, so each level gets the middle of an equal-sized count range. The ranges are sized so all days add up to 773, the total in `amazon-context.txt`. 6 Nov is set to 1, from the tooltip. Output: `archive/amazon-static.heatmap.json`.
2. **Randomized:** `randomize_heatmap.py` shifts each day's count by a random amount within its level's range. Each level's ups and downs cancel out, so the total stays 773. Output: `src/data/code.heatmap.json`.

The screenshot `amazon-heatmap.jpg`, the context file `amazon-context.txt` and the two scripts are not in this repository; only their outputs are.

## Tables

Base count per level and how much it was randomized:

| Level | Base count | Random change     |
| ----- | ---------- | ----------------- |
| 1     | 5          | ±2                |
| 2     | 13         | ±4                |
| 3     | 22         | ±3                |
| 4     | 34         | none (single day) |

Final counts in `src/data/code.heatmap.json`:

| Level | Days | Counts             |
| ----- | ---- | ------------------ |
| 1     | 50   | 3 to 7 (6 Nov = 1) |
| 2     | 21   | 9 to 17            |
| 3     | 10   | 20 to 25           |
| 4     | 1    | 34                 |
