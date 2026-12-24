# Contributing to Dev-Mountain

This guide explains how to add, edit, and organise content across the two main parts of the site: the **resource pages** in the five valleys, and the **how-to guides** linked from the About page.

---

## 🗂️ Site Structure at a Glance

```
Dev-Mountain/
├── resources/          ← Main content hub (curated links & guides)
├── docs/               ← How-to guides, linked from the About page
├── src/
│   ├── pages/          ← Custom React pages (Home, About)
│   └── components/     ← Shared React components
├── static/             ← Static assets (images, icons)
├── docusaurus.config.ts  ← Site title, phone menu, footer, plugins
├── sidebars.ts         ← Sidebar config for docs/
└── sidebars-resources.ts ← Sidebar config for resources/
```

---

## 📚 Adding a Resource

Resources are the core of this site. Each `.md` file in `resources/` becomes a page in the **Resources** tab.

### Steps

1. Create a new `.md` file in `resources/`:

   ```
   resources/my-new-topic.md
   ```

2. Add frontmatter at the top:

   ```md
   ---
   title: My New Topic
   description: A short description for search results and meta tags
   ---
   ```

3. Write your content. Organise links by category using `###` headings.

4. Add the page to the Resources sidebar by editing `sidebars-resources.ts`:

   ```ts
   {
     type: "doc",
     id: "my-new-topic",
   },
   ```

   Add it in the desired position within the `resourcesSidebar` array.

### Existing Resource Files

| File                            | Content                                         |
| ------------------------------- | ----------------------------------------------- |
| `learning-platforms.md`         | Coding tutorials, AI/ML courses, practice sites |
| `ui-libraries-and-animation.md` | Component libraries, icons and how to pick one  |
| `ui-motion-and-inspiration.md`  | Animation libraries, CodePen demos, inspiration |
| `frontend-snippets.md`          | Copy-paste frontend code snippets               |
| `terminal-commands.md`          | CLI reference — git, file navigation, etc.      |
| `terminal-themes.md`            | Shell themes, prompts, fonts                    |
| `vscode-setup.md`               | VS Code extensions, settings, shortcuts         |
| `pnpm-guide.md`                 | pnpm commands and workspace patterns            |
| `commit-lint-guide.md`          | Conventional commits reference                  |
| `python-scripts.md`             | Useful Python scripts and snippets              |
| `agent-skills.md`               | AI agent prompts and skill patterns             |
| `asset-filenames.mdx`           | Naming conventions for assets                   |
| `docusaurus-syntax-reference.md`     | Docusaurus Markdown/MDX syntax reference (admonitions, tabs, code blocks) |
| `docusaurus-react-mdx-reference.mdx` | React/MDX capabilities reference (custom components, JS expressions)     |

---

## 📖 Adding a How-To Guide

The `docs/` folder holds short guides on how the site itself works. They are listed under How-To Guides on the About page.

### Steps

1. Add a `.md` file to `docs/` or a subfolder:

   ```
   docs/my-guide.md
   docs/tutorial-basics/my-guide.md
   ```

2. Add frontmatter:

   ```md
   ---
   sidebar_position: 7
   ---

   # My Guide
   ```

3. It appears in the guides' sidebar by itself. Add it to `GUIDES` in `src/pages/about.tsx` so people can find it, and give it an icon under `guides` in `scripts/make_icons.mjs`.

### Adding a Category (Folder Group)

Create a folder and add `_category_.json`:

```json
{
  "label": "My Section",
  "position": 4,
  "link": {
    "type": "generated-index",
    "description": "Description shown on the category index."
  }
}
```

---

## 🔧 Editing Site Config

All global config lives in `docusaurus.config.ts`:

- **Phone menu items** → `themeConfig.navbar.items` (the tabs themselves come from `sidebars-resources.ts`)
- **Footer links** → `themeConfig.footer.links`
- **Site title / tagline** → `config.title` / `config.tagline`
- **Plugin registration** (for `resources/`) → `plugins` array

After changing `docusaurus.config.ts`, restart the dev server:

```bash
yarn start
```

---

## 🚀 Running Locally

```bash
yarn          # install dependencies (first time)
yarn start    # dev server at http://localhost:3000
yarn build    # production build
yarn serve    # serve production build locally
```
