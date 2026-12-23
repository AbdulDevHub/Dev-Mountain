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

1. **Pick the tag by meaning, not by looks.** CSS can change the looks.
2. **`<a>` goes somewhere, `<button>` does something.**
3. **Every image needs an `alt`.** Write `alt=""` if it's only decoration.
4. **Every form field needs a `<label>`.** Its `for` matches the field's `id`.
5. **A button in a form submits it,** unless you write `type="button"`.
6. **An `id` is used once per page.** A `class` can repeat.

## 1. The Starting Page

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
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
- **`defer`** loads the script without holding up the page, and runs it once the page is read.

## 2. Which Box?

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

Why bother? Screen readers use these names to jump around a page, and search engines use them to understand it.

## 3. Text

```html
<h1>The page's main heading</h1>   <!-- one per page -->
<h2>A section</h2>                 <!-- down to h6, without skipping levels -->

<p>A paragraph with <strong>important</strong> and <em>stressed</em> words.</p>

<ul><li>A bullet</li></ul>
<ol><li>A numbered item</li></ol>

<code>inline code</code>
<blockquote>A quote</blockquote>
<br />    <!-- new line -->
<hr />    <!-- a change of topic, drawn as a line -->
```

<details>
<summary>Less common text tags</summary>

```html
<b>bold</b> <i>italic</i>            <!-- looks only, no extra meaning -->
<mark>highlighted</mark> <small>fine print</small>
H<sub>2</sub>O, x<sup>2</sup>
<pre>keeps   spaces
and new lines</pre>
<abbr title="HyperText Markup Language">HTML</abbr>

<ol start="5" reversed><li>Starts at 5 and counts down</li></ol>

<dl>                                 <!-- words and their meanings -->
  <dt>Term</dt>
  <dd>What it means</dd>
</dl>
```

</details>

## 4. Links and Buttons

<Compare
  caption="A div can look like a button, but you can't reach it with the keyboard."
  items={[
    { level: "bad", title: "Only works with a mouse", text: "<div onclick=\"save()\">\n  Save\n</div>" },
    { level: "good", title: "Works for everyone", text: "<button type=\"button\">\n  Save\n</button>" },
  ]}
/>

```html
<a href="/about">Another page on this site</a>
<a href="https://example.com">Another site</a>
<a href="#prices">Jump to the part with id="prices"</a>
<a href="mailto:someone@example.com">Email</a>
<a href="tel:+15551234567">Call</a>
<a href="guide.pdf" download>Download</a>
<a href="https://example.com" target="_blank" rel="noopener noreferrer">New tab</a>
```

**About `rel`:** `noopener` stops the new page from controlling yours. Browsers now do that for you, but it's a good habit. `noreferrer` also hides which page the visitor came from.

## 5. Images and Media

```html
<img src="cat.jpg" alt="A cat asleep on a laptop" width="600" height="400" loading="lazy" />
```

- **`alt`** is read aloud, and shown when the image can't load.
- **`width` and `height`** save the space, so the page doesn't jump.
- **`loading="lazy"`** waits until the image is nearly on screen. Leave it off for images at the top.

<details>
<summary>Captions, video, sound and embeds</summary>

```html
<figure>
  <img src="chart.png" alt="Sales doubled in 2026" />
  <figcaption>Sales by year</figcaption>
</figure>

<video src="movie.mp4" controls width="600" poster="thumb.jpg"></video>
<audio src="song.mp3" controls></audio>
<iframe src="https://example.com" title="What this shows" width="600" height="400"></iframe>
```

</details>

<details>
<summary>Different images for different screens</summary>

**Same picture, several sizes.** You list the widths, and the browser picks.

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
    <label><input type="radio" name="plan" value="free" checked /> Free</label>
    <label><input type="radio" name="plan" value="pro" /> Pro</label>
  </fieldset>

  <label><input type="checkbox" name="agree" required /> I agree</label>

  <button type="submit">Send</button>
</form>
```

**`id` or `name`?** The `id` connects the label. The `name` is what gets sent, so a field without one is left out. Radio buttons with the same `name` form a group where you can pick one.

| You want | Type |
|---|---|
| Text | `text`, `email`, `password`, `search`, `tel`, `url` |
| A number | `number`, `range` (a slider) |
| A date or time | `date`, `time` |
| A choice | `checkbox` (any), `radio` (one) |
| Something else | `file`, `color`, `hidden` |

The right type brings up the right phone keyboard, and basic checks come free.

<details>
<summary>Handy extras for fields</summary>

| Attribute | What it does |
|---|---|
| `required` | Can't be left empty |
| `minlength`, `maxlength` | Limits the length of text |
| `min`, `max`, `step` | Limits a number or date |
| `pattern="[0-9]{5}"` | Must match a [regex](../cs-concepts/regex-cheatsheet.md) |
| `placeholder` | A faint example. It vanishes as you type, so it can't replace a label |
| `autocomplete="email"` | Lets the browser fill it in |
| `autofocus` | Puts the cursor here when the page loads |
| `disabled` | Can't be used, and isn't sent |
| `readonly` | Can't be changed, but is sent |
| `accept="image/*"`, `multiple` | For file fields: which files, and more than one |

These checks help honest users. Anyone can skip them, so always check again on the server.

</details>

## 7. Tables

For real tables of data, not for arranging a page.

```html
<table>
  <caption>Team</caption>
  <thead>
    <tr><th scope="col">Name</th><th scope="col">Age</th></tr>
  </thead>
  <tbody>
    <tr><td>Ada</td><td>36</td></tr>
  </tbody>
</table>
```

`tr` is a row, `th` is a heading cell and `td` is a normal cell. `colspan="2"` stretches a cell across two columns, and `rowspan="2"` down two rows. `<tfoot>` holds a total row.

## Quick Check

Answer from memory first, then look.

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
<summary>Helping screen readers (ARIA)</summary>

Use the right tag first. Reach for these only when no tag does the job.

```html
<button aria-label="Close">×</button>               <!-- a name for an icon -->
<button aria-expanded="false" aria-controls="menu">Menu</button>
<input aria-describedby="hint" />
<span id="hint">At least 8 characters</span>
<div role="alert">Something went wrong</div>        <!-- read out right away -->
<span aria-hidden="true">★</span>                   <!-- skip this -->
```

</details>

<details>
<summary>Tags for search and social previews</summary>

```html
<link rel="icon" href="/favicon.ico" />
<meta name="robots" content="noindex, nofollow" />   <!-- keep out of search -->

<!-- the card shown when someone shares the link -->
<meta property="og:title" content="Page Title" />
<meta property="og:description" content="..." />
<meta property="og:image" content="https://example.com/image.jpg" />
<meta property="og:url" content="https://example.com" />
```

</details>

<details>
<summary>Block and inline</summary>

- **Block** tags stack down the page and fill the width: `<div>`, `<p>`, `<section>`.
- **Inline** tags sit in a line of text: `<span>`, `<a>`, `<strong>`.

That's only the starting look, and CSS can change it. Don't put a `<div>` inside a `<p>`: the browser closes the paragraph early.

</details>

<details>
<summary>Tags with no closing tag</summary>

`<br>`, `<hr>`, `<img>`, `<input>`, `<meta>`, `<link>`, `<source>`, `<col>`, `<area>`, `<embed>`, `<track>` and `<wbr>`.

Both `<br>` and `<br />` are fine in HTML. React needs the slash.

</details>

**Next:** [CSS](./css-quick-reference.md) makes it look good.
