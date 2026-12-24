---
id: markdown-cheatsheet
title: Markdown Cheat Sheet
sidebar_label: Markdown Cheat Sheet
description: "Markdown in plain words: what to type and what you get, side by side, plus the mistakes that catch everyone."
keywords: [markdown, cheatsheet, reference, syntax, docusaurus]
tags: [markdown, cheatsheet, reference, syntax, docusaurus]
---

import { Choose, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Markdown is plain text with a few symbols that turn into formatting. GitHub, Discord, Notion and this site all use it.

<Flow
  caption="You write symbols, and people see formatting."
  steps={[
    { title: "You type", note: "**hello**" },
    { title: "It's converted", note: "By GitHub, Docusaurus, ..." },
    { title: "People see", note: "hello, in bold" },
  ]}
/>

## If You Only Remember Five Things

1. **`#` makes a heading.** More `#`, smaller heading.
2. **Leave a blank line** between different things. It fixes many problems.
3. **Links are `[words](address)`.** Pictures are the same with a `!` in front.
4. **One backtick for a word of code, three for a block.**
5. **A backslash `\` shows a symbol as it is.**

## 1. Words

<div className="lead">

Put the symbols on both sides of the words.

</div>

| Type this | Get this |
|---|---|
| `**bold**` | **bold** |
| `*italic*` | *italic* |
| `***both***` | ***both*** |
| `~~crossed out~~` | ~~crossed out~~ |
| `` `code` `` | `code` |
| `[a link](/)` | [a link](/) |
| `\*not italic\*` | \*not italic\* |

**Headings** start a line, with a space after the `#`:

```md
# The page title
## A section
### Part of a section
```

Use one `#` title per page. On this site, the `title` at the top of the file is that title, so start with `##`.

## 2. Lists

<div className="lead">

Start each line with a dash or a number, then a space.

</div>

```md
- Milk
- Fruit
  - Apples        (two spaces make it an inside item)

1. First
2. Second

- [x] Done
- [ ] Not done
```

- Milk
- Fruit
  - Apples

1. First
2. Second

- [x] Done
- [ ] Not done

## 3. Links and Pictures

<div className="lead">

The words go in square brackets, and the address goes in round ones.

</div>

```md
[Another website](https://example.com)
[Another page here](./docusaurus-syntax-reference.md)
![A cat asleep on a keyboard](./cat.png)
```

The words in a picture's `[ ]` are read to people who can't see it, so say what's in it.

## 4. Code

<div className="lead">

Three backticks above and three below. Add the language after the first three, and the code gets coloured.

</div>

````md
```js
const x = 1;
```
````

```js
const x = 1;
```

**Need to show backticks inside a block?** Use four on the outside.

## 5. Tables

<div className="lead">

Lines of `|` make the columns, and a row of dashes goes under the headings.

</div>

```md
| Fruit | Colour | Price |
| :---- | :----: | ----: |
| Apple | Red    | $1    |
| Plum  | Purple | $2    |
```

| Fruit | Colour | Price |
| :---- | :----: | ----: |
| Apple | Red    | $1    |
| Plum  | Purple | $2    |

The colons choose the side: `:---` left, `:---:` middle, `---:` right. The columns don't have to line up when you type them.

## 6. Quotes, Lines and Notes

<div className="lead">

`>` starts a quote, `---` draws a line across the page, and `[^1]` makes a footnote.

</div>

```md
> Someone said this.

---

This needs a source.[^1]

[^1]: The source goes here.
```

> Someone said this.

A footnote puts a small number in the text and the source at the bottom.

## 7. When It Breaks

<div className="lead">

Most of the time, a blank line or a space is missing.

</div>

<Choose
  caption="Match the symptom."
  rows={[
    { when: "My list shows as plain text", pick: "Put a space after the -" },
    { when: "My table shows as plain text", pick: "Check the row of dashes", why: "It needs the same number of columns as the top row" },
    { when: "Two lines join into one", pick: "Add a blank line between them", why: "Or end the first with two spaces" },
    { when: "The line above --- became a heading", pick: "Add a blank line before ---" },
    { when: "A | breaks my table", pick: "Write \\| instead" },
    { when: "Text inside <details> isn't formatted", pick: "Add a blank line after </summary>" },
    { when: "This site breaks on { or <", pick: "Put it in backticks, or add a \\", why: "They start code on Docusaurus pages" },
  ]}
/>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "How do you write a link?", answer: "[words](address). The square brackets come first." },
    { ask: "What turns a link into a picture?", answer: "A ! in front: ![what it shows](address)." },
    { ask: "You typed -Milk, and it isn't a list. Why?", answer: "It needs a space after the dash: - Milk." },
    { ask: "How do you show a real * without making italics?", answer: "Put a backslash before it: \\*." },
  ]}
/>

## Extra Details

<details>
<summary>Less Common Things</summary>

| Type this | What it does |
|---|---|
| `<br />` | A new line, such as inside a table |
| `<kbd>Ctrl</kbd>` | Shows a key: <kbd>Ctrl</kbd> |
| `[words][ref]` and later `[ref]: https://...` | Keeps a long address out of the way |
| `[words](https://example.com "Hint")` | Shows a hint when you hover |
| `> >` | A quote inside a quote |

`_` works like `*`, and `*` or `+` work like `-` for lists. Pick one and stick with it.

</details>

<details>
<summary>What Works Only in Some Places</summary>

Task lists, tables, footnotes and `~~crossed out~~` are extras that GitHub added. Most tools have copied them, but not all.

Coloured boxes, tabs and code titles belong to Docusaurus. See the [Docusaurus Syntax Reference](./docusaurus-syntax-reference.md).

</details>

**Go deeper:** the [Markdown Guide](https://www.markdownguide.org/basic-syntax/) and [GitHub's version](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax).
