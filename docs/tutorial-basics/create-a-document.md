---
sidebar_position: 2
---

# Create a Document

Documents are the Markdown/MDX files that make up the **how-to guides** (`docs/`, linked from the About page) and the **resource pages** (`resources/`). They're connected via:

- A **sidebar**: written by hand in `sidebars-resources.ts` for resources, made from the folders for `docs/`
- **Previous / Next** navigation at the bottom of each page
- Optional **version** support

## Adding a Resource Page

1. Put a new `.md` file in the matching `resources/<category>/` folder, never in `resources/` itself:

```md title="resources/terminal-shell/my-new-resource.md"
---
title: My New Resource
description: A short description shown in search results and meta tags
tags: [terminal]
---

## My New Resource

Content goes here...
```

2. Add it to its category in `sidebars-resources.ts`, as `terminal-shell/my-new-resource`. It then shows up in the menu and on the mountain.
3. Give it a picture: add a line to `scripts/make_icons.mjs` and run `node scripts/make_icons.mjs`.

## Adding a Guide Page

Drop a `.md` file into `docs/` (or a subfolder like `docs/tutorial-basics/`). It appears in the guides' sidebar by itself. To show it on the About page too, add it to `GUIDES` in `src/pages/about.tsx` and give it an icon under `guides` in `scripts/make_icons.mjs`.

```md title="docs/my-guide.md"
---
sidebar_position: 5
---

# My Guide

Content goes here...
```

## Controlling Sidebar Order

For guides, use `sidebar_position` in the frontmatter to control the order (resources follow the order in `sidebars-resources.ts`):

```md
---
sidebar_position: 3
---
```

Lower numbers appear higher in the sidebar.

## Category Folders

To group pages under a collapsible section, create a folder and add a `_category_.json` file:

```json title="docs/my-section/_category_.json"
{
  "label": "My Section",
  "position": 4,
  "link": {
    "type": "generated-index",
    "description": "Description shown on the category index page."
  }
}
```
