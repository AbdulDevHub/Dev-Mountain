---
title: Put It Online
description: "How this site is published: build it, check it, push it, and Vercel does the rest."
tags: [docusaurus, vercel, deployment, guide]
---

import { Flow } from "@site/src/components/Diagrams"

<div className="lead">

Push to `main`, and Vercel puts the new version online by itself. Build it on your own computer first, because a broken link stops the build.

</div>

<Flow
  play
  steps={[
    { title: "Build", value: "yarn build", note: "Finds broken links" },
    { title: "Look", value: "yarn serve", note: "The finished site, on your computer" },
    { title: "Push", value: "git push", note: "To the main branch" },
    { title: "Online", note: "Vercel builds it again and publishes it" },
  ]}
  caption="From your computer to the web"
/>

```bash
yarn build
yarn serve  # opens http://localhost:3000
git push
```

Stop `yarn start` before you build. The finished site is a folder of plain files called `build/`, so it needs no server of its own.

## When the Build Stops

- **Broken links:** it names the page and the link. Fix the link, and leave `onBrokenLinks: "throw"` as it is.
- **"Could not parse":** look for a stray `{` or `<` in the text, and put it in backticks.
- **It worked before:** run `yarn clear`, then build again.

<details>
<summary>Setting Up a New Copy</summary>

The project is already connected to Vercel. For a new copy, import the repo on Vercel, Netlify or Cloudflare Pages, with:

| Setting | Value |
| --- | --- |
| Build command | `yarn build` |
| Output folder | `build` |

`vercel.json` sets `cleanUrls: true`. Leave it in, or addresses without `.html` stop working on Vercel. It also holds the redirects for old addresses, which other hosts don't read.

</details>

**Go deeper:** the [Docusaurus deployment guide](https://docusaurus.io/docs/deployment) covers every other host.
