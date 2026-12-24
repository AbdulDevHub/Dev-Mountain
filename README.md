# ⛰️ Dev Mountain: A Developer Handbook You Can Climb

[<img src=".github/readme-header.webp" alt="Dev Mountain home page: a 3D relief map of a mountain with five trails, a marker for every page, a search box and tabs for the five valleys" width="100%">](https://dev-mountain.vercel.app)

[<picture><source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/live-site.svg?variant=secondary&amp;split=true&amp;mode=dark&amp;logo=ri:LuGlobe"><img src="https://shieldcn.dev/badge/live-site.svg?variant=secondary&amp;split=true&amp;mode=light&amp;logo=ri:LuGlobe" alt="Live Site"></picture>](https://dev-mountain.vercel.app)
<picture><source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/built%20with-Docusaurus.svg?variant=secondary&amp;split=true&amp;mode=dark&amp;logo=docusaurus"><img src="https://shieldcn.dev/badge/built%20with-Docusaurus.svg?variant=secondary&amp;split=true&amp;mode=light&amp;logo=docusaurus" alt="Built With Docusaurus"></picture>

---

## 🧭 Project Overview

Dev Mountain is my personal developer handbook, published as a website. Instead of scattered bookmarks and notes, every cheatsheet, guide and useful link I collect lands here, sorted into five "valleys": Code, Computer Science, AI, Tools, and Life & Career. Each page is written to be skimmed: short sections, copy-paste commands, and links to the best outside resources. It also covers my university courses, rewritten as plain-word refreshers: algorithms, machine learning, theory, maths, and digital media. The AI, Computer Science and Life & Career pages also have diagrams and quick checks for testing your memory, and some have step-by-step players and small tools to try. The home page is a 3D mountain you can turn: each valley is a trail and each page is a marker on it, and every page header shows where you are on the map. Tabs at the top switch between the valleys, and each valley page shows its topics as picture tiles. It runs on Docusaurus, so pages are plain Markdown, search works offline, and the whole site builds to static files hosted on Vercel.

---

## 🗺️ Site Sections

| Tab | Folder | What lives here |
|---|---|---|
| **Code, Computer Science, AI, Tools, Life & Career** | `resources/` | The five valleys: cheatsheets, guides, links and snippets |
| **About** | `src/pages/about.tsx` | A cave inside the mountain, with doorways to About Me and the Docusaurus Guide |
| **Docusaurus Guide** | `docs/` | How to add pages, write them and publish the site |

---

## ➕ Adding Content

### Adding a Resource

1. Drop a `.md` file in the matching `resources/<category>/` folder:
   ```md
   ---
   title: My Topic
   description: Short description
   tags: [tools]
   ---

   ## My Topic

   - [Tool Name](https://example.com) — brief description
   ```
2. Add the page to the sidebar by editing `sidebars-resources.ts`:
   ```ts
   {
     type: "doc",
     id: "<category>/my-topic",
   },
   ```
   Place it in the desired position within the `resourcesSidebar` array.
3. Give it a picture: add a line to `scripts/make_icons.mjs`, then run `node scripts/make_icons.mjs`.

### Adding a Guide Page

1. Drop a `.md` file in `docs/`, then list it in `sidebars.ts`, link it from `docs/docusaurus-guide.mdx`, and give it an icon under `guides` in `scripts/make_icons.mjs`:
   ```md
   ---
   title: My Guide
   description: What it helps you do, in one line.
   tags: [docusaurus, guide]
   ---
   ```

### Editing the Tabs, Menu or Footer

The tabs come from `sidebars-resources.ts` (`src/components/SiteTabs`). For the footer and the other rows in the phone menu, edit `docusaurus.config.ts` and restart the dev server.

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the full content guide, and [AGENTS.md](./AGENTS.md) for the AI agent and automation reference.

---

## 🤖 Agent Skills

My AI coding agent skills live in a companion repo: **[Agent Skills Factory](https://github.com/AbdulDevHub/Agent-Skills-Factory)** (plus its [External Skills](https://github.com/AbdulDevHub/Agent-Skills-Factory/blob/main/External%20Skills.md) list). The site's [Agent Skills Library](https://dev-mountain.vercel.app/resources/ai-systems/agent-skills) page explains what skills are and where to find more.

---

## 🚀 Development

```bash
# Install dependencies
yarn

# Start dev server at http://localhost:3000
yarn start
```

Most changes hot-reload automatically. Config changes (`docusaurus.config.ts`, `sidebars.ts`) require a server restart.

### Build

```bash
yarn build
```

Generates static output in `build/`. Preview it with:

```bash
yarn serve
```

### Deploy

**GitHub Pages via SSH:**

```bash
USE_SSH=true yarn deploy
```

**GitHub Pages without SSH:**

```bash
GIT_USER=<Your GitHub username> yarn deploy
```

**Vercel / Netlify:** connect the repo, set build command to `yarn build`, output directory to `build`.

### Tech Stack

[Docusaurus](https://docusaurus.io/), React and TypeScript, hosted on Vercel. Built with Claude Code.

---

## 🤝 Contributing

Feel free to suggest new resources, UI experiments, or motion examples. See [CONTRIBUTING.md](./CONTRIBUTING.md) for the full guide.

Reach out via the [GitHub repository](https://github.com/AbdulDevHub/Dev-Mountain) or open an issue / PR.
