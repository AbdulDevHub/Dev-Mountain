---
title: Add a Resource Page
description: "Three steps to add a page to a valley: write the file, list it in the menu, and give it a picture."
tags: [docusaurus, markdown, guide]
---

import { Flow } from "@site/src/components/Diagrams"

<div className="lead">

Write a file, list it in the menu, and give it a picture. It then shows up in its valley, in search and as a marker on the mountain.

</div>

<Flow
  play
  steps={[
    { title: "Write It", note: "resources/category/my-page.md" },
    { title: "List It", note: "sidebars-resources.ts" },
    { title: "Give It a Picture", note: "scripts/make_icons.mjs" },
  ]}
  caption="Three files, always in this order"
/>

## 1. Write It

<div className="lead">

Put a `.md` file in the folder of its category. Never put it straight in `resources/`.

</div>

```md title="resources/terminal-shell/my-page.md"
---
title: My Page
description: One line for Google and link previews.
tags: [terminal]
---

The first line says what this is, in plain words.

## If You Only Remember Three Things
```

All three settings at the top are needed. If a value has a colon in it, put quotes round it.

## 2. List It

<div className="lead">

Add one line to the category in `sidebars-resources.ts`. The menu, the homepage and the map all read that file.

</div>

```ts title="sidebars-resources.ts"
{ type: "doc", id: "terminal-shell/my-page" },
```

The `id` is the folder and file name, without `.md`. The order in the file is the order in the menu. Restart `yarn start` afterwards.

## 3. Give It a Picture

<div className="lead">

Add a line to `icons` in the script, then run it.

</div>

```js title="scripts/make_icons.mjs"
"terminal-shell/my-page": "square-terminal",
```

```bash
node scripts/make_icons.mjs
```

Names come from [Lucide](https://lucide.dev/icons/). For a logo, use a [Simple Icons](https://simpleicons.org/) name such as `si:react`.

## Moving or Adding a Guide

- **Moving a page to another folder?** Add `slug: /old-folder/my-page` at the top, so old links keep working.
- **Adding a guide like this one?** Put the file in `docs/`, list it in `sidebars.ts`, link it from `docs/docusaurus-guide.mdx`, and add its icon under `guides` in the script.

**Next:** [Markdown Features](./markdown-features.mdx) shows what you can put on the page.
