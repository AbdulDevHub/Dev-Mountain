---
id: css-quick-reference
title: CSS Quick Reference
sidebar_label: CSS Quick Reference
description: "A CSS refresher in plain words: the box model, flexbox, grid, positioning, which rule wins, and fixes for common headaches."
tags: [css, styling, frontend, cheatsheet, reference]
---

import { Nest, Choose, Compare, Cells } from "@site/src/components/Diagrams"
import { FlexFilm } from "@site/src/components/CodeFilms"
import QuickCheck from "@site/src/components/QuickCheck"

CSS decides how a page looks. Each rule says **which things** to style, and **how**.

Something not working? Go to [Why Isn't It Working?](#10-why-isnt-it-working)

```css
.card {            /* which things: anything with class="card" */
  padding: 16px;   /* how */
}
```

## If You Only Remember Six Things

1. **Everything is a box:** content, then padding, then border, then margin.
2. **Put `box-sizing: border-box` on everything**, so that a width of 200px really is 200px.
3. **Flexbox is for one direction**, and grid is for rows and columns together.
4. **`justify` moves things along the line**, and `align` moves them across it.
5. **The more specific rule wins,** even if it comes earlier.
6. **Use `rem` for text sizes,** so they follow the reader's own settings.

## 1. Everything Is a Box

<div className="lead">

Every element is a box with four layers. From the inside out, they are the content, the padding, the border and the margin.

</div>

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
/* put this in every project */
*, *::before, *::after { box-sizing: border-box; }
```

You can set all four sides at once. Padding works the same way:

<div className="stack">

| Write | Sides |
| --- | --- |
| `margin: 10px` | All four |
| `margin: 10px 20px` | Top and bottom, then left and right |
| `margin: 1px 2px 3px 4px` | Clockwise: top, right, bottom, left |

</div>

## 2. Flexbox: Things in a Line

<div className="lead">

Flexbox puts things in a line. `justify-content` moves them along the line, and `align-items` moves them across it.

</div>

<FlexFilm />

<div className="stack">

| Setting | Values |
|---|---|
| `justify-content` | `flex-start`, `center`, `flex-end`, `space-between` (ends touch the edges), `space-around`, `space-evenly` |
| `align-items` | `stretch` (the default), `flex-start`, `center`, `flex-end`, `baseline` (lines up the text) |

</div>

**Too many to fit?** Put `flex-wrap: wrap` on the parent to start a new line. Without it, the boxes squeeze together or spill out.

### Settings for the Boxes Inside

<div className="stack">

| The box should | Write |
| --- | --- |
| Share the space equally | `flex: 1` |
| Stay at 200px, without growing or shrinking | `flex: 0 0 200px` |
| Line up differently from the others | `align-self: flex-end` |
| Go to the far side | `margin-left: auto` |

</div>

<details>
<summary>What flex: 1 1 auto Means, and Other Settings</summary>

<div className="stack">

| Part | Question it answers | Default |
|---|---|---|
| `flex-grow` | How much of the spare room do I take? | `0` |
| `flex-shrink` | How much do I give up when it's tight? | `1` |
| `flex-basis` | What size do I start at? | `auto` |

</div>

- `order: 2` moves an item on screen only, so keyboards and screen readers still follow the HTML.
- `align-content` spaces out the lines when items wrap.
- `row-reverse` and `column-reverse` flip the direction.
- **Text won't shrink?** Add `min-width: 0` to the item.

</details>

## 3. Grid: Rows and Columns

<div className="lead">

Grid handles rows and columns together. You say how many columns you want, and the items fill them in.

</div>

<Cells
  caption="grid-template-columns: 1fr 2fr 1fr. One fr is one share of the free space, so the middle gets twice as much."
  rows={[{ label: "4 shares", cells: ["1fr", "2fr", "2fr", "1fr"], on: [1, 2] }]}
/>

```css
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);  /* 3 equal columns */
  gap: 16px;
}

.wide { grid-column: span 2; }   /* take two columns */
.full { grid-column: 1 / -1; }   /* the whole row */
```

**The most useful line in grid** fits as many cards in a row as it can, and gives each at least 200px. You don't need separate rules for phones:

```css
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}
```

<details>
<summary>Draw the Layout with Names</summary>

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

<div className="lead">

It depends on what you're centering. For most boxes, the shortest way is two lines of grid on the parent.

</div>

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

<div className="lead">

Most things don't need a position. When you want something in the corner of a box, put `relative` on the box and `absolute` on the thing.

</div>

<div className="stack">

| Value | In plain words |
|---|---|
| `static` | Normal, and the default |
| `relative` | Nudged from its normal spot, and an anchor for `absolute` children |
| `absolute` | Lifted out of the page, placed from the nearest positioned parent |
| `fixed` | Stuck to the screen |
| `sticky` | Scrolls normally, then sticks at the edge you choose |

</div>

```css
/* a badge in the corner of a card */
.card  { position: relative; }
.badge { position: absolute; top: 8px; right: 8px; }

/* a menu that stays at the top. sticky needs an edge */
.menu { position: sticky; top: 0; }
```

- **What's on top?** The one with the higher `z-index`. It needs a `position` other than `static`, or a flex or grid parent.
- **Hiding things:** `display: none` removes something and closes the gap, while `visibility: hidden` leaves an empty space.

## 6. Which Rule Wins?

<div className="lead">

The more specific rule wins, wherever it is in the file. If two are equally specific, the later one wins.

</div>

<Choose
  caption="Strongest first."
  rows={[
    { when: "!important", pick: "Beats everything", why: "Avoid it, or you'll end up fighting yourself" },
    { when: "style=\"...\" in the HTML", pick: "Very strong" },
    { when: "#menu", pick: "Strong", why: "One id beats any number of classes" },
    { when: ".card, :hover, [type=\"text\"]", pick: "Medium", why: "Use classes for nearly everything" },
    { when: "p, h1, ::before", pick: "Weak" },
  ]}
/>

### Picking Things

<div className="stack">

| To style | Write |
| --- | --- |
| Any `p` inside a card | `.card p` |
| Only its direct children | `.card > p` |
| The `p` right after an `h2` | `h2 + p` |
| Every `p` after an `h2`, with the same parent | `h2 ~ p` |
| Links and buttons | `a, button` |
| The first, last, second or every odd child | `:first-child`, `:last-child`, `:nth-child(2)`, `:nth-child(odd)` |
| Everything except | `:not(.off)` |
| Cards with an image in them | `.card:has(img)` |
| Something being used | `:hover`, `:focus-visible`, `:active` |
| A link you've visited, or a field's state | `:visited`, `:disabled`, `:checked` |

</div>

<details>
<summary>By Attribute, and Parts of an Element</summary>

| To style | Write |
| --- | --- |
| Exactly this value | `[type="text"]` |
| Starts with | `[href^="https"]` |
| Ends with | `[href$=".pdf"]` |
| Contains | `[href*="docs"]` |
| Something added before the content | `::before { content: "→ "; }` |
| The example text in a field | `::placeholder` |
| Text someone has selected | `::selection` |

</details>

**Keep a visible focus style.** Keyboard users can't tell where they are without it, and `:focus-visible` shows it to them.

<details>
<summary>Rules Inside Rules (Nesting)</summary>

You used to need Sass for this. All major browsers have understood it since the end of 2023.

```css
.card {
  padding: 1rem;

  .title { font-weight: 600; }              /* .card .title */
  &:hover { box-shadow: 0 2px 8px #0002; }  /* .card:hover */
}
```

`&` means "the thing I'm inside". You need it when there's no space, as in `.card:hover`.

</details>

## 7. Sizes, Colours and Text

<div className="lead">

Use `rem` for text and spacing, so the page follows the reader's own text size.

</div>

<div className="stack">

| Unit | Means | Good for |
|---|---|---|
| `rem` | The page's base text size, usually 16px | Text and spacing |
| `em` | This element's own text size | Padding that grows with the text |
| `px` | A fixed size | Borders |
| `%` | A share of the parent | Widths |
| `vw`, `vh` | 1% of the screen's width or height | Full-screen sections |
| `dvh` | Like `vh`, but allows for a phone's address bar | Full height on phones |
| `ch` | The width of a "0" | `max-width: 65ch` for easy reading |

</div>

### Colours and Backgrounds

<div className="stack">

| You want | Write |
| --- | --- |
| A plain colour | `#ff0000` |
| Half see-through | `rgb(255 0 0 / 0.5)` |
| Hue, strength and lightness | `hsl(0 100% 50%)` |
| A border: width, style, colour | `border: 1px solid #333` |
| A picture that fills the box | `background: url(bg.png) center / cover` |

</div>

### Text

<div className="stack">

| You want | Write |
| --- | --- |
| Bold, where 400 is normal | `font-weight: 700` |
| Room between the lines | `line-height: 1.5`, without a unit so it follows the text size |
| Text that grows with the screen | `font-size: clamp(1.5rem, 5vw, 3rem)`: smallest, preferred, largest |
| An underline, or none | `text-decoration: underline`, or `none` |
| Capitals | `text-transform: uppercase` |
| Room between the letters | `letter-spacing: 0.05em` |
| Everything in one line | `font: italic bold 16px/1.5 Arial, sans-serif` |

</div>

**To cut long text with "..."**, you need all three of these:

```css
overflow: hidden;
white-space: nowrap;
text-overflow: ellipsis;
```

### Variables

```css
:root { --brand: #0b7a4b; }
.button { background: var(--brand); }
```

Change the variable, and everything that uses it updates. That's how dark mode is usually done.

## 8. Phones and Dark Mode

<div className="lead">

Write the phone version first, then add to it for wider screens.

</div>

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

<div className="lead">

A **transition** glides from one look to another, such as when you hover. An **animation** plays by itself.

</div>

```css
/* what changes, how long it takes, what it feels like */
.button { transition: transform 0.2s ease; }
.button:hover { transform: translateY(-2px) scale(1.02); }

/* animation: plays by itself */
@keyframes fade-in { from { opacity: 0; } }
.box { animation: fade-in 0.5s ease-out; }  /* or add infinite */

/* some people feel sick from movement */
@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}
```

**Move `transform` and `opacity`** where you can, because they stay smooth, while `width` or `top` make the browser lay out the page again.

## 10. Why Isn't It Working?

<div className="lead">

It's usually one of these, and most have a one-line fix.

</div>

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

Try to answer each one from memory before you look.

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
