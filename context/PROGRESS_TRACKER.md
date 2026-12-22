# Progress Tracker

> Purpose: the running state of Dev Mountain for AI coding sessions: what works, what is in progress, what is next, and a dated log of decisions.
> Read it at the start of a session; update it at the end of any meaningful change.
> Prune old log entries into "Earlier history" once they stop helping a new session pick up the work.

## Current state

- Docusaurus 3.10 site deployed at https://dev-mountain.vercel.app; 93 resource pages in 16 categories, all with `tags:` frontmatter.
- "Contour Map" branding live: forest-green theme, mountain logo (light/dark), SVG favicon, contour-line hero with real search form, auto-generated trail index, matching social card. See `context/UI_RULES.md`.
- React 19, TypeScript 5.9, `@docusaurus/faster` (Rspack/SWC), `future.v4` on; `yarn typecheck` and `yarn build` pass.

## Done in item 27 polish pass (2026-11-17)

- [x] **a. SEO**: homepage meta description, keywords, JSON-LD WebSite, font preconnect, sitemap lastmod + ignore patterns, robots.txt, social card, site name unified to "Dev Mountain", repo topics added.
- [x] **b. Homepage and branding**: direction A "Contour Map" chosen from 3 previews.
- [x] **e. Agent skill directory links**: README "Agent Skills" section; `resources/ai-systems/agent-skills.md` rewritten.
- [x] **i. Upkeep**: deps updated, edit links fixed (pointed at an old Docusaurus repo), Docusaurus community footer links replaced, Babel config removed (SWC), loose root pages moved into category folders.

## In progress

- **2026-11-21 polish day (resume here).** All of it was committed locally on 2026-12-22, **not yet pushed and not yet built**; Abdul audits the pages next. Last `yarn build` passed after the Issue #20 comment pages; untested since: the WSLg section, the 9 body-list pages (`nextjs`, `redux`, `react-native`, `firebase`, `big-o-coding-interviews`, `data-structures`, `sorting-algorithms`, `jenkins`, `swift`), their sidebar entries and the review fixes.
  - To finish: audit the pages with Abdul, stop the dev server, run `yarn build` once (fix any broken links it throws), then push after his OK.
  - Unverified items worth a look: Halal Investing fund fees and Manzil's current offering; AI Factory page figures (as stated in the video); the Blind 75 link on the Big-O page.
  - Issue #20 is closed. Issue #33 ("Extract Data From Youtube Vids") is open and not planned yet.

## Next steps (need Abdul first)

- [ ] **j. Personal info (do first, added 2026-12-21)**: replace the `User` value in the SSH Config section of `resources/tools-workflow/vscode-setup.md` with a placeholder such as `your-username`, and check the other pages for personal IDs. It is already in pushed commits, so ask Abdul whether to rewrite this repo's history too (Archive Mountain was cleaned this way on 2026-12-21).
- [ ] **c. Readability review**: go through each page and flag ones that are hard to follow; agent fixes the flagged ones.
- [ ] **d. Valleys**: decide what a "Valley" is (likely navbar groups of categories) before restructuring folders/navbar. Abdul wants valleys to separate non-dev topics (e.g. the new Halal Investing page, which has `slug: /halal-investing` so its URL survives a move).
- [ ] **f. About Me**: keep `src/pages/about-me.md` current (needs new info from Abdul).
- [x] **g. Learn Vim page**: [issue #14](https://github.com/AbdulDevHub/Dev-Mountain/issues/14). Done 2026-11-21: `resources/terminal-shell/vim.md` (5 videos in watch order + cheatsheet).
- [x] **h. New pages**: [issue #20](https://github.com/AbdulDevHub/Dev-Mountain/issues/20). Done 2026-11-21: all 22 comments plus the body list (Next.js, Redux, React Native, Firebase, Jenkins, Big-O / coding interviews, sorting algorithms, data structures). Swift cheatsheet added too.

## Reminders

- `static/assets/loading-player.gif` is not used by any page yet.
- **Submit to Google Search Console**: add the property for https://dev-mountain.vercel.app (DNS or HTML-tag verification), then submit https://dev-mountain.vercel.app/sitemap.xml once the rebrand deploy is live. Needs Abdul's Google login.

## Session log

- **2026-11-17**: Planned item 27 with idea-quasar. Scope this session: a, b, e, i + agent context. c, d, f, g, h parked above. Pinned Yarn Classic (`packageManager: yarn@1.22.22`) because global Corepack Yarn 4 rejected the v1 lockfile. Added `context/` (this file, ARCHITECTURE.md, UI_TOKENS.md, UI_RULES.md). `future.v4` needed `markdown.mdx1Compat.comments: true` so `<!-- truncate -->` HTML comments keep compiling. Shipped a, b, e, i (see above).
- **2026-11-21**: Added Learn Vim page (item g, issue #14) under Terminal & Shell; `yarn build` passes.
- **2026-11-21**: Issue #20 comments 2–22 (Abdul chose: save the FPS prompt as an example, "Agents tab" = GitHub repo Agents tab, Halal investing goes on the site, post a summary comment on the issue). New pages: `cs-concepts/two-pointers-sliding-window`, `security-privacy/android-private-dns`, `tools-workflow/github-agents-tab`, `references-knowledge/halal-investing`, `ai-systems/ai-factory-infrastructure` (from the video transcript). Added to existing pages: browser-console-scripts (localStorage move), macos-terminal (Claude then sleep), terminal-commands (recursive rename, zip project for AI), computer-and-network-fundamentals (12-hour course syllabus + ports), git-cheatsheet (GitHub tips), vscode-setup (everyday tips), javascript-quick-reference (`concat`), learning-platforms (8 links), agent-skills (security + Blender skills), prompt-engineering-fundamentals (max-effort prompt example), ai-agents-course-notes (video link). The "agent skills page links to repo" comment was already done in item e. `yarn typecheck` and `yarn build` pass.
- **2026-11-21**: Issue #20 comment 1 ("WSL 2 GUI", a note-to-self that WSLg exists) added as section 7 of `tools-workflow/wsl-dev-setup.md`.
- **2026-11-21**: Issue #20 body list: new pages `frameworks-libraries/{nextjs,redux,react-native,firebase}`, `cs-concepts/{big-o-coding-interviews,data-structures,sorting-algorithms}`, `infrastructure-devops/jenkins`, all in `sidebars-resources.ts`. Swift added afterwards (see next entry). Abdul asked for **no builds until the end of the day**: run `yarn build` once before committing.
- **2026-11-21**: Added `programming-languages/swift` (language cheatsheet + SwiftUI basics; notes that Swift runs on Windows, apps need Xcode). Issue #20 fully covered.
