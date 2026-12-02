# Contribution Log Website

A static website with one combined contribution heatmap built from four platforms. It is hosted on GitHub Pages at `https://petrubraha.github.io`.

## Project Constraints

- **Data untouched:** never edit the `*.heatmap.json` files by hand; adapters read them as they are.
- **Archive untouched:** `archive/` stays out of the build and is not imported.
- **Node version:** Node 22, both locally and in CI.
- **Docs home:** the repo has no `CLAUDE.md`, so `README.md` is the only doc to keep current.

## Definition of Done

- **Build and lint:** `npm run build` and `npm run lint` both pass.
- **Tests:** `npm test` (Vitest) is green; every adapter, the merge, the levels and the URL state have tests.
- **Site live:** `https://petrubraha.github.io` shows the heatmap after a push to `main`.
- **Data intact:** the yearly totals match the source files (e.g. GitHub 2025 = 1053, Amazon 2025 = 773).

## Decisions

- **Frontend stack:** Vite + React + TypeScript. Vite outputs plain static files for Pages, and React handles the filter and popover state.
- **Heatmap library:** `react-activity-calendar`. Its input is `{date, count, level}`, the same shape as `github.heatmap.json`, and it can render each square through a custom block hook.
- **No SSR:** the JSONs are imported at build time (`import data from './data/x.heatmap.json'`). Vite bundles them, so there is no server, no fetch and no loading or error state.
- **Combined heatmap:** one grid; each day's count is the sum over all selected platforms.
- **Recomputed levels:** levels are computed in one place from the combined, filtered counts. The `level` fields in the GitHub and Code files are ignored because they are wrong once sources are added together.
- **UTC days:** every date is a UTC calendar day, so Gitea timestamps never move a day in other timezones.
- **Rolling default:** the default view is the last 365 days ending today (UTC). Year buttons switch to one calendar year.
- **URL state:** filters live in the query string (`?year=2025&platforms=github,gitea`). Views are shareable and survive a reload without a router.
- **User site:** the repo is renamed to `petrubraha.github.io`, so Vite's `base` stays `/`.

## Data

### Sources

| File                  | Platform | Shape                                                 | Range                   |
| --------------------- | -------- | ----------------------------------------------------- | ----------------------- |
| `github.heatmap.json` | GitHub   | `{total, contributions: [{date, count, level}]}`      | 2023-01-01 → 2026-12-31 |
| `code.heatmap.json`   | Code     | `{total, contributions: [{date, count, level}]}`      | 2025-01-01 → 2025-12-31 |
| `gitlab.heatmap.json` | GitLab   | `{"YYYY-MM-DD": count}`                               | 2026-04-09 → 2026-09-30 |
| `gitea.heatmap.json`  | Gitea    | `[{timestamp, contributions}]` (Unix s, midnight UTC) | 2026-03-18 → 2026-10-23 |

- **Unsorted input:** `github.heatmap.json` lists years newest-first (2026 … 2023); adapters must not assume order.
- **Future zeros:** the GitHub file holds zero-count days after today; the range step cuts them off.

### Platform Model

```ts
type PlatformSlug = "code" | "gitea" | "github" | "gitlab";

interface Platform {
  readonly slug: PlatformSlug;
  readonly name: string;
  readonly organization: string;
  readonly url?: string;
  readonly projects?: readonly string[];
  readonly description?: string;
}
```

- **Only model:** `Platform` is the single model. Organization and projects are plain strings on it.
- **Interface form:** an `interface` plus `const` objects, not a `class`. Vite's TS template enables `erasableSyntaxOnly`, which forbids constructor parameter properties.

| Slug     | Name   | Organization |
| -------- | ------ | ------------ |
| `code`   | Code   | Amazon       |
| `gitea`  | Gitea  | Varful       |
| `github` | GitHub | Personal     |
| `gitlab` | GitLab | Infineon     |

- **Open values:** the organization per platform and the `TBD` project lists need confirming before step 2.

### Internal Types

```ts
interface DailyCount {
  readonly date: string;
  readonly count: number;
}

interface CombinedDay {
  readonly date: string;
  readonly count: number; // sum over selected platforms
  readonly level: 0 | 1 | 2 | 3 | 4;
  readonly byPlatform: Partial<Record<PlatformSlug, number>>;
}
```

### Level Rule

- **Zero days:** count `0` is level `0`.
- **Quartiles:** take the non-zero counts in the visible range; level 1 is ≤ Q1, level 2 is ≤ Q2, level 3 is ≤ Q3, level 4 is above Q3.
- **Why quartiles:** one big day (e.g. 34) does not flatten every other day to level 1, which a `count / max` scale would do.
- **Visible range:** levels are recomputed when the year or platform filter changes, so every view uses the full colour scale.

## Modular Design

### Folders

```
src/
  data/            *.heatmap.json (moved, unchanged)
  platforms/
    platform.ts    Platform type and the four platform constants
    sources.ts     registry: platform → its DailyCount[]
  adapters/
    calendar.ts    {total, contributions[]} → DailyCount[]   (GitHub, Code)
    date-map.ts    {"date": count} → DailyCount[]            (GitLab)
    timestamps.ts  [{timestamp, contributions}] → DailyCount[] (Gitea)
  heatmap/
    range.ts       rolling year and calendar year date ranges
    merge.ts       DailyCount[] per platform → CombinedDay[] (zero-filled)
    levels.ts      quartile level rule
  state/
    url-state.ts   read/write year and platforms from the query string
  components/
    App.tsx, Heatmap.tsx, DayPopover.tsx, YearFilter.tsx, PlatformFilter.tsx
```

### Import Rules

- **One direction:** `components → state, heatmap → platforms → adapters`. Nothing imports upward.
- **Pure core:** `adapters/`, `heatmap/` and `state/` have no React imports, so they can be tested without a DOM and reused elsewhere.
- **Shape-named adapters:** adapters are named after the data shape, not the platform, so a new source with a known shape needs no new adapter.

### Extension Points

- **New platform:** add a slug, a `Platform` constant and one line in `sources.ts`.
- **New shape:** add one adapter in `adapters/` with its test.
- **Future filters:** a filter is a function `CombinedDay[] → CombinedDay[]` or a platform predicate, added next to the existing ones.

## Steps

### 1. Project Scaffold

- **Vite template:** create the app with the `react-ts` template in the repo root, add Vitest.
- **Move data:** `git mv *.heatmap.json src/data/`.
- **Ignore build:** add `node_modules/` and `dist/` to `.gitignore`.

### 2. Platform Model

- **Platform file:** `platforms/platform.ts` with the type and the four constants from the table.
- **No sources yet:** `sources.ts` comes in step 6, after the adapters exist.

### 3. Calendar Adapter

- **Mapping:** `contributions[]` → `{date, count}`; drop `level` and `total`.
- **Tests:** unsorted input, and the per-year sums equal `total`.

### 4. Date-Map Adapter

- **Mapping:** each key/value pair → `{date, count}`.
- **Tests:** an empty object gives `[]`; dates pass through unchanged.

### 5. Timestamp Adapter

- **Mapping:** `timestamp * 1000` → UTC `YYYY-MM-DD`; `contributions` → `count`.
- **Same-day sum:** several timestamps on one UTC day are summed. Today's file has one per day, but Gitea can return 15-minute buckets (see `archive/gitea-15-minutes.heatmap.json`).
- **Tests:** `1773792000` → `2026-03-18`; two buckets on one day are summed.

### 6. Merge and Levels

- **Source registry:** `sources.ts` runs each file through its adapter once at module load.
- **Range:** `rollingYear(today)` gives today − 364 days → today; `calendarYear(y)` gives Jan 1 → Dec 31, cut at today.
- **Merge:** zero-fill every day in the range (the library draws only the dates it receives) and sum the selected platforms into `CombinedDay`.
- **Levels:** apply the quartile rule.
- **Tests:** zero-fill length, the sum per day, the level edges, and an all-zero range.

### 7. Heatmap Render

- **Component:** `Heatmap.tsx` renders `react-activity-calendar` with `CombinedDay[]`.
- **Colour scheme:** follow `prefers-color-scheme`; pass a 5-colour theme for light and dark.
- **Heading:** "N contributions in the last year" or "N contributions in 2025".

### 8. Day Popover

- **Trigger:** wrap each block through the library's block render hook; open on hover and on keyboard focus, and on tap for touch.
- **Positioning:** use `@floating-ui/react` so the popover flips at screen edges.
- **Content:** the date (`Tue, 14 Apr 2026`), the total, then one row per platform with a count above 0, showing the name, organization, count and projects.
- **Honest labels:** the projects are listed as "Projects on this platform". The counts are per platform per day, so the popover does not claim which project got that day's work.

#### Professional Feel

- **Fast open:** no fade longer than 100 ms; no delay on hover.
- **Clear hierarchy:** the total in bold at the top; platform rows sorted by count, highest first.
- **Quiet styling:** one neutral surface, a 1 px border, a small shadow; no bright colours except the level swatch.
- **Zero day:** show "No contributions" instead of an empty list.
- **Stable size:** a fixed max width so the popover does not jump while the pointer moves across the grid.

### 9. Year Filter

- **Options:** "Last year" (default) plus one button per year with data, newest first (2026, 2025, 2024, 2023).
- **Years source:** derived from the data, not hard-coded.
- **URL sync:** `?year=2025`; no parameter means rolling.
- **Tests:** an invalid year in the URL falls back to rolling.

### 10. Platform Filter

- **Chips:** one toggle chip per platform showing the name and organization; all on by default.
- **Empty state:** with every chip off, the grid shows all zeros and the text "Select a platform".
- **URL sync:** `?platforms=github,gitea`; no parameter means all.
- **Organization filter:** not separate; each platform has exactly one organization, so the platform chip covers it.
- **Tests:** unknown slugs in the URL are ignored.

### 11. Pages Deploy

- **Repo rename:** rename the GitHub repo to `petrubraha.github.io` (a settings change, not a commit) and set Pages → Source to "GitHub Actions".
- **Workflow:** `.github/workflows/deploy.yml` runs on push to `main` and on `workflow_dispatch`.
- **Build job:** checkout, `actions/setup-node` (Node 22, npm cache), `npm ci`, `npm test`, `npm run build`, `actions/upload-pages-artifact` with `dist/`.
- **Deploy job:** `actions/deploy-pages` with `permissions: pages: write, id-token: write`.

## Offline Behaviour

- **Bundled data:** all data ships inside the JS bundle; the site makes no network calls after it loads.
- **Nothing disabled:** every filter and the popover work offline once the page is open, so no offline message is needed.
- **No service worker:** a first visit still needs the internet; offline caching is out of scope.

## Keep What Works

- **Source files:** the four JSON files keep their original shapes; adapters adapt to them instead of rewriting them.
- **README notes:** the "How the data was made" section and the endpoint list stay in the README.

## Out of Scope

- **Project filter:** the data is counted per platform per day, not per project, so a project filter would show wrong counts.
- **Skill filter:** there is no skill data yet.
- **Live fetching:** the JSONs are the only source of truth; no API calls at build or run time.
- **Icons:** no platform or organization icons in this version.
