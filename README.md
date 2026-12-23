# ⛰️ Dev Mountain: A Developer Handbook You Can Climb

[<img src=".github/readme-header.webp" alt="Dev Mountain home page: a 3D relief map of a mountain with five trails, a marker for every page, and a search box" width="100%">](https://dev-mountain.vercel.app)

[<picture><source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/live-site.svg?variant=secondary&amp;split=true&amp;mode=dark&amp;logo=ri:LuGlobe"><img src="https://shieldcn.dev/badge/live-site.svg?variant=secondary&amp;split=true&amp;mode=light&amp;logo=ri:LuGlobe" alt="Live Site"></picture>](https://dev-mountain.vercel.app)
<picture><source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/built%20with-Docusaurus.svg?variant=secondary&amp;split=true&amp;mode=dark&amp;logo=docusaurus"><img src="https://shieldcn.dev/badge/built%20with-Docusaurus.svg?variant=secondary&amp;split=true&amp;mode=light&amp;logo=docusaurus" alt="Built With Docusaurus"></picture>

---

## 🧭 Project Overview

Dev Mountain is my personal developer handbook, published as a website. Instead of scattered bookmarks and notes, every cheatsheet, guide and useful link I collect lands here, sorted into five "valleys": Code, Computer Science, AI, Tools, and Life & Career. Each page is written to be skimmed: short sections, copy-paste commands, and links to the best outside resources. The AI, Computer Science and Life & Career pages also have diagrams and quick checks for testing your memory, and some have step-by-step players and small tools to try. The home page is a 3D mountain you can turn: each valley is a trail and each page is a marker on it, and every page header shows where you are on the map. It runs on Docusaurus, so pages are plain Markdown, search works offline, and the whole site builds to static files hosted on Vercel.

---

## 🗺️ Site Sections

| Tab | Folder | What lives here |
|---|---|---|
| **Resources** | `resources/` | The main content hub — links, guides, snippets |
| **Docusaurus Guide** | `docs/` | How this site is built and maintained |
| **Blog** | `blog/` | Dev notes, discoveries, updates |
| **About** | `src/pages/about.tsx` | Project info |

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

### Adding a Blog Post

1. Create `blog/YYYY-MM-DD-my-post.md`:
   ```md
   ---
   slug: my-post
   title: My Post Title
   authors: [abdul]
   tags: [frontend, tools]
   ---

   Intro shown in the list view.

   <!-- truncate -->

   Full content here...
   ```

### Adding a Guide Page

1. Drop a `.md` file in `docs/`:
   ```md
   ---
   sidebar_position: 7
   ---

   # My Guide
   ```

### Editing the Navbar or Footer

Edit `docusaurus.config.ts` → `themeConfig.navbar.items` or `themeConfig.footer.links`, then restart the dev server.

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
