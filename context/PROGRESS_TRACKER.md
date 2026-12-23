# Progress Tracker

> Purpose: the running state of Dev Mountain for AI coding sessions: what works, what is in progress, what is next, and a dated log of decisions.
> Read it at the start of a session; update it at the end of any meaningful change.
> Prune old log entries into "Earlier history" once they stop helping a new session pick up the work.

## Current state

- Docusaurus 3.10 site deployed at https://dev-mountain.vercel.app; 95 resource pages in five valleys, all with `tags:` frontmatter.
- "Contour Map" branding live: forest-green theme, mountain logo (light/dark), SVG favicon, contour-line hero with real search form, auto-generated valley list, matching social card. See `context/UI_RULES.md`.
- React 19, TypeScript 5.9, `@docusaurus/faster` (Rspack/SWC), `future.v4` on; `yarn typecheck` and `yarn build` pass.

## Done in item 27 polish pass (2026-11-17)

- [x] **a. SEO**: homepage meta description, keywords, JSON-LD WebSite, font preconnect, sitemap lastmod + ignore patterns, robots.txt, social card, site name unified to "Dev Mountain", repo topics added.
- [x] **b. Homepage and branding**: direction A "Contour Map" chosen from 3 previews.
- [x] **e. Agent skill directory links**: README "Agent Skills" section; `resources/ai-systems/agent-skills.md` rewritten.
- [x] **i. Upkeep**: deps updated, edit links fixed (pointed at an old Docusaurus repo), Docusaurus community footer links replaced, Babel config removed (SWC), loose root pages moved into category folders.

## In progress

- **2026-11-21 polish day (resume here).** Committed, built (`yarn build` passes) and pushed on 2026-12-22. Abdul audits the pages next.
  - To finish: audit the pages with Abdul, one at a time.
  - Live 404s on direct links (since the 2026-11-17 rebrand) fixed 2026-12-22: `vercel.json` sets `cleanUrls: true`, which `trailingSlash: false` needs on Vercel. Do not remove it. All 364 sitemap URLs return 200.
  - Not re-checked: salaries on SWE Roles, and ad network minimums on Web Monetization (from blogs, Dec 2026).
  - Unverified items worth a look: Halal Investing fund fees and Manzil's current offering; AI Factory page figures (as stated in the video); the Blind 75 link on the Big-O page.
  - Issue #20 is closed. Issue #33 ("Extract Data From Youtube Vids") is open and not planned yet.

## Next steps (need Abdul first)

- [x] **j. Personal info**: pages cleaned 2026-12-22 with placeholders; About Me left as is. Abdul decided not to rewrite git history (no password or key was found in it).
- [ ] **c. Readability review**: one valley at a time, following the writing style rule in `AGENTS.md` (plain words, visuals first, fold-outs for details). **AI and Computer Science valleys done 2026-12-22**, committed locally, waiting for Abdul's read-through. **Interactive pieces added to both valleys** (2026-12-22): a quick check on every page, step players (sorting, binary search, two pointers, sliding window, call stack), and a regex tester, Big-O slider and model-fit checker. **Life & Career done 2026-12-22** (no quick check on the two look-up pages: Dev Resources & Tools, Asset Filenames). **Code valley started 2026-12-22:** Programming Languages done (6 pages, pointer player, join picker; Java and Swift examples were read but never compiled). Web Fundamentals done (6 pages, flexbox playground, array method picker, nested-box drawing; examples checked on Sass 2.3, TypeScript 7.1 and Tailwind 4.3). Frameworks & Libraries done (React, Next.js 16, Redux Toolkit, React Native, frontend comparison; state, keys and store demos; samples compiled, Next.js ones built on 16.5, Expo ones never run on a phone). Second half: Firebase, NestJS 12, Electron, Three.js, GSAP, backend comparison (3D scene, ease, timeline and request demos; the NestJS app was run, the Electron app and Firebase rules never were). Design & UI and Quality & Testing done (`BugHunt`, `ContrastChecker`, `SharePreview` demos; the Playwright, Vitest, Vite and Next.js samples were run). The Code valley is complete. Tools started: Getting Started (3 pages), Linux, PowerShell, Terminal Commands and CMD done (`PipeDemo`, `ChmodBuilder`, `PowerCommand` demos; the power commands were never run). Then the rest of Terminal & Shell (Linux CLI tools, macOS, themes, Vim, Git), Git & GitHub and Chmod (`GitTrip`, `UndoPicker`, `VimPicker` demos; macOS commands not run). Tools & Workflow batch 1 done 2026-12-22 (VS Code, pnpm, commit guide with `CommitBuilder`, labels with `Swatches`, WSL, GitHub Agents). Tools & Workflow batch 2 done 2026-12-22 (tooling config, home directory map, file attributes with `FileModeDemo`, chaiNNer, npm publishing), so that category is finished. Scripting (4) and DevOps (3) done 2026-12-22, with NGINX rule, Jenkins pipeline, frosted glass and snap scrolling demos. Jenkins examples not run. Security & Privacy (3 of 4) done 2026-12-22, with an SQL injection demo. Abdul chose to skip the NetworkChuck hacking guide, so it stays as it was. **All valleys are now rewritten**, waiting for a full build, a push and Abdul's read-through. RAG & MCP is now two pages (old URL redirects through `vercel.json`; test it after the push). Database scaling and indexing moved from System Design Fundamentals to the new `system-design/scaling-databases`. Adding pages or reordering `sidebars-resources.ts` needs a dev server restart to show.
- [x] **d. Valleys**: done locally 2026-12-22 (not built or pushed yet). Five valleys in the sidebar, navbar menu, homepage and `resources/index.md`; no folders or URLs moved. Next: review pages one valley at a time (item c).
- [ ] **f. About Me**: keep `src/pages/about-me.md` current (needs new info from Abdul).
- [x] **g. Learn Vim page**: [issue #14](https://github.com/AbdulDevHub/Dev-Mountain/issues/14). Done 2026-11-21: `resources/terminal-shell/vim.md` (5 videos in watch order + cheatsheet).
- [x] **h. New pages**: [issue #20](https://github.com/AbdulDevHub/Dev-Mountain/issues/20). Done 2026-11-21: all 22 comments plus the body list (Next.js, Redux, React Native, Firebase, Jenkins, Big-O / coding interviews, sorting algorithms, data structures). Swift cheatsheet added too.

## Reminders

- **Google Search Console**: verification tag added to `headTags` in `docusaurus.config.ts` (2026-12-22). Abdul still needs to click Verify and submit `sitemap.xml` under Sitemaps.

## Session log

- **2026-11-17**: Planned item 27 with idea-quasar. Scope this session: a, b, e, i + agent context. c, d, f, g, h parked above. Pinned Yarn Classic (`packageManager: yarn@1.22.22`) because global Corepack Yarn 4 rejected the v1 lockfile. Added `context/` (this file, ARCHITECTURE.md, UI_TOKENS.md, UI_RULES.md). `future.v4` needed `markdown.mdx1Compat.comments: true` so `<!-- truncate -->` HTML comments keep compiling. Shipped a, b, e, i (see above).
- **2026-11-21**: Added Learn Vim page (item g, issue #14) under Terminal & Shell; `yarn build` passes.
- **2026-11-21**: Issue #20 comments 2–22 (Abdul chose: save the FPS prompt as an example, "Agents tab" = GitHub repo Agents tab, Halal investing goes on the site, post a summary comment on the issue). New pages: `cs-concepts/two-pointers-sliding-window`, `security-privacy/android-private-dns`, `tools-workflow/github-agents-tab`, `references-knowledge/halal-investing`, `ai-systems/ai-factory-infrastructure` (from the video transcript). Added to existing pages: browser-console-scripts (localStorage move), macos-terminal (Claude then sleep), terminal-commands (recursive rename, zip project for AI), computer-and-network-fundamentals (12-hour course syllabus + ports), git-cheatsheet (GitHub tips), vscode-setup (everyday tips), javascript-quick-reference (`concat`), learning-platforms (8 links), agent-skills (security + Blender skills), prompt-engineering-fundamentals (max-effort prompt example), ai-agents-course-notes (video link). The "agent skills page links to repo" comment was already done in item e. `yarn typecheck` and `yarn build` pass.
- **2026-11-21**: Issue #20 comment 1 ("WSL 2 GUI", a note-to-self that WSLg exists) added as section 7 of `tools-workflow/wsl-dev-setup.md`.
- **2026-11-21**: Issue #20 body list: new pages `frameworks-libraries/{nextjs,redux,react-native,firebase}`, `cs-concepts/{big-o-coding-interviews,data-structures,sorting-algorithms}`, `infrastructure-devops/jenkins`, all in `sidebars-resources.ts`. Swift added afterwards (see next entry). Abdul asked for **no builds until the end of the day**: run `yarn build` once before committing.
- **2026-11-21**: Added `programming-languages/swift` (language cheatsheet + SwiftUI basics; notes that Swift runs on Windows, apps need Xcode). Issue #20 fully covered.
