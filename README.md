# Contribution Log

A static website with one contribution heatmap that combines my GitHub, Gitea, Code and GitLab activity, live at [petrubraha.github.io](https://petrubraha.github.io). Each platform has its own hue, so a day's colour hints at where the work happened; hovering, focusing or tapping a day shows its exact count per platform. Year and platform filters live in the URL, so every view can be shared.

## Endpoints

- [gitea](https://host/api/v1/users/petrubraha/heatmap?token=token)
- [github](https://docs.github.com/en/rest/activity/events?apiVersion=2026-03-10#list-events-for-the-authenticated-user)
- [gitlab](https://gitlab.com/users/petrubraha/calendar.json)

## Run Locally

Use Node 22.

```sh
npm ci
npm run dev
```

`npm test` runs the unit tests in `tst/` with coverage, `npm run lint` runs `oxlint`, `npm run format` applies Prettier (with semicolons) and `npm run build` writes the site to `dist/`. Every push to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`.

## How the Colours Work

This section explains how a single day's square gets its colour.

- **Platform hues:** each platform has one fixed hue in the OKLCH colour space: GitHub 145°, Gitea 195°, Code 260° and GitLab 305°.
- **Weights:** a count is divided by its platform's median non-zero day in the visible range, so a typical day weighs about 1 on every platform.
- **Combined hue:** a day's hue is the average of its platforms' hues, each weighted by that platform's weight. Hues are angles on a colour wheel, so they are averaged as directions (a circular mean): 350° and 10° average to 0°, not 180°. Only the hue is averaged; the chroma (saturation) is set afterwards to 90% of the most vivid sRGB value for that hue and lightness, so a mix never turns grey.

```
GitHub weight 1 (145°) + GitLab weight 1 (305°) -> 225°, a teal blue between the two
GitHub weight 3 + GitLab weight 1 -> 154°, close to GitHub's green
```

- **Shared tone:** each day has one lightness, not one per platform. The day's score is the sum of its weights over the selected platforms, and the score's quartile in the visible range gives a level from 1 to 4. Light theme maps levels 1 to 4 to lightness 0.82, 0.72, 0.62 and 0.52 (busier is darker); dark theme reverses it. Days without contributions are grey.

```
GitHub 10 (median 5) + Gitea 3 (median 3) -> score 2 + 1 = 3
score 3 above Q3 of the visible days -> level 4 -> lightness 0.52 in light theme
```

Filters change the inputs: another year changes the medians, and excluding a platform removes its hue and weight from every day. Weights, scores, quartiles and levels are then recomputed, so the same day can get a different hue and lightness in another view.

### Order of Computation

Saturation comes last because it depends on both the hue and the lightness.

```
counts --> weights --> day score --> quartiles --> level --> lightness --+
              |                                                          +--> saturation --> colour
              +-------------------------------------------> hue ---------+
```

| Step       | Also called      | Determined by              | How it's computed                                                      | Scope                                |
| ---------- | ---------------- | -------------------------- | ---------------------------------------------------------------------- | ------------------------------------ |
| Weight     | Normalized count | Raw count, platform median | count ÷ the platform's median non-zero day                             | One per platform per day             |
| Score      | Day score        | Weights                    | Sum of the day's weights                                               | One per day                          |
| Quartiles  | Q1, Q2, Q3       | Scores                     | Nearest rank of the sorted non-zero scores: position `ceil(k × n / 4)` | Shared by all visible days           |
| Level      | Intensity        | Score, quartiles           | 0 if empty; 1 up to Q1, 2 up to Q2, 3 up to Q3, 4 above                | One per day                          |
| Hue        | Colour, tint     | Weights                    | Weighted circular mean of the platforms' hues                          | One per day                          |
| Lightness  | Tone, shade      | Level, theme               | Fixed value per level: light 0.82, 0.72, 0.62, 0.52; dark reversed     | One per day, shared by its platforms |
| Saturation | Chroma           | Hue, lightness             | 90% of the most vivid sRGB chroma at that hue and lightness            | One per day                          |

## Code Data

The Code data comes from my Amazon internship (7 Jul to 6 Nov 2025). The internal platform has no export, so a screenshot of its heatmap was the only source. Each square's shade gave a level from 1 to 4. Counts were generated per level so that all days add up to 773, the real total, then randomized within each level's range.

The total and the active days are real; the per-day counts are not. The website shows the shape of the work over time, an approximation of the real activity rather than an exact log.

### How the data was made

1. **From the picture:** `amazon_heatmap_to_json.py` reads the orange squares in `amazon-heatmap.jpg` (7 Jul to 6 Nov 2025). Each square's shade gives its level, from 1 to 4. A shade doesn't show the exact count, so each level gets the middle of an equal-sized count range. The ranges are sized so all days add up to 773, the total in `amazon-context.txt`. 6 Nov is set to 1, from the tooltip. Output: `archive/amazon-static.heatmap.json`.
2. **Randomized:** `randomize_heatmap.py` shifts each day's count by a random amount within its level's range. Each level's ups and downs cancel out, so the total stays 773. Output: `src/data/code.heatmap.json`.

The screenshot `amazon-heatmap.jpg`, the context file `amazon-context.txt` and the two scripts are not in this repository; only their outputs are.

### Tables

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
