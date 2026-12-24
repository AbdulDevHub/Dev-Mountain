# Progress Tracker

> Purpose: the running state of Dev Mountain for AI coding sessions: what works, what is in progress, what is next, and a dated log of decisions.
> Read it at the start of a session; update it at the end of any meaningful change.
> Prune old log entries into "Earlier history" once they stop helping a new session pick up the work.

## Current state

- Docusaurus 3.10 site deployed at https://dev-mountain.vercel.app; 147 resource pages in five valleys, all with `tags:` frontmatter.
- "Relief Map" look (2026-12-22, second round and push 2026-12-23): 3D mountain homepage, "you are here" page headers, new fonts and colours. See `context/UI_RULES.md`.
- React 19, TypeScript 5.9, `@docusaurus/faster` (Rspack/SWC), `future.v4` on; `yarn typecheck` and `yarn build` pass.

## Done in item 27 polish pass (2026-11-17)

- [x] **a. SEO**: homepage meta description, keywords, JSON-LD WebSite, font preconnect, sitemap lastmod + ignore patterns, robots.txt, social card, site name unified to "Dev Mountain", repo topics added.
- [x] **b. Homepage and branding**: direction A "Contour Map" chosen from 3 previews.
- [x] **e. Agent skill directory links**: README "Agent Skills" section; `resources/ai-systems/agent-skills.md` rewritten.
- [x] **i. Upkeep**: deps updated, edit links fixed (pointed at an old Docusaurus repo), Docusaurus community footer links replaced, Babel config removed (SWC), loose root pages moved into category folders.

## Start here (2026-12-24)

- [ ] **Issue #33, "Extract Data From Youtube Vids"** (in progress, first batch 2026-12-24). All 39 videos are full freeCodeCamp courses, up to 27 hours long. Abdul chose: **fill the gaps** (new pages only for topics without one, small additions to existing pages, each video linked on the page it belongs to) and **wait, then go slowly** when YouTube blocks (never use his YouTube login).
  - The Gemini question: long videos don't need downloading or transcribing, because the captions alone are enough. The limit is YouTube, which answers "confirm you're not a bot" after about 8 quick requests. Fetch captions one at a time with minutes between them.
  - Abdul approved the first batch (2026-12-24): write the next pages in the same style.
  - Done, from 7 videos: `uHNOqKdqQas` (Jenkins), `qiQR5rTSshw` (networking; its captions stop at 3 h 54 min of 9 h 24 min), `soTfFFIQQ8U` (system design), `tPYj3fFJGjk` (TensorFlow; only its reinforcement learning part is used so far), `Peq4GCPNC5c` and `Z_c4byLrNBU` (interviews), `oBt53YbR9Kk` (dynamic programming).
  - Working way in (2026-12-24, Abdul agreed): the Chrome extension in his own Chrome, one video at a time, slowly. Steps and script: `context/YOUTUBE_TRANSCRIPTS.md`.
  - **Second batch written, NOT reviewed yet** (2026-12-24, stopped for the night): `programming-languages/{go,pandas}`, `frameworks-libraries/django`, `infrastructure-devops/data-engineering`, `machine-learning/pytorch`, `ai-systems/{mcp-security,fast-llm-decisions}`, `security-privacy/check-your-own-network`. Types pass and every page loads. **First job next time:** run `reviewer-agent` (facts) and `ui-checker-agent` (390 and 1280 px) on these eight; both were started and stopped before they reported. Then show them to Abdul.
  - Run for real: the Pandas, dbt and PyTorch examples, a Django sample app, the Go examples; the Airflow file was only loaded. Not run: the Go web server, the ResNet example, the Nmap, Wireshark and MCP security snippets, and `fast-llm-decisions` with a real model (only a tiny stand-in).
  - Read so far in this batch: `YS4e4q9oBaU` and `un6ZyFkqFKo` (Go), `jBzwzrDvZ18`, `r-uOLxNrNk8`, `PHsC_t0j1dU`, `V_xro1bcAuA`, `gYXLRMycVMk`, `aZglGvBPQGs`, `ug8W0sFiVJo`. `GPVsHOlRBBI` has captions for its first minute only, so it is just linked on the Pandas page.
  - Next video: `cqfl38Ip1ho` (how ethical hackers break in; transcript works, file not saved yet). No transcript shown for `ed8SzALpx1Q` (GraphQL) and `3Kq1MIfTWCE` (hacking, 2019): try each once more, otherwise use the official docs for GraphQL and only link the hacking one.
  - Then the 19 for topics that already have pages (add what is missing, link the video): `wY5pQOTsGaA`, `Zy7EXDONlTY`, `C842vFY5kRo`, `2JYT5f2isg4`, `sFnAHC9lLaw`, `BMYvfVk8Ar0` (no captions when tried), `NWONeJKn6kc`, `i_LwzRVP7bg`, `Ia-UEYYR44s`, `hyEw7dQ9-JE`, `fAAZixBzIAI`, `tWVWeAqZ0WU`, `bC7o8P_Ste4`, `8hly31xKli0`, `pkYVOmU3MgA`, `RBSGKlAvoiM`, `ybe6EGe_wjo`, `-LVmKNvflnY`, `gmuTjeQUbTM`. TensorFlow (`tPYj3fFJGjk`) has no page of its own yet.
- [ ] **About Me, more changes**: Abdul has seen the new page (doorway, before-and-after bars, project buttons, certificates) and still wants changes. He has not said which: ask him.
  - Optional details to ask for: roughly how many seconds a claim took at InsideDesk (that bar is only a sliver now) and the dates of the two Scrimba certificates.
- [ ] **Push**: the animation change, the new About Me and these notes are saved locally only. Abdul said "Not yet" to pushing on 2026-12-24; push when he asks.

## In progress

- **Course pages (live since 2026-12-23).** 37 new pages: Angular, Algorithms (8), Machine Learning (5), Classic AI (5), Theory (3), Maths (3), Systems Programming (3), two database pages, software design, UX research, Digital Media (4), research and essays. Written from Abdul's local course files in our own words; parallel programming from scratch. Abdul said surface-level coverage is enough and the original course files are now handled in the Archive Mountain project, not here. About 130 handwritten or scanned PDFs (many duplicates) have no readable text; only the CSC258 notes were looked at as pictures (RISC-V, pipelines, caches).
- **Resource pages (2026-12-23).** The resource pages are finished and pushed: all of them are in the "Reading first" style except the hacking guide, and Abdul looked at them and said they look good. The mountain homepage without the navbar went out in the same push. State of the other pages, and notes:
  - **About page**: redone as a cave on 2026-12-23 (see the log). Abdul likes it; pushed 2026-12-24.
  - **Docusaurus Guide** (`docs/`): rewritten on 2026-12-24 with its own front page. Abdul likes it; pushed 2026-12-24.
  - **About Me** (`src/pages/about-me.tsx`, issue #26): a short public page in the cave look since 2026-12-24. The full version moved out of the repo to `~/.claude/reference/about-me.md`. More changes wanted, see "Start here". Update the facts when CSC309 is done, or a job, certification or main project changes.
  - **Not tested:** homepage smoothness on a real phone, and Safari.
  - **Known limit:** longer code blocks scroll sideways, mostly on phones.
  - The approved samples to copy for a new page: React, Python, Dynamic Programming, Parallel Programming, Git & GitHub, Game Design, Dev Resources & Tools.
  - Decided: the NetworkChuck hacking guide is skipped and stays in its old style. Unused course screenshots and `Snap Scrolling.png` were deleted.
  - `vercel.json` sets `cleanUrls: true`, which `trailingSlash: false` needs on Vercel. Do not remove it. It also redirects the old RAG & MCP, blog and guide URLs.
  - Dev server: `yarn start`. Restart it after adding pages, reordering `sidebars-resources.ts` or changing `docusaurus.config.ts`. Stop it before `yarn build`.
  - Never name two files so they differ only by capital letters (it crashed a page).
  - Facts checked 2026-12-23 and updated with sources: Halal Investing, AI Factory, Big-O, SWE Roles (pay chart now uses only official US medians, Abdul's choice), Web Monetization. Not confirmed: Manzil's investing fee (none published), the Blind 75 link by script (LeetCode blocks it).
  - Examples read but never run: Java, Swift, React Native on a phone, Electron, Firebase code and rules, Jenkins, chaiNNer, a real npm publish, WSL steps, macOS and Windows power commands, the uBOL and private DNS steps.

## Next steps (need Abdul first)

- [x] **j. Personal info**: pages cleaned 2026-12-22 with placeholders; About Me left as is. Abdul decided not to rewrite git history (no password or key was found in it).
- [x] **c. Readability review**: done 2026-12-22 for all five valleys, following the writing style rule in `AGENTS.md`, with diagrams, quick checks, step players and small demos (listed in `context/UI_RULES.md`). Look-up and setup pages have no quick check on purpose. New pages: `ai-systems/rag-fundamentals` split from MCP, and `system-design/scaling-databases`. Abdul approved the pages on 2026-12-23.
- [x] **d. Valleys**: done 2026-12-22. Five valleys in the sidebar, navbar tabs, homepage and `resources/index.md`; no folders or URLs moved.
- [ ] **f. About Me**: keep `src/pages/about-me.tsx` and the private full version current.
- [x] **g. Learn Vim page**: [issue #14](https://github.com/AbdulDevHub/Dev-Mountain/issues/14). Done 2026-11-21: `resources/terminal-shell/vim.md` (5 videos in watch order + cheatsheet).
- [x] **h. New pages**: [issue #20](https://github.com/AbdulDevHub/Dev-Mountain/issues/20). Done 2026-11-21: all 22 comments plus the body list (Next.js, Redux, React Native, Firebase, Jenkins, Big-O / coding interviews, sorting algorithms, data structures). Swift cheatsheet added too.

## Reminders

- **Google Search Console**: verified and `sitemap.xml` submitted by Abdul (2026-12-22).

## Session log

- **2026-11-17**: Planned item 27 with idea-quasar. Scope this session: a, b, e, i + agent context. c, d, f, g, h parked above. Pinned Yarn Classic (`packageManager: yarn@1.22.22`) because global Corepack Yarn 4 rejected the v1 lockfile. Added `context/` (this file, ARCHITECTURE.md, UI_TOKENS.md, UI_RULES.md). `future.v4` needed `markdown.mdx1Compat.comments: true` so `<!-- truncate -->` HTML comments keep compiling. Shipped a, b, e, i (see above).
- **2026-11-21**: Added Learn Vim page (item g, issue #14) under Terminal & Shell; `yarn build` passes.
- **2026-11-21**: Issue #20 comments 2–22 (Abdul chose: save the FPS prompt as an example, "Agents tab" = GitHub repo Agents tab, Halal investing goes on the site, post a summary comment on the issue). New pages: `cs-concepts/two-pointers-sliding-window`, `security-privacy/android-private-dns`, `tools-workflow/github-agents-tab`, `references-knowledge/halal-investing`, `ai-systems/ai-factory-infrastructure` (from the video transcript). Added to existing pages: browser-console-scripts (localStorage move), macos-terminal (Claude then sleep), terminal-commands (recursive rename, zip project for AI), computer-and-network-fundamentals (12-hour course syllabus + ports), git-cheatsheet (GitHub tips), vscode-setup (everyday tips), javascript-quick-reference (`concat`), learning-platforms (8 links), agent-skills (security + Blender skills), prompt-engineering-fundamentals (max-effort prompt example), ai-agents-course-notes (video link). The "agent skills page links to repo" comment was already done in item e. `yarn typecheck` and `yarn build` pass.
- **2026-11-21**: Issue #20 comment 1 ("WSL 2 GUI", a note-to-self that WSLg exists) added as section 7 of `tools-workflow/wsl-dev-setup.md`.
- **2026-11-21**: Issue #20 body list: new pages `frameworks-libraries/{nextjs,redux,react-native,firebase}`, `cs-concepts/{big-o-coding-interviews,data-structures,sorting-algorithms}`, `infrastructure-devops/jenkins`, all in `sidebars-resources.ts`. Swift added afterwards (see next entry). Abdul asked for **no builds until the end of the day**: run `yarn build` once before committing.
- **2026-11-21**: Added `programming-languages/swift` (language cheatsheet + SwiftUI basics; notes that Swift runs on Windows, apps need Xcode). Issue #20 fully covered.
- **2026-12-22**: Cleaned personal info, fixed live 404s, added the Google tag, valleys, and rewrote every resource page except the hacking guide. Each batch was tested where possible and checked by `reviewer-agent`.
- **2026-12-22**: Redesigned the site as "Relief Map": generated 3D mountain, five trails, one marker per page, scroll-driven walk, search that points to pages, new page headers, valley pages, About page, footer, code colours, social card and README header. `TrailIndex` replaced by `Mountain` + the `page-index` plugin.
- **2026-12-23**: Second design round from Abdul's notes: sliding tabs that open their pages (they do not scroll the mountain), one smaller navbar search, picture tiles on valley pages, GitHub logo, guide merged into About, blog removed (Zsh tips moved to `terminal-shell/linux-terminal-tools`), two-state theme button. Reviewed by `reviewer-agent` and `ui-checker-agent`. Not tested: frame rate on a real phone, Safari.
- **2026-12-23**: Navbar removed at Abdul's request. GitHub is a flag on the summit, About also has a real 3D tunnel in the front ridge and is the sixth and last stop of the scroll walk (`ABOUT` in `stage.ts`), the dot of the "i" is the theme button (sun and moon), tabs and search live on the homepage, the logo is gone. Valley panels show icon tiles per category that link to `/resources/valleys/<valley>#<category>`. Our choice, not his: reading pages keep search, theme and a home link on top of the sidebar, and phones get a Menu button.
- **2026-12-23**: First round on the seven sample pages (listed under "In progress"). New: `SiteLinks`, `MergeOrRebase`, linked picks in `Choose`, `sites` in `scripts/make_icons.mjs`. start.dev moved from Diagrams to General Programming, because it is a place to learn coding.
- **2026-12-23**: Git & GitHub page rebuilt for easy reading: `.lead` openings, `.stack` tables, `GitFilm` and `Flow play`. An earlier version with a playground is in commit 4c0a0e0; it was removed.
- **2026-12-23**: React page rewritten in the Git page's style. `StateDemo` and `KeysDemo` became `StateFilm` and `KeysFilm`; the shared frame is `src/components/Film`.
- **2026-12-23**: Python, Dynamic Programming, Parallel Programming, Game Design and Dev Resources & Tools redone in the Git page's style. New `src/components/CodeFilms` (`CoinsFilm`, `RaceFilm`). Dynamic Programming uses one example, the coins, instead of the staircase.
- **2026-12-23**: "Reading first" style finished on the Code, Computer Science, AI, Tools and Life & Career pages. New self-playing pictures live in `src/components/CodeFilms`; 13 unused hands-on demos were removed from `src/components/Playground` (they are in the git history). Two independent reviews of the last four valleys found 48 things, all fixed. Full build passed, pages checked at 390 and 1280 px, personal info scan clean, then pushed.
- **2026-12-23**: About page rebuilt as a cave at Abdul's request: two lit doorways (About Me, Docusaurus Guide), guide buttons with icons and notes, "Reading first" text. New: `src/components/Cave`, `scripts/make_cave.py`, `scripts/pack_cave.py`, `static/cave/`. The homepage's About stop also links to the Docusaurus Guide.
- **2026-12-24**: Docusaurus Guide rewritten at Abdul's request: front page `docs/docusaurus-guide.mdx`, 12 guides in the "Reading first" style and the cave look, menu written by hand in `sidebars.ts`. The recap page became `what-is-where`; old addresses redirect in `vercel.json`. About got shorter (the guide list moved to the guide). Also redone: `resources/index.md` (new `ValleyList`), the example page, `CONTRIBUTING.md`; fixed the double header on `/resources`. Only the hacking guide is still in the old style, as decided.
- **2026-12-24**: animations no longer make the reader wait: pointing at a step in a `Film` or a playing `Flow` jumps to it, a tap or click stays there, and the arrow keys work on the Pause button (`Diagrams/useFilm.tsx`).
- **2026-12-24**: About Me split in two at Abdul's request: a short public page here, the full version private. Then redesigned after his notes: `src/components/AboutMe` (doorway, before-and-after bars, project buttons with drawings, certificates). Reviewed, build passes, not pushed.
- **2026-12-24**: Issue #33, first batch: new pages `algorithms/backtracking`, `machine-learning/reinforcement-learning`, `system-design/{how-networks-work,booking-system-case-study,chat-app-case-study}`; Jenkins got shared libraries and security stages, Dynamic Programming got "The Same Problem, Four Questions". The Python and SQL on the new pages were run (one connection only, so the waiting itself was not tested); the Jenkins shared library was not. `reviewer-agent` found 11 things, all fixed.
- **2026-12-24**: Issue #33, second batch: eight new pages (list under "Start here"), written from nine videos and checked against current docs. Review still to do.
