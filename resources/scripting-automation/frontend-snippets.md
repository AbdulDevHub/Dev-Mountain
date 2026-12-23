---
title: Frontend Snippets
description: Small bits of CSS and HTML to copy - frosted glass, snap scrolling and placeholder pictures - with live demos.
tags: [frontend, snippets, html, css, ui]
---

import { GlassDemo, SnapDemo } from "@site/src/components/Playground"

Small effects to copy into a project. Change the settings, see the result, and take the code.

## Frosted Glass

A see-through card that blurs whatever is behind it.

<GlassDemo />

- **It needs something behind it.** On a plain background, glass looks like nothing.
- **Check that you can read the text.** More tint makes it easier.
- **Use it on one or two things**, such as a menu or a pop-up. Lots of blur slows down weak phones.

## Snap Scrolling

The page clicks into place as you scroll, like slides.

<SnapDemo />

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

- **Try `proximity` first.** `mandatory` can make it hard to read a section that's taller than the screen.
- **`scroll-margin-top`** stops a fixed header from covering the top of each section.

From [Learn CSS Scroll Snap in 6 Minutes](https://www.youtube.com/watch?v=ytl6TrroGis).

## Placeholder Pictures

Stand-ins while you build. The address says what you get:

| Use | Address |
| --- | --- |
| A person's face | `https://randomuser.me/api/portraits/women/4.jpg` |
| A photo, 600 by 400 | `https://picsum.photos/600/400` |
| The same photo each time | `https://picsum.photos/seed/anything/600/400` |
| A grey box with its size | `https://placehold.co/600x400` |

```html
<img src="https://randomuser.me/api/portraits/women/4.jpg" alt="" width="128" height="128" />
```

For faces, use `men` or `women` and a number from 0 to 99.

**Swap them out before you launch.** These sites can go down, and the faces are real people.
