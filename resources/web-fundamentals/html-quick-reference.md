---
id: html-quick-reference
title: HTML Quick Reference
sidebar_label: HTML Quick Reference
description: "An HTML refresher in plain words: the parts of a page, text, links, images, forms and making it work for everyone."
tags: [html, web, frontend, cheatsheet, reference]
---

import { Nest, Choose, Compare } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

HTML says **what each thing on a page is**: this is a heading, this is a button, this is a menu. CSS decides how it looks, and JavaScript decides what it does.

<Nest
  caption="A typical page is boxes inside boxes, and each box has a name that says its job."
  boxes={[
    { label: "<body>", note: "everything you can see", inside: [
      { label: "<header>", note: "logo and title", inside: [{ label: "<nav>", note: "the menu" }] },
      { label: "<main>", note: "what the page is about, once per page", on: true, row: true, inside: [
        { label: "<article>", note: "makes sense on its own" },
        { label: "<aside>", note: "extra, on the side" },
      ] },
      { label: "<footer>", note: "small print" },
    ] },
  ]}
/>

## If You Only Remember Six Things

1. **Pick the tag by meaning, not by looks**, because CSS can change the looks.
2. **`<a>` goes somewhere, `<button>` does something.**
3. **Every image needs an `alt`**, or `alt=""` if it's only decoration.
4. **Every form field needs a `<label>`**, and its `for` matches the field's `id`.
5. **A button in a form submits it,** unless you write `type="button"`.
6. **An `id` is used once per page**, while a `class` can repeat.

## 1. The Starting Page

<div className="lead">

Every page starts with the same few lines. Copy them, then change the title and the description.

</div>

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta
      name="viewport"
      content="width=device-width, initial-scale=1"
    />
    <title>Page Title</title>
    <meta name="description" content="Shown in search results" />
    <link rel="stylesheet" href="styles.css" />
    <script src="script.js" defer></script>
  </head>
  <body>
    <h1>Hello</h1>
  </body>
</html>
```

- **The viewport line** makes the page fit a phone.
- **`defer`** loads the script without holding up the page, and runs it once the browser has read the whole page.

## 2. Which Box?

<div className="lead">

Pick the box by its job. Screen readers use these names to jump around a page, and search engines use them to understand it.

</div>

<Choose
  caption="Go down the list and stop at the first one that fits."
  rows={[
    { when: "The main content of the page", pick: "<main>" },
    { when: "A menu of links", pick: "<nav>" },
    { when: "Makes sense on its own, like a blog post", pick: "<article>" },
    { when: "A part of the page with its own heading", pick: "<section>" },
    { when: "The top or bottom of a page or article", pick: "<header>, <footer>" },
    { when: "Just a box for styling", pick: "<div>", why: "<span> inside a line of text" },
  ]}
/>

## 3. Text

<div className="lead">

Use headings to show how the page is organized, and not to make text big. People jump from one to the next, like chapters in a book.

</div>

<div className="stack">

| You want | Write |
| --- | --- |
| The page's main heading, once per page | `<h1>Tea Guide</h1>` |
| A section, then a smaller one inside it | `<h2>`, then `<h3>`, down to `<h6>` without skipping levels |
| A paragraph | `<p>Some text</p>` |
| Important words, or stressed ones | `<strong>hot</strong>`, `<em>very</em>` |
| Bullets | `<ul><li>Green tea</li></ul>` |
| A numbered list | `<ol><li>Boil water</li></ol>` |
| Code in a sentence | `<code>npm install</code>` |
| A quote | `<blockquote>A quote</blockquote>` |
| A new line | `<br />` |
| A change of topic, drawn as a line | `<hr />` |

</div>

<details>
<summary>Less Common Text Tags</summary>

```html
<b>bold</b> <i>italic</i>   <!-- looks only, no extra meaning -->
<mark>highlighted</mark> <small>fine print</small>
H<sub>2</sub>O, x<sup>2</sup>
<pre>keeps   spaces
and new lines</pre>
<abbr title="HyperText Markup Language">HTML</abbr>

<ol start="5" reversed><li>Starts at 5 and counts down</li></ol>

<dl>  <!-- words and their meanings -->
  <dt>Term</dt>
  <dd>What it means</dd>
</dl>
```

</details>

## 4. Links and Buttons

<div className="lead">

A link goes somewhere, and a button does something. Don't build either one out of a `<div>`, because you can't reach it with the keyboard.

</div>

<Compare
  caption="They can look exactly the same."
  items={[
    { level: "bad", title: "Only works with a mouse", text: "<div onclick=\"save()\">\n  Save\n</div>" },
    { level: "good", title: "Works for everyone", text: "<button type=\"button\">\n  Save\n</button>" },
  ]}
/>

<div className="stack">

| The link should | Write |
| --- | --- |
| Open another page on this site | `<a href="/about">About</a>` |
| Open another site | `<a href="https://example.com">Example</a>` |
| Open in a new tab | Add `target="_blank" rel="noopener noreferrer"` |
| Jump to the part with `id="prices"` | `<a href="#prices">Prices</a>` |
| Write an email | `<a href="mailto:you@example.com">Email</a>` |
| Call a number | `<a href="tel:+15551234567">Call</a>` |
| Download a file | `<a href="guide.pdf" download>Guide</a>` |

</div>

**What `rel` does:** `noopener` stops the new page from controlling yours. Browsers now do that for you, but it's still a good habit. `noreferrer` also hides which page the visitor came from.

## 5. Images and Media

<div className="lead">

Describe the picture for people who can't see it, and say how big it is so the page doesn't jump while it loads.

</div>

```html
<img
  src="cat.jpg"
  alt="A cat asleep on a laptop"
  width="600"
  height="400"
  loading="lazy"
/>
```

- **`alt`** is read aloud, and shown when the image can't load.
- **`width` and `height`** keep the right amount of space free.
- **`loading="lazy"`** waits until the image is nearly on screen. Leave it off for images at the top.

<details>
<summary>Captions, Video, Sound and Embeds</summary>

```html
<figure>
  <img src="chart.png" alt="Sales doubled in 2026" />
  <figcaption>Sales by year</figcaption>
</figure>

<video src="movie.mp4" controls poster="thumb.jpg"></video>
<audio src="song.mp3" controls></audio>
<iframe
  src="https://example.com"
  title="What this shows"
  width="600"
  height="400"
></iframe>
```

</details>

<details>
<summary>Different Images for Different Screens</summary>

**Same picture, several sizes.** You list the widths, and the browser picks the best one for the screen.

```html
<img
  src="small.jpg"
  srcset="small.jpg 480w, medium.jpg 800w, large.jpg 1200w"
  sizes="(max-width: 600px) 480px, 800px"
  alt="Description"
/>
```

**Several file types.** The browser takes the first one it understands.

```html
<picture>
  <source srcset="photo.webp" type="image/webp" />
  <img src="photo.jpg" alt="Description" />
</picture>
```

</details>

## 6. Forms

<div className="lead">

Every field needs a label for people and a `name` for the server. A field without a `name` isn't sent.

</div>

```html
<form action="/submit" method="POST">
  <label for="email">Email</label>
  <input type="email" id="email" name="email" required />

  <label for="country">Country</label>
  <select id="country" name="country">
    <option value="ca">Canada</option>
    <option value="us" selected>United States</option>
  </select>

  <label for="bio">About you</label>
  <textarea id="bio" name="bio" rows="4"></textarea>

  <fieldset>
    <legend>Plan</legend>
    <label>
      <input type="radio" name="plan" value="free" checked /> Free
    </label>
    <label>
      <input type="radio" name="plan" value="pro" /> Pro
    </label>
  </fieldset>

  <label>
    <input type="checkbox" name="agree" required /> I agree
  </label>

  <button type="submit">Send</button>
</form>
```

- **`id` connects the label**, because the label's `for` points to it.
- **`name` goes to the server** together with what was typed.
- **Radio buttons with the same `name`** form a group where you can pick only one.

### Which Type of Field?

The right type brings up the right keyboard on a phone, and you get basic checks for free.

<div className="stack">

| You want | Type |
|---|---|
| Text | `text`, `email`, `password`, `search`, `tel`, `url` |
| A number | `number`, `range` (a slider) |
| A date or time | `date`, `time` |
| A choice | `checkbox` (any), `radio` (one) |
| Something else | `file`, `color`, `hidden` |

</div>

<details>
<summary>Handy Extras for Fields</summary>

<div className="stack">

| Attribute | What it does |
|---|---|
| `required` | Can't be left empty |
| `minlength`, `maxlength` | Limits the length of text |
| `min`, `max`, `step` | Limits a number or date |
| `pattern="[0-9]{5}"` | Must match a [regex](../cs-concepts/regex-cheatsheet.md) |
| `placeholder` | A faint example that vanishes as you type, so it can't replace a label |
| `autocomplete="email"` | Lets the browser fill it in |
| `autofocus` | Puts the cursor here when the page loads |
| `disabled` | Can't be used, and isn't sent |
| `readonly` | Can't be changed, but is sent |
| `accept="image/*"`, `multiple` | For file fields: which files, and more than one |

</div>

These checks help honest users, but anyone can skip them, so always check again on the server.

</details>

## 7. Tables

<div className="lead">

Use a table for real data, and never to arrange a page.

</div>

```html
<table>
  <caption>Team</caption>
  <thead>
    <tr>
      <th scope="col">Name</th>
      <th scope="col">Age</th>
    </tr>
  </thead>
  <tbody>
    <tr><td>Ada</td><td>36</td></tr>
  </tbody>
</table>
```

- **The parts:** `tr` is a row, `th` is a heading cell and `td` is a normal cell. A row of totals goes in `<tfoot>`.
- **Bigger cells:** `colspan="2"` stretches one across two columns, and `rowspan="2"` stretches it down two rows.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "Link or button: \"Open the menu\"?", answer: "Button. It does something on this page. A link goes somewhere." },
    { ask: "What do you write in alt for a purely decorative image?", answer: "Nothing, but keep it: alt=\"\". Then screen readers skip the image." },
    { ask: "Your \"Show password\" button sends the form. Why?", answer: "Buttons in a form submit by default. Add type=\"button\"." },
    { ask: "What's the difference between id and name on a field?", answer: "id connects the label. name is what gets sent with the form." },
    { ask: "When is a div the right choice?", answer: "When you only need a box for styling, and no other tag describes it." },
  ]}
/>

## Extra Details

<details>
<summary>Helping Screen Readers (ARIA)</summary>

Use the right tag first, and reach for these only when no tag does the job.

```html
<!-- a name for an icon -->
<button aria-label="Close">×</button>

<!-- says whether the menu is open -->
<button aria-expanded="false" aria-controls="menu">Menu</button>

<!-- reads the hint after the field's name -->
<input aria-describedby="hint" />
<span id="hint">At least 8 characters</span>

<!-- read out right away -->
<div role="alert">Something went wrong</div>

<!-- skipped -->
<span aria-hidden="true">★</span>
```

</details>

<details>
<summary>Tags for Search and Social Previews</summary>

```html
<link rel="icon" href="/favicon.ico" />

<!-- keep the page out of search -->
<meta name="robots" content="noindex, nofollow" />

<!-- the card shown when someone shares the link -->
<meta property="og:title" content="Page Title" />
<meta property="og:description" content="..." />
<meta property="og:image" content="https://example.com/a.jpg" />
<meta property="og:url" content="https://example.com" />
```

</details>

<details>
<summary>Block and Inline</summary>

- **Block** tags stack down the page and fill the width: `<div>`, `<p>`, `<section>`.
- **Inline** tags sit in a line of text: `<span>`, `<a>`, `<strong>`.

That's only the starting look, and CSS can change it. Don't put a `<div>` inside a `<p>`: the browser closes the paragraph early.

</details>

<details>
<summary>Tags with No Closing Tag</summary>

`<br>`, `<hr>`, `<img>`, `<input>`, `<meta>`, `<link>`, `<source>`, `<col>`, `<area>`, `<embed>`, `<track>` and `<wbr>`.

Both `<br>` and `<br />` are fine in HTML, but React needs the slash.

</details>

**Next:** [CSS](./css-quick-reference.md) makes it look good.
