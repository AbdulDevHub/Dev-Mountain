---
title: Frontend Snippets
description: Small bits of CSS and HTML to copy - frosted glass, snap scrolling and placeholder pictures.
tags: [frontend, snippets, html, css, ui]
---

import { GlassSample } from "@site/src/components/CodeFilms"

Small effects to copy into a project. Each one says what you get, then gives the code.

## Frosted Glass

<div className="lead">

A see-through card that blurs whatever is behind it.

</div>

<GlassSample />

```css
.glass {
  background: rgb(255 255 255 / 25%);
  -webkit-backdrop-filter: blur(10px); /* older iPhones and Macs */
  backdrop-filter: blur(10px);
  border: 1px solid rgb(255 255 255 / 40%);
  border-radius: 20px;
  box-shadow: 0 8px 32px rgb(0 0 0 / 25%);
}
```

| Change | To get |
| --- | --- |
| `blur(10px)` | A higher number hides more of what's behind |
| `25%` in the background | A higher number is whiter, and easier to read on |


- **It needs something behind it.** On a plain background, glass looks like nothing.
- **Check that you can read the text.** More tint makes it easier.
- **Use it on one or two things**, such as a menu or a pop-up. Lots of blur slows down weak phones.

## Snap Scrolling

<div className="lead">

The page clicks into place as you scroll, like slides.

</div>

```css
html {
  scroll-snap-type: y proximity;
}

section {
  min-height: 100vh;
  scroll-snap-align: start;
  scroll-margin-top: 60px; /* the height of a header that stays on top */
}
```

| Value | What it does |
| --- | --- |
| `y proximity` | Clicks into place only when you stop near a section. **Try this first** |
| `y mandatory` | Always lands on a section, which makes a tall one hard to read |
| `none` | Stops wherever you let go |

**`scroll-margin-top`** stops a fixed header from covering the top of each section.

From [Learn CSS Scroll Snap in 6 Minutes](https://www.youtube.com/watch?v=ytl6TrroGis).

## Placeholder Pictures

<div className="lead">

These sites give you a picture to use while you build. The address says what you get.

</div>

<div className="stack">

| Use | Address |
| --- | --- |
| A person's face | `https://randomuser.me/api/portraits/women/4.jpg` |
| A photo, 600 by 400 | `https://picsum.photos/600/400` |
| The same photo each time | `https://picsum.photos/seed/anything/600/400` |
| A grey box with its size | `https://placehold.co/600x400` |

</div>

```html
<img src="https://randomuser.me/api/portraits/women/4.jpg" alt="" width="128" height="128" />
```

For faces, use `men` or `women` and a number from 0 to 99.

**Swap them out before you launch.** These sites can go down, and the faces are real people.
