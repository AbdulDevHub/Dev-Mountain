---
title: MDX
description: Put diagrams, moving pictures and your own React parts inside a Markdown page.
tags: [docusaurus, mdx, react, guide]
---

import Tag from "@site/src/components/Tag"
import { Flow } from "@site/src/components/Diagrams"

<div className="lead">

MDX is Markdown that can hold React components. Import a component at the top of the page, then use it like an HTML tag.

</div>

```mdx
import Tag from "@site/src/components/Tag"

This one is <Tag color="#0b6b46">New</Tag>.
```

This one is <Tag color="#0b6b46">New</Tag>.

`@site` means the main folder of the project, so the import works from any page.

## Draw a Diagram

<div className="lead">

This is the part you'll use most. The site has ready-made diagrams, and each one takes a list and a caption.

</div>

```mdx
import { Flow } from "@site/src/components/Diagrams"

<Flow
  play
  steps={[
    { title: "Boil", note: "The water" },
    { title: "Pour", note: "Over the leaves" },
    { title: "Wait", note: "Three minutes" },
  ]}
  caption="How to make tea"
/>
```

<Flow
  play
  steps={[
    { title: "Boil", note: "The water" },
    { title: "Pour", note: "Over the leaves" },
    { title: "Wait", note: "Three minutes" },
  ]}
  caption="How to make tea"
/>

<div className="stack">

| Use | For |
| --- | --- |
| `Flow` | Steps in order. `play` lights them up in turn |
| `Choose` | "Which one do I pick?" |
| `Compare` | Before and after |
| `Bars` | Amounts next to each other |
| `Nest` | Boxes inside boxes |

</div>

All of them are in `src/components/Diagrams`.

**Go deeper:** [React & MDX in Docusaurus](/resources/getting-started/docusaurus-react-mdx-reference) covers props, sums and what to do when it breaks.
