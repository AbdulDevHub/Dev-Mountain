---
title: Add a Standalone Page
description: Add a page outside the valleys, such as About. When to use Markdown and when to use React.
tags: [docusaurus, react, guide]
---

import { Choose } from "@site/src/components/Diagrams"

<div className="lead">

Any file in `src/pages/` becomes a page, and its name becomes the address. `src/pages/hello.md` opens at `/hello`.

</div>

<Choose
  caption="Pick the kind of file"
  rows={[
    { when: "A cheatsheet, guide or list of links", pick: [{ name: "A resource page", to: "/docs/tutorial-basics/create-a-document" }], why: "It gets the menu, the map and search" },
    { when: "Plain text on its own page", pick: "Markdown", why: "The example page below is one" },
    { when: "Your own layout, or something that moves", pick: "React", why: "The homepage, About and About Me are" },
  ]}
/>

## A Markdown Page

```md title="src/pages/hello.md"
---
title: Hello
description: One line for Google and link previews.
---

# Hello

Some words.
```

See it live: [the example page](/markdown-page).

## A React Page

```tsx title="src/pages/hello.tsx"
import type { JSX } from "react"
import Layout from "@theme/Layout"

export default function Hello(): JSX.Element {
  return (
    <Layout title="Hello" description="One line for Google.">
      <main>
        <h1>Hello</h1>
      </main>
    </Layout>
  )
}
```

`Layout` adds the search box, the theme button and the footer. Put the styles in `hello.module.css` beside it, and use the colours from `src/css/custom.css`.

**These pages aren't in any menu.** Link to them from somewhere, or nobody will find them.
