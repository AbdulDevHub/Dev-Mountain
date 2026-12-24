# AGENTS.md — Dev Mountain

> Read by AI coding agents working on this repo: commands, conventions and boundaries only.
> Folder map and "where to edit" table: `context/ARCHITECTURE.md`. Current work and todos: `context/PROGRESS_TRACKER.md`.
> After any meaningful change, update this file, `context/PROGRESS_TRACKER.md`, and the "Project Overview" section of `README.md` to reflect the current state — do this proactively, without being asked.

## Project

Dev Mountain is Abdul Khan's ([@AbdulDevHub](https://github.com/AbdulDevHub)) curated developer knowledge base: cheatsheets, guides and link collections, built with Docusaurus and deployed on Vercel at https://dev-mountain.vercel.app.

## Stack

Docusaurus 3 (TypeScript + React), Markdown/MDX content, Infima CSS + `src/css/custom.css`, local search (`@easyops-cn/docusaurus-search-local`), Mermaid. Package manager: Yarn Classic (pinned via `packageManager`).

## Commands

```bash
yarn            # install
yarn start      # dev server → http://localhost:3000
yarn build      # production build → ./build/
yarn serve      # serve the build
```

Verify: yarn typecheck
Verify-full: yarn build

## Conventions

- Every `.md` page has `title`, `description` and `tags` frontmatter; `sidebar_position` where order matters.
- Resource pages live in a topical `resources/<category>/` folder (never the `resources/` root) and must be added to `sidebars-resources.ts` with id `<category>/<filename>` (or the page's frontmatter `id`).
- Add `slug:` frontmatter when a page's URL must survive a folder move.
- Resources are grouped valley > category > page. The five valleys (Code, Computer Science, AI, Tools, Life & Career) exist only in `sidebars-resources.ts` (the homepage tabs, phone menu and map read them from there); folders and URLs stay per category. Non-dev topics go in Life & Career.
- Writing style (Abdul, 2026-12-22): pages are refreshers for Abdul after he has forgotten the topic. Lead with the fundamentals in plain words: a one-line picture, a short "If You Only Remember..." list, everyday comparisons, and every term explained the first time it appears. Prefer a diagram to a paragraph. Put specialist terms, exact figures and edge cases in `<details>` fold-outs. Sample: `resources/ai-systems/ai-factory-infrastructure.md`.
- Working rhythm (Abdul, 2026-12-22): keep `yarn start` running and check changes there; commit locally. Run `yarn build` only right before a push, and push only when he asks.
- The mountain map (homepage, page headers, footer) is generated: `uv run scripts/make_terrain.py` writes `static/terrain/` and `trails.json`. Never edit those by hand. Page markers place themselves from `sidebars-resources.ts`; only a new valley needs a new bearing in the script.
- The About page's cave pictures (`static/cave/`) are generated: `scripts/make_cave.py` (Blender), then `scripts/pack_cave.py`. Never edit them by hand.
- Maths has no formula plugin: write formulas in backticks or code blocks. Pages are MDX, so keep `<` and `{` out of plain text.
- Course pages (Abdul, 2026-12-23): own words only, never copied slides, exams or solutions; never student numbers, UTORids or classmates' names; from CSC367 only general ideas in own words, never its code, slides, exercises or solutions.
- Reading first (Abdul, 2026-12-23): effort goes into how the text is laid out, not into components. Each section opens with its answer in a `<div className="lead">`, then one picture, then short facts to scan. Commands are always code, never squeezed into a sentence. Moving pictures play by themselves with every step written beside them (`Film`, `Flow play`), and pointing at a step jumps to it; he doesn't want to sit and play around, so add no new playgrounds. Samples: `resources/tools-workflow/git-cheatsheet.md` (he likes it) and the other six sample pages, such as `resources/frameworks-libraries/react.md`. He approved rolling this out to every page; progress is in `context/PROGRESS_TRACKER.md`.
- Group resource links under `###` headings.
- Every resource page has a picture tile on its valley page: add a line to `scripts/make_icons.mjs` (a logo or a line icon) and run `node scripts/make_icons.mjs`. Never edit `src/components/PageTiles/icons.json` by hand.
- Every category has an icon for its homepage tile: when adding or renaming one, update `categories` in `scripts/make_icons.mjs` and run it.
- There is no blog (Abdul removed it on 2026-12-23; old posts are in the git history, how to bring it back is in `docs/tutorial-basics/create-a-blog-post.md`).
- There is no navbar (Abdul removed it on 2026-12-23): do not bring one back. The homepage has the tabs, the search box, the GitHub flag on the summit and the theme button in the dot of the "i"; other pages have search and the theme button on top of the sidebar (`src/components/SiteTools`). One search box and one set of tabs per page, never two.

## Boundaries

- Never change `onBrokenLinks: "throw"` in `docusaurus.config.ts`; fix the link instead.
- Do not delete `docs/tutorial-basics/` or `docs/tutorial-extras/` (intentional reference). They are the Docusaurus Guide: listed in `sidebars.ts` and on its front page, `docs/docusaurus-guide.mdx`.
- `src/pages/about-me.tsx` is the short public About Me (Abdul, 2026-12-24). The full version is private, outside this repo, at `~/.claude/reference/about-me.md`: never copy it back here, and keep interview notes, weak spots and job-search plans off the site. When a job, course, certification or main project changes, update both.
- Pictures (Abdul, 2026-12-22): the terminal theme screenshots had his username, computer name and an open tab covered; do the same for any new screenshot.
- Personal info (Abdul, 2026-12-22): outside `about-me.tsx`, never put his email, school login or server, or Windows username in pages; use placeholders (`you@example.com`, `server.example.edu`, `your-username`).
- Git history (Abdul, 2026-12-22): the old school login, server, Gmail and Windows username in past commits stay as they are; no history rewrite. Do not raise it again.

## More

- `README.md`: plain-language overview and contributor how-to. `CONTRIBUTING.md`: full content guide.
- `context/`: ARCHITECTURE.md (structure), PROGRESS_TRACKER.md (state and todos), UI_TOKENS.md + UI_RULES.md (look and feel; read before any UI change).
