---
title: Keep Old Versions
description: Freeze a copy of the pages, such as a 2026 edition, while you go on changing the current ones.
tags: [docusaurus, versioning, guide]
---

import { Flow } from "@site/src/components/Diagrams"

<div className="lead">

A version is a frozen copy of the pages, such as "2026 Edition". This site doesn't use versions, and it probably never needs to: Git already remembers every old page.

</div>

<Flow
  steps={[
    { title: "One Command", note: "Copies every page" },
    { title: "The Copy Is Frozen", note: "resources_versioned_docs/" },
    { title: "You Keep Writing", note: "resources/" },
  ]}
  caption="What making a version does"
/>

## Make a Version

```bash
yarn docusaurus docs:version:resources 2026
```

That's for the valleys. For these guides, it's `yarn docusaurus docs:version 2026`.

:::warning[The Addresses Change]

The frozen copy takes over the normal address. The pages you keep editing move to `/resources/next/`, so readers see the old edition until you make another version.

:::

## Let Readers Switch

Docusaurus has a version menu, but it belongs in a navbar, and this site doesn't have one. An item in `docusaurus.config.ts` shows only in the phone menu:

```ts title="docusaurus.config.ts"
{ type: "docsVersionDropdown", docsPluginId: "resources" }
```

## Good to Know

- Fixing a typo in an old edition means editing its frozen copy too.
- Every version is built each time, so two versions take about twice as long.

**Go deeper:** [versioning in the Docusaurus docs](https://docusaurus.io/docs/versioning).
