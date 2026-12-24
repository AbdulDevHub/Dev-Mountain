---
id: docusaurus-syntax-reference
title: Docusaurus Syntax Reference
sidebar_label: Docusaurus Syntax Reference
sidebar_position: 1
description: "The extras Docusaurus adds to Markdown: coloured boxes, tabs, code titles and diagrams, with the source and the result for each."
tags: [docusaurus, markdown, mdx, reference, syntax]
---

import Tabs from "@theme/Tabs"
import TabItem from "@theme/TabItem"
import { Choose, Flow } from "@site/src/components/Diagrams"

Docusaurus is the tool that builds this site. It understands normal [Markdown](./markdown-cheatsheet.md), plus the extras on this page. Each one shows **what to type**, then **what you get**.

<Flow
  caption="What happens to a page like this one."
  steps={[
    { title: "A Markdown file", note: "In docs, blog or resources" },
    { title: "Docusaurus builds it", note: "yarn build" },
    { title: "Plain web pages", note: "Ready to publish" },
  ]}
/>

## Which One Do I Need?

<div className="lead">

Start from what the reader needs, not from what looks nice.

</div>

<Choose
  caption="Jump to the one you want."
  rows={[
    { when: "Something people must not miss", pick: "A coloured box" },
    { when: "The same steps for npm, Yarn and pnpm", pick: "Tabs" },
    { when: "Detail that most people can skip", pick: "A fold-out" },
    { when: "Point at one line of code", pick: "A highlighted line" },
    { when: "Boxes and arrows", pick: "Mermaid" },
    { when: "A button or anything that moves", pick: "A React component", why: "It has its own page" },
  ]}
/>

## 1. The Top of the File

<div className="lead">

Settings go between two `---` lines, at the very top. This part is called **front matter**.

</div>

```md
---
title: My Page
sidebar_label: Short Name
description: One line for Google and link previews.
tags: [tools, git]
---
```

| Setting | What it does |
|---|---|
| `title` | The big heading, and the browser tab |
| `sidebar_label` | A shorter name for the menu |
| `sidebar_position` | The order, when the menu is made automatically |
| `description` | The text under your link on Google |
| `slug` | A different address for the page |
| `id` | A different name for linking to it in the settings |

**If a value has a colon in it, put quotes around it.** Without them, the whole site can fail to build: `description: "Git: the basics"`.

## 2. Coloured Boxes

<div className="lead">

Put `:::` and a type above the text, and `:::` below it.

</div>

```md
:::tip
A helpful idea.
:::

:::danger[This Deletes Everything]
You can choose your own title.
:::
```

:::tip
A helpful idea.
:::

:::danger[This Deletes Everything]
You can choose your own title.
:::

There are five: `note`, `tip`, `info`, `warning` and `danger`. Use them sparingly, or people stop noticing them.

## 3. Better Code Blocks

<div className="lead">

A title, line numbers and highlighted lines all go on the first line, after the language.

</div>

````md
```js title="greet.js" showLineNumbers {2}
function greet(name) {
  return `Hello, ${name}!`;
}
```
````

```js title="greet.js" showLineNumbers {2}
function greet(name) {
  return `Hello, ${name}!`;
}
```

`{2}` is one line, `{2,4-5}` is line 2 and lines 4 to 5.

**Will the lines move around?** Mark them with a comment, which won't show on the page:

````md
```js
function greet(name) {
  // highlight-next-line
  return `Hello, ${name}!`;
}
```
````

For several lines, use `// highlight-start` and `// highlight-end`.

## 4. Tabs

<div className="lead">

Tabs show one version at a time, so a page can have the npm and Yarn steps without repeating itself.

</div>

````md
import Tabs from "@theme/Tabs"
import TabItem from "@theme/TabItem"

<Tabs groupId="package-manager">
  <TabItem value="npm" label="npm">

```bash
npm install
```

  </TabItem>
  <TabItem value="yarn" label="Yarn">

```bash
yarn
```

  </TabItem>
</Tabs>
````

<Tabs groupId="package-manager">
  <TabItem value="npm" label="npm">

```bash
npm install
```

  </TabItem>
  <TabItem value="yarn" label="Yarn">

```bash
yarn
```

  </TabItem>
</Tabs>

With the same `groupId`, picking Yarn once picks it everywhere on the site.

## 5. Fold-Outs

<div className="lead">

Put what most people can skip inside `<details>`, and the `<summary>` is the line they click.

</div>

```md
<details>
<summary>Click to Open</summary>

Hidden text, with **formatting**.

</details>
```

<details>
<summary>Click to Open</summary>

Hidden text, with **formatting**.

</details>

Keep the blank lines, or the formatting inside may not work.

## 6. Diagrams

<div className="lead">

Write the boxes and arrows as text, and Mermaid draws them.

</div>

````md
```mermaid
graph LR
  A[Write] --> B[Build]
  B --> C[Publish]
```
````

```mermaid
graph LR
  A[Write] --> B[Build]
  B --> C[Publish]
```

These need the `@docusaurus/theme-mermaid` package and `markdown: { mermaid: true }` in the settings. This site has both.

## 7. When It Breaks

<div className="lead">

Most failed builds come from a `{` or `<` in the text, or from a broken link.

</div>

<Choose
  caption="Match the symptom."
  rows={[
    { when: "The build fails on { or <", pick: "Put it in backticks", why: "Docusaurus thinks it's code" },
    { when: "The build fails near the top of a page", pick: "Quote the value with a colon in it" },
    { when: "Broken links stop the build", pick: "Fix the link", why: "Link to the .md file, not the web address" },
    { when: "My new page isn't in the menu", pick: "Add it to the sidebar file, then restart", why: "sidebars-resources.ts here" },
    { when: "A box shows as :::tip", pick: "Put ::: on its own line" },
    { when: "Code isn't coloured", pick: "Add the language to additionalLanguages", why: "In docusaurus.config.ts, then restart" },
  ]}
/>

## Extra Details

<details>
<summary>Notes Only You Can See</summary>

```md
<!-- This works here -->
{/* This works in every MDX file */}
```

Neither one reaches the finished page. The first style works because this site leaves an older setting on, called `mdx1Compat.comments`.

Your notes are still in the file, so anyone can read them if the repo is public.

</details>

<details>
<summary>Link Straight to a Heading</summary>

Every heading gets an address made from its words, such as `#4-tabs`. Change the words, and old links break. To fix the address:

```md
## Tabs {/* #tabs */}
```

You may still see the older style, `{#tabs}`.

</details>

<details>
<summary>.md or .mdx?</summary>

Docusaurus treats both the same way unless you change a setting. People often pick `.mdx` as a hint that the page has React parts in it.

</details>

**Next:** [React & MDX](./docusaurus-react-mdx-reference.mdx) shows how to put buttons and live demos on a page.

**Go deeper:** [Markdown features](https://docusaurus.io/docs/markdown-features), [code blocks](https://docusaurus.io/docs/markdown-features/code-blocks) and [front matter for docs](https://docusaurus.io/docs/api/plugins/@docusaurus/plugin-content-docs#markdown-front-matter).
