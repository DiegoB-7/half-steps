# Learning Hub

A personal learning hub built with **Hugo**, hosted on **GitHub Pages** and deployed by **GitHub Actions**.
Every learning journey (MLOps, Chinese, AWS, Alibaba Cloud, …) is organized **like a book**:

```
Journey (a book)  →  Chapter (a phase)  →  Section (a topic: Mermaid diagram + key notes)
Log entry  ── points to a section (and a journey)
Resource   ── points to journeys (and optionally sections)
Tags       ── optional, connect sections across journeys
```

> ⚠️ **This site is public.** Anything you push to `main` is published on GitHub Pages (and the repo itself
> is public, if it's a public repo). Don't put private notes, credentials or personal data in it.

---

## Local setup

You need **Hugo extended ≥ 0.160** and, for search only, **Bun**.

```bash
# Hugo: https://gohugo.io/installation/  (use the *extended* build)
# Bun:  curl -fsSL https://bun.sh/install | bash

hugo server                 # http://localhost:1313/half-steps/ (live reload)
```

Search (⌘K / Ctrl+K) needs the Pagefind index, which `hugo server` doesn't build. To try it locally:

```bash
hugo --minify --baseURL http://localhost:1414/ && bunx pagefind@1.6.0 --site public --serve   # http://localhost:1414/
```

Testing tip: append `?today=2026-12-03` to any URL to see the streak, "this week" and "days to" values as if it
were that day.

## Project layout

```
hugo.toml                     config: repo user/name for "Edit on GitHub", Mermaid version
archetypes/                   front-matter templates for `hugo new content`
content/
  _index.md                   Home
  journeys/<journey>/_index.md                     a journey (book)
  journeys/<journey>/<NN-chapter>/_index.md        a chapter
  journeys/<journey>/<NN-chapter>/<NN-section>/index.md   a section (page bundle, + optional sketch.jpg)
  log/YYYY-MM-DD-slug.md      one file per study session
  resources/_index.md, tags/_index.md
data/resources.yaml           the resources library
layouts/                      custom theme (templates); partials/funcs/* hold the build-time logic
assets/css/main.css           the whole design system (plain CSS + custom properties)
assets/js/                    small vanilla JS (bundled by Hugo's built-in esbuild — no Node needed)
static/                       favicon
.github/workflows/hugo.yml    build → Pagefind → deploy to Pages
```

Folder position defines the book structure and **`weight` defines the order**. The chapter/section numbers
shown in the UI come from that order, not from the `NN-` folder prefix (the prefix just keeps folders sorted
in your editor).

## How to add things

### A journey
```bash
hugo new content journeys/rust/_index.md
```
Fill in `title`, `short` (name used in pills/lists), `goal`, `status` (`active | planned | done`), `started`,
`target`, and `weight` (order on Home).

### A chapter
```bash
hugo new content journeys/rust/01-ownership/_index.md
```
Fields: `title`, `summary`, `weight`, and `milestones`:
```yaml
milestones:
  - { text: "Finish the borrow checker chapter", done: false, due: 2027-01-15 }
```
Open milestones with a `due` date appear in **Coming up** and drive **Days to next milestone**.

### A section
```bash
hugo new content journeys/mlops/02-model-serving/04-autoscaling/index.md
```
The weight is taken from the `NN-` prefix. Set `status` to `planned | draft | reviewed | mastered`;
`reviewed` and `mastered` count as **done**. Optional: `notebook_page`, `est_minutes` (time estimate),
`pages` (book page range, e.g. `"15–30"`), `tags`, `resources` (ids from `data/resources.yaml`). The body is a ` ```mermaid ` block followed by `## Key notes`.

Drop a photo of the notebook page into the same folder as **`sketch.jpg`** (or `.png`/`.webp`) and a
**Notebook photo** tab appears next to the diagram.

### A log entry
```bash
hugo new content log/2026-11-30-ni-hao-pronunciation.md
```
The date comes from the filename. Set `journey` (journey folder name, e.g. `hsk1-workbook`) and `section` — the
section's path **without number prefixes**, e.g. `hsk1-workbook/ni-hao/pronunciation-drills`. Fill in `hours` and the
three headings `## Did`, `## Learned`, `## Stuck on`.

### A resource
Add an entry to `data/resources.yaml`:
```yaml
- id: kserve-docs
  title: KServe documentation
  type: docs            # book | course | textbook | app | docs | video
  journeys: [mlops]
  status: reference     # queued | in-progress | finished | reference
  where: "Model serving"
  url: https://kserve.github.io/website/
```

## From notebook sketch to Mermaid

1. Take a photo of the page; save it as `sketch.jpg` in the section folder.
2. Open **[mermaid.live](https://mermaid.live)** and redraw the sketch. Start from the closest type:
   - boxes and arrows → `flowchart LR` (or `TD` for top-down)
   - request/response over time → `sequenceDiagram`
   - states and transitions → `stateDiagram-v2`
   - a topic with branches (vocabulary, concepts) → `mindmap`
3. Keep labels short; put details in **Key notes**. Quote labels that contain punctuation:
   `A["Base image · python:3.12-slim"]`.
4. Paste the code into the section's ` ```mermaid ` block. `hugo server` shows it rendered immediately.

## Deploying to GitHub Pages

1. Push this repo to GitHub (`DiegoB-7/half-steps`).
2. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
3. Push to `main` (or run the workflow manually from the **Actions** tab). The workflow installs Hugo
   extended and Bun, builds with the Pages `base_url`, runs Pagefind, and deploys.

The site works under a project path (`https://<user>.github.io/<repo>/`) because every URL goes through
`relURL` / `.RelPermalink`. If you rename the repo or fork it, update `repoUser` / `repoName` in `hugo.toml`
(used by the **Edit on GitHub** button) and the local `baseURL`.

## Decisions

Choices I made where the brief left room:

1. **Repo name.** The brief mentions both `learning-hub` and `DiegoB-7/half-steps`. The config uses
   `repoUser = "DiegoB-7"`, `repoName = "half-steps"`. The production base path comes from the workflow, so
   either name deploys correctly. The `github.com//DiegoB-7` double slash in the brief was treated as a typo.
2. **URLs keep the folder numbers** (`/journeys/mlops/02-model-serving/03-kserve/`). Stripping them would need
   per-page `url` overrides, which break silently when you renumber. Log entries still use the clean path
   (`mlops/model-serving/kserve`); a template strips `^\d+-` from each folder to match them.
3. **Chapters get their own page** (sidebar, summary, sections, all milestones) instead of being only an
   anchor on the journey page, so TOC chapter links always land somewhere useful.
4. **Done** = `reviewed` + `mastered`. **Sections written** = anything not `planned`. **To review** = `draft`.
   **Due to review** = `draft` or `reviewed`, oldest `updated` first, max 3. `updated` is mapped to Hugo's
   `.Lastmod`.
5. **Current chapter** = first chapter (by weight) with unfinished sections. Planned journeys don't mark a
   current chapter; a journey with everything done shows "Complete".
6. **Weeks start on Monday.** The **streak** counts consecutive days with at least one log entry, ending today —
   or yesterday, so the streak doesn't drop to zero before you've studied today.
7. **Today-dependent values** (greeting/streak, hours this week, days to milestone, "Today"/"Fri", "This week"
   / "Last week" headings) are computed in the browser from `/log/index.json`. Without JS the page shows
   absolute dates, "—" and a neutral greeting.
8. **Fonts** load from Google Fonts with `display=swap` (simpler than self-hosting; Noto Sans SC is split by
   unicode-range, so only the glyphs you use are downloaded). Chinese text falls back to Noto Sans SC
   automatically, and `:lang(zh)` gets a slightly taller line height.
9. **Dark mode** is included via `prefers-color-scheme`, using the same tokens inverted. The accent becomes
   `#F26B3A` in dark mode because `#C2410C` fails AA on near-black. Mermaid switches from `neutral` to `dark`.
10. **Mermaid** is pinned to `12.3.0` (ESM from jsDelivr) via `params.mermaidVersion`. It loads only when the
    render hook has set the `.Page.Store` flag. On phones, wide diagrams keep a readable size and scroll
    sideways inside the figure.
11. **Pagefind** is pinned to `1.6.0` and runs via `bunx` (no `package.json`). Only section, journey and log
    bodies are indexed (`data-pagefind-body`); the Mermaid source tab is excluded so results aren't noisy.
12. **Filters** on Log and Resources are `aria-pressed` toggle buttons; without JS they're hidden and every
    row is shown.
13. **Journey `short` name** (optional front matter) is used in pills and compact lists — "AWS MLA" reads
    better in a filter pill than the full certification title.
14. **Time estimates.** Sections can set `est_minutes`; the section page shows it, and chapters and journeys
    show the sum ("est. 1.9 h"). The HSK 1 workbook journey uses the estimates from the study plan (29.5 h total).
    Its milestone dates assume ~6 h/week starting Mon Nov 30, 2026 — adjust them in the chapter `_index.md` files.
15. **The "Mark as reviewed / Edit on GitHub" button** opens GitHub's editor for that file. Change `status:`
    there and commit; the site rebuilds on push. Static hosting can't change status with a click.
