---
id: css-quick-reference
title: CSS Quick Reference
sidebar_label: CSS Quick Reference
description: "A CSS refresher in plain words: the box model, a flexbox playground, grid, positioning, which rule wins, and fixes for common headaches."
tags: [css, styling, frontend, cheatsheet, reference]
---

import { Nest, Choose, Compare, Cells } from "@site/src/components/Diagrams"
import { FlexPlayground } from "@site/src/components/Playground"
import QuickCheck from "@site/src/components/QuickCheck"

CSS decides how a page looks. Each rule says **which things** to style, and **how**.

```css
.card {              /* which things: anything with class="card" */
  padding: 16px;     /* how */
}
```

## If You Only Remember Six Things

1. **Everything is a box:** content, then padding, then border, then margin.
2. **Put `box-sizing: border-box` on everything.** Then a width of 200px really is 200px.
3. **Flexbox is for one direction, grid is for rows and columns.**
4. **`justify` works along the main direction, `align` works across it.**
5. **The more specific rule wins,** even if it comes earlier.
6. **Use `rem` for text sizes,** so they follow the reader's own settings.

## 1. Everything Is a Box

<Nest
  caption="Padding is inside the border and gets the background colour. Margin is outside and is always see-through."
  boxes={[
    { label: "margin", note: "space between this box and others", inside: [
      { label: "border", note: "the line around it", inside: [
        { label: "padding", note: "space inside the line", inside: [
          { label: "content", note: "your text or image", on: true },
        ] },
      ] },
    ] },
  ]}
/>

<Compare
  caption="Both have width: 200px, padding: 10px and border: 1px."
  items={[
    { level: "bad", title: "content-box, the default", text: "200 + 20 + 2\n= 222px wide", note: "Padding and border are added on top" },
    { level: "good", title: "border-box", text: "200px wide", note: "Padding and border fit inside" },
  ]}
/>

```css
*, *::before, *::after { box-sizing: border-box; }   /* put this in every project */

margin: 10px;                  /* all sides */
margin: 10px 20px;             /* top and bottom, left and right */
margin: 10px 20px 30px 40px;   /* clockwise: top, right, bottom, left */
```

## 2. Flexbox: Things in a Line

Change a setting and watch the boxes move. Try `flex-direction: column` and see justify and align swap jobs.

<FlexPlayground />

| Setting | Values |
|---|---|
| `justify-content` | `flex-start`, `center`, `flex-end`, `space-between` (ends touch the edges), `space-around`, `space-evenly` |
| `align-items` | `stretch` (the default), `flex-start`, `center`, `flex-end`, `baseline` (lines up the text) |

**Too many to fit?** `flex-wrap: wrap` on the parent starts a new line. Without it, the boxes squeeze together or spill out.

**On the boxes inside:**

```css
.item { flex: 1; }              /* share the space equally */
.item { flex: 0 0 200px; }      /* always 200px: don't grow, don't shrink */
.item { align-self: flex-end; } /* line up differently from the others */
.item { margin-left: auto; }    /* push this one to the far side */
```

<details>
<summary>What flex: 1 1 auto means, and other settings</summary>

| Part | Question it answers | Default |
|---|---|---|
| `flex-grow` | How much of the spare room do I take? | `0` |
| `flex-shrink` | How much do I give up when it's tight? | `1` |
| `flex-basis` | What size do I start at? | `auto` |

- `order: 2` moves an item on screen only. Keyboards and screen readers still follow the HTML.
- `align-content` spaces out the lines when items wrap.
- `row-reverse` and `column-reverse` flip the direction.
- **Text won't shrink?** Add `min-width: 0` to the item.

</details>

## 3. Grid: Rows and Columns

<Cells
  caption="grid-template-columns: 1fr 2fr 1fr. One fr is one share of the free space, so the middle gets twice as much."
  rows={[{ label: "4 shares", cells: ["1fr", "2fr", "2fr", "1fr"], on: [1, 2] }]}
/>

```css
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);   /* three equal columns */
  gap: 16px;
}

/* as many cards as fit, at least 200px each. No media query needed. */
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.wide { grid-column: span 2; }             /* take two columns */
.full { grid-column: 1 / -1; }             /* first line to last: the whole row */
```

<details>
<summary>Draw the layout with names</summary>

```css
.page {
  display: grid;
  grid-template-columns: 200px 1fr;
  grid-template-rows: auto 1fr auto;
  grid-template-areas:
    "header  header"
    "sidebar content"
    "footer  footer";
}
.page > header { grid-area: header; }
```

`justify-items` and `align-items` place things inside their cells. `justify-content` moves the whole grid.

</details>

## 4. How Do I Center It?

<Choose
  caption="Center what?"
  rows={[
    { when: "Text", pick: "text-align: center" },
    { when: "A box, left to right", pick: "margin-inline: auto", why: "The box needs a width or max-width" },
    { when: "Anything, both ways", pick: "display: grid; place-items: center", why: "On the parent, which needs a height" },
    { when: "On top of something else", pick: "position: absolute; inset: 0; margin: auto", why: "Give the box a width and a height" },
  ]}
/>

## 5. Position

| Value | In plain words |
|---|---|
| `static` | Normal. The default |
| `relative` | Nudged from its normal spot. Also an anchor for `absolute` children |
| `absolute` | Lifted out of the page, placed from the nearest positioned parent |
| `fixed` | Stuck to the screen |
| `sticky` | Scrolls normally, then sticks at the edge you choose |

```css
.card  { position: relative; }                       /* the anchor */
.badge { position: absolute; top: 8px; right: 8px; } /* the card's corner */
.menu  { position: sticky; top: 0; }                 /* sticky needs an edge */
```

**`z-index`** decides what's on top. It needs a `position` other than `static`, or a flex or grid parent.

**Hiding things:** `display: none` removes it and closes the gap. `visibility: hidden` leaves an empty space.

## 6. Which Rule Wins?

<Choose
  caption="Strongest first. If two rules are equally strong, the later one wins."
  rows={[
    { when: "!important", pick: "Beats everything", why: "Avoid it. You'll end up fighting yourself" },
    { when: "style=\"...\" in the HTML", pick: "Very strong" },
    { when: "#menu", pick: "Strong", why: "One id beats any number of classes" },
    { when: ".card, :hover, [type=\"text\"]", pick: "Medium", why: "Use classes for nearly everything" },
    { when: "p, h1, ::before", pick: "Weak" },
  ]}
/>

### Picking Things

```css
.card p        /* any p inside a card */
.card > p      /* only direct children */
h2 + p         /* the p right after an h2 */
h2 ~ p         /* every p after an h2, same parent */
a, button      /* both */

[type="text"]     [href^="https"]    [href$=".pdf"]    [href*="docs"]
/* exactly         starts with        ends with         contains */

:hover   :focus-visible   :active   :visited   :disabled   :checked
:first-child   :last-child   :nth-child(2)   :nth-child(odd)
:not(.off)     /* everything except */
:has(img)      /* .card:has(img): cards with an image in them */

::before { content: "→ "; }     /* add something before the content */
::placeholder   ::selection
```

**Keep a visible focus style.** `:focus-visible` shows it for keyboard users, who can't tell where they are without it.

<details>
<summary>Rules inside rules (nesting)</summary>

You used to need Sass for this. All major browsers have understood it since the end of 2023.

```css
.card {
  padding: 1rem;

  .title { font-weight: 600; }        /* .card .title */
  &:hover { box-shadow: 0 2px 8px #0002; }   /* .card:hover */
}
```

`&` means "the thing I'm inside". You need it when there's no space, as in `.card:hover`.

</details>

## 7. Sizes, Colours and Text

| Unit | Means | Good for |
|---|---|---|
| `rem` | The page's base text size, usually 16px | Text and spacing |
| `em` | This element's own text size | Padding that grows with the text |
| `px` | A fixed size | Borders |
| `%` | A share of the parent | Widths |
| `vw`, `vh` | 1% of the screen's width or height | Full-screen sections |
| `dvh` | Like `vh`, but allows for a phone's address bar | Full height on phones |
| `ch` | The width of a "0" | `max-width: 65ch` for easy reading |

```css
color: #ff0000;
color: rgb(255 0 0 / 0.5);      /* half see-through */
color: hsl(0 100% 50%);         /* hue, strength, lightness */

border: 1px solid #333;         /* width, style, colour */
background: #fff url(bg.png) no-repeat center / cover;   /* colour, image, repeat, position / size */

font-weight: 700;               /* 400 is normal, 700 is bold */
text-decoration: underline;     /* or none */
font: italic bold 16px/1.5 Arial, sans-serif;   /* style, weight, size/line height, font */
line-height: 1.5;               /* no unit, so it follows the text size */
letter-spacing: 0.05em;
text-transform: uppercase;
font-size: clamp(1.5rem, 5vw, 3rem);   /* smallest, preferred, largest */

/* cut long text with ... (needs all three) */
overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
```

### Variables

```css
:root { --brand: #0b7a4b; }
.button { background: var(--brand); }
```

Change the variable, and everything that uses it updates. That's how dark mode is usually done.

## 8. Phones and Dark Mode

Write the phone version first, then add to it for wider screens.

```css
.cards { display: grid; gap: 16px; }

@media (min-width: 768px) {
  .cards { grid-template-columns: 1fr 1fr; }
}

@media (prefers-color-scheme: dark) {
  body { background: #111; color: #eee; }
}
```

## 9. Movement

```css
/* transition: glide from one look to another */
.button { transition: transform 0.2s ease; }     /* what, how long, what feel */
.button:hover { transform: translateY(-2px) scale(1.02); }

/* animation: plays by itself */
@keyframes fade-in { from { opacity: 0; } }
.box { animation: fade-in 0.5s ease-out; }       /* add "infinite" to repeat */

/* some people feel sick from movement */
@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}
```

**Move `transform` and `opacity`** where you can. They stay smooth, while `width` or `top` make the browser lay out the page again.

## 10. Why Isn't It Working?

<Choose
  caption="Match the symptom."
  rows={[
    { when: "height: 100% does nothing", pick: "Give the parent a height" },
    { when: "z-index does nothing", pick: "Add position: relative" },
    { when: "Width does nothing on a span", pick: "display: inline-block" },
    { when: "Two margins don't add up", pick: "They merge into the larger one", why: "Only up and down. Use gap in flex or grid" },
    { when: "My rule is ignored", pick: "A more specific rule is winning", why: "Check the crossed-out lines in DevTools" },
    { when: "sticky doesn't stick", pick: "Set top, and check parents for overflow" },
    { when: "A dropdown gets cut off", pick: "A parent has overflow: hidden" },
  ]}
/>

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "What are the four layers of a box, from the inside out?", answer: "Content, padding, border, margin." },
    { ask: "In a flex row, which one moves items up and down?", answer: "align-items. In a column, it moves them left and right." },
    { ask: "Flexbox or grid for a gallery of cards?", answer: "Grid. It handles rows and columns together: repeat(auto-fit, minmax(200px, 1fr))." },
    { ask: ".card p and #intro both match the same paragraph. Which wins?", answer: "#intro. An id beats any number of classes and tags." },
    { ask: "An absolute badge flies off to the corner of the page. What's missing?", answer: "position: relative on the parent you want it placed from." },
  ]}
/>

**Next:** [Tailwind](./tailwind-cheatsheet.md) writes the same CSS as short class names, and [Sass](./sass-cheatsheet.md) adds loops and reusable pieces.
