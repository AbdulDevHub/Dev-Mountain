---
title: Code Blocks
description: Show code with colours, a file name, line numbers and marked lines.
tags: [docusaurus, markdown, reference]
---

<div className="lead">

Everything goes on the first line, after the three backticks: the language, then a title, then which lines to mark.

</div>

````md
```js title="greet.js" {2}
function greet(name) {
  return `Hello, ${name}!`
}
```
````

```js title="greet.js" {2}
function greet(name) {
  return `Hello, ${name}!`
}
```

| You add | You get |
| --- | --- |
| `js` | Colours for that language |
| `title="greet.js"` | A file name on top |
| `{2}` | Line 2 marked |
| `{2,4-6}` | Line 2 and lines 4 to 6 marked |
| `showLineNumbers` | Line numbers |

## Mark a Line That Might Move

<div className="lead">

Line numbers go wrong when the code changes. A comment moves with its line, and it doesn't show on the page.

</div>

````md
```js
function greet(name) {
  // highlight-next-line
  return `Hello, ${name}!`
}
```
````

```js
function greet(name) {
  // highlight-next-line
  return `Hello, ${name}!`
}
```

For several lines, put `// highlight-start` above them and `// highlight-end` below.

## No Colours?

Some languages have to be switched on first. Add the name to `additionalLanguages` in `docusaurus.config.ts`, then restart the site.
