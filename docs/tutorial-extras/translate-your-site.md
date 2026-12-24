---
title: Translate the Site
description: Offer the site in a second language, one page at a time.
tags: [docusaurus, i18n, guide]
---

import { Flow } from "@site/src/components/Diagrams"

<div className="lead">

Each language gets its own folder of translated files. Pages you haven't translated yet stay in English, so you can go one at a time. This site is only in English for now.

</div>

<Flow
  steps={[
    { title: "Name the Language", note: "docusaurus.config.ts" },
    { title: "Copy a Page", note: "Into i18n/fr/" },
    { title: "Translate It", note: "Keep the file name" },
    { title: "Look at It", value: "--locale fr", note: "One language at a time" },
  ]}
  caption="French, as an example"
/>

## 1. Name the Language

```ts title="docusaurus.config.ts"
i18n: {
  defaultLocale: "en",
  locales: ["en", "fr"],
},
```

## 2. Copy a Page and Translate It

<div className="lead">

Keep the folder and file name the same as the original.

</div>

```bash
mkdir -p i18n/fr/docusaurus-plugin-content-docs-resources/current/terminal-shell
cp resources/terminal-shell/vim.md i18n/fr/docusaurus-plugin-content-docs-resources/current/terminal-shell/
```

For these guides, the folder is `docusaurus-plugin-content-docs`, without `-resources`.

Buttons and menu names are separate. This command collects them into files you can translate:

```bash
yarn write-translations --locale fr
```

Words written inside our own components, such as the homepage, aren't collected until the code marks them for translation.

## 3. Look at It

```bash
yarn start --locale fr
```

It opens at `http://localhost:3000/fr/`. While you write, only one language runs at a time. `yarn build` makes them all.

Search needs telling too: add `"fr"` to `language` in the search settings in `docusaurus.config.ts`.

**Go deeper:** [translation in the Docusaurus docs](https://docusaurus.io/docs/i18n/tutorial).
