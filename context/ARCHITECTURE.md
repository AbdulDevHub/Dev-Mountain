# Architecture

> Purpose: where content and code live in Dev Mountain, how the two docs instances fit together, and which file to edit for each kind of change.
> Read this before adding pages, categories, menu items or homepage sections.
> Keep it at folder level (not per file) so it stays accurate; update it when a folder, plugin or config pattern changes.

## Folder map

```
resources/            Main content (second docs plugin instance, id "resources", route /resources)
  index.md            Resources landing page
  <category>/         One folder per sidebar category; ids are "<category>/<file>"
                      ai-systems, algorithms, classic-ai, cs-concepts, cs-theory, design-ui, digital-media,
                      frameworks-libraries, getting-started, infrastructure-devops, machine-learning,
                      maths, programming-languages, project-management,
                      quality-testing-performance, references-knowledge, scripting-automation,
                      security-privacy, system-design, systems-programming, terminal-shell, tools-workflow, web-fundamentals
docs/                 How-to guides about the site (default docs instance, sidebars.ts): the Docusaurus Guide. Front page: docusaurus-guide.mdx, behind the right-hand door on the About page. Keep tutorial-basics/ and tutorial-extras/.
src/pages/            index.tsx (homepage), about.tsx (project page, with how the site is built), about-me.tsx (short public bio; the full one is private, see AGENTS.md)
plugins/page-index.ts Shares the valley > category > page list with the site (read it with useValleys())
scripts/make_terrain.py  Builds the mountain: static/terrain/ and src/components/Mountain/trails.json
scripts/make_cave.py    Builds the About page's cave in Blender; `room` makes the About Me picture; scripts/pack_cave.py turns the renders into static/cave/
scripts/make_icons.mjs   Picks the picture for each page and category tile (src/components/PageTiles/icons.json) and website button (src/components/SiteLinks/icons.json)
src/components/       Mountain/ (homepage map, one chapter per valley, then About; Sky.tsx is the GitHub flag, the About label and the theme dot; link.ts connects it to the search box), SiteTabs/ (the sliding tabs on the homepage, and the phone menu rows), SiteSearch/ (the search box), SiteTools/ (home link, theme button and search on every other page), AboutMe/ (the room picture, before-and-after bars, project drawings and certificates), Cave/ (the About page's cave, the band on top of each guide, and the guide buttons), ValleyList/ (the valleys as rows, on About and /resources), PageTiles/ (picture tiles on valley pages and category tiles on the homepage), MapCrop/ (map in page headers), TryIt/ (homepage demos), Diagrams/, Film/ (pictures that play by themselves; GitFilm/, ReactFilms/ and CodeFilms/ use it), StepPlayer/, SortPlayer/, AlgoPlayer/, Playground/, QuickCheck/ (visuals and interactive pieces for resource pages, see UI_RULES.md), Tag.js, Highlight.js, Counter.js
src/theme/            Replaced theme parts: Navbar (no bar: page tools and the phone Menu button), Navbar/MobileSidebar/Header (top of the phone menu), DocSidebar/Desktop/Content (tools above the sidebar), DocItem/Content (page header), DocCategoryGeneratedIndexPage (valley pages), ColorModeToggle (two states), NavbarItem/ComponentTypes (adds "custom-tabs")
src/css/custom.css    Infima theme variables and global overrides
src/prism.ts          Code block colours, day and night
static/img, static/assets   Logos, social card, favicons, GIFs
docusaurus.config.ts  Site metadata, phone menu items, footer, plugins, themes (mermaid, local search)
sidebars-resources.ts Sidebar for resources/ (every page must be listed here)
```

## Plugin setup

`resources/` is a second `@docusaurus/plugin-content-docs` instance (`id: "resources"`, `sidebarPath: ./sidebars-resources.ts`), separate from the default `docs/` instance. Search is `@easyops-cn/docusaurus-search-local`: our own box calls its worker for matches in the text, which only has an index after `yarn build` (with `yarn start` you get page names only); diagrams use `@docusaurus/theme-mermaid`.

## Where to make changes

| Goal | Edit |
| --- | --- |
| Add a resource link | The matching `resources/<category>/*.md`, under a `###` heading |
| Add a resource page | New file in `resources/<category>/` + entry in `sidebars-resources.ts` |
| Add a resource category | New folder in `resources/` + category block inside the right valley in `sidebars-resources.ts` |
| Add or rename a valley | Top-level block in `sidebars-resources.ts` (landing page at `/resources/valleys/<slug>`) + a bearing in `VALLEYS` in `scripts/make_terrain.py` (new valley only) |
| Site title, tagline, SEO metadata | `docusaurus.config.ts` |
| Homepage tabs | `src/components/SiteTabs/` (valleys come from `sidebars-resources.ts`) |
| Phone menu items / footer | `docusaurus.config.ts` → `themeConfig.navbar.items` / `themeConfig.footer` |
| GitHub flag, sun and moon button | `src/components/Mountain/Sky.tsx` |
| About tunnel (place, size, stone, light) | `src/components/Mountain/tunnel.ts` |
| Search and theme button on reading pages | `src/components/SiteTools/`, `src/theme/Navbar/` |
| Picture on a page tile, category tile or website button | `scripts/make_icons.mjs`, then run it with `node` |
| Homepage | `src/pages/index.tsx`, `src/components/Mountain/`, `src/components/TryIt/` |
| The cave on the About page | `src/components/Cave` (links, layout); `scripts/make_cave.py` then `scripts/pack_cave.py` (the pictures) |
| Mountain shape or trails | `scripts/make_terrain.py`, then run it with `uv run` (about a minute) |
| Theme colours and fonts | `src/css/custom.css` (tokens in `context/UI_TOKENS.md`) |
| About pages | `src/pages/about.tsx` (project) or `src/pages/about-me.tsx` (bio) |

## How the mountain works

- `Mountain/scene.ts` draws with plain WebGL2 (no 3D library), `stage.ts` moves the camera from the scroll position and handles dragging and hovering, `index.tsx` is the page itself. It only draws while something is moving.
- The height data (190 KB) loads after the page. Without WebGL2 a still picture (`static/terrain/still-*.webp`) shows instead, and every link still works.
- The About tunnel (`tunnel.ts`) is cut in the browser, not in `make_terrain.py`: it reshapes the height data round the mouth, the ground shader leaves a hole there, and a small 3D mesh is the portal and passage. If the terrain changes, check that `MOUTH` is still on a ridge clear of the trails.
- The still pictures, `static/img/social-card.png` and `.github/readme-header.webp` are screenshots of the homepage: retake them if the mountain or hero changes.
