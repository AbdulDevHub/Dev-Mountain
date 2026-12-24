# Contributing to Dev-Mountain

This guide explains how to add, edit, and organise content across the two main parts of the site: the **resource pages** in the five valleys, and the **how-to guides** (the Docusaurus Guide).

---

## 🗂️ Site Structure at a Glance

```
Dev-Mountain/
├── resources/          ← Main content hub (curated links & guides)
├── docs/               ← How-to guides (the Docusaurus Guide)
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

Resources are the core of this site. Each `.md` file in `resources/` becomes a page in one of the valleys.

### Steps

1. Create a new `.md` file in the matching category folder, never in `resources/` itself:

   ```
   resources/terminal-shell/my-new-topic.md
   ```

2. Add frontmatter at the top:

   ```md
   ---
   title: My New Topic
   description: A short description for search results and meta tags
   tags: [terminal]
   ---
   ```

3. Write your content. Organise links by category using `###` headings.

4. Add the page to the Resources sidebar by editing `sidebars-resources.ts`:

   ```ts
   {
     type: "doc",
     id: "terminal-shell/my-new-topic",
   },
   ```

   Add it in the desired position within the `resourcesSidebar` array.

5. Give it a picture: add a line to `icons` in `scripts/make_icons.mjs`, then run `node scripts/make_icons.mjs`.

---

## 📖 Adding a How-To Guide

The `docs/` folder holds short guides on how the site itself works. Their front page is `docs/docusaurus-guide.mdx`, behind the right-hand door on the About page.

### Steps

1. Add a `.md` file to `docs/` or a subfolder:

   ```
   docs/my-guide.md
   docs/tutorial-basics/my-guide.md
   ```

2. Add frontmatter:

   ```md
   ---
   title: My Guide
   description: What it helps you do, in one line.
   tags: [docusaurus, guide]
   ---
   ```

3. List it in `sidebars.ts`, link it from `docs/docusaurus-guide.mdx`, and give it an icon under `guides` in `scripts/make_icons.mjs`.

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
