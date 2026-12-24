---
id: tailwind-cheatsheet
title: Tailwind CSS Quick Reference
sidebar_label: Tailwind Cheatsheet
description: "A Tailwind CSS v4 refresher in plain words: how class names work, screen sizes, hover and dark mode, and a list to look things up."
tags: [tailwind, css, styling, frontend, cheatsheet]
---

import { Choose, Compare, Flow, Tiers } from "@site/src/components/Diagrams"
import { FlexFilm } from "@site/src/components/CodeFilms"
import QuickCheck from "@site/src/components/QuickCheck"

Tailwind gives you a class for almost every CSS setting, so you style things right in the HTML instead of switching to a CSS file. This page is for **version 4**.

Looking for one class? Go to [Look It Up](#look-it-up).

<Compare
  caption="The same button, written both ways."
  items={[
    { level: "ok", title: "Plain CSS", text: ".button {\n  padding: 8px 16px;\n  border-radius: 6px;\n  background: green;\n}" },
    { level: "good", title: "Tailwind", text: "<button class=\"\n  px-4 py-2\n  rounded-md\n  bg-green-700\n\">", note: "No names to invent, no second file" },
  ]}
/>

## If You Only Remember Six Things

1. **A class is usually a property and a value:** `p-4`, `text-lg`, `bg-blue-500`.
2. **For spacing, divide pixels by 4.** `p-4` is 16px, and `p-6` is 24px.
3. **Classes without a prefix work on every screen**, and `md:` means "from this width **up**".
4. **Put the situation in front:** `hover:`, `dark:`, `disabled:`.
5. **Use square brackets for anything odd:** `w-[137px]`.
6. **Write class names in full**, because `bg-${color}-500` doesn't work.

## 1. Reading a Class

<div className="lead">

Read it from left to right. The parts with a colon say when it applies, and the rest says what changes.

</div>

<Flow
  caption="md:hover:bg-blue-500/50 in plain words: on wider screens, when hovered, a half see-through blue background."
  steps={[
    { value: "md:", title: "When", note: "Screen size" },
    { value: "hover:", title: "And when", note: "Mouse over it" },
    { value: "bg", title: "What", note: "Background" },
    { value: "blue-500", title: "Value", note: "Colour and shade" },
    { value: "/50", title: "Opacity", note: "50%" },
  ]}
/>

## 2. Spacing and Size

<div className="lead">

The number is a step on one scale, so padding, margin, gap and size all read the same way.

</div>

<div className="stack">

| Class | Means |
|---|---|
| `p-4` | Padding on all sides, 1rem (16px) |
| `px-4` `py-4` | Left and right, or top and bottom |
| `pt-4` `pr-4` `pb-4` `pl-4` | One side |
| `m-4` `mx-auto` `-mt-4` | Margin: the same letters, plus `auto` and negatives |
| `gap-4` | Space between flex or grid items |
| `space-y-4` | Space between stacked children (in flex or grid, use `gap`) |
| `w-64` `h-10` `size-10` | Width, height, or both at once |
| `w-full` `w-1/2` `w-fit` | All of the parent, half, or just enough |
| `max-w-md` `max-w-prose` | Don't grow past this (`prose` is a good width for reading) |
| `min-h-dvh` | At least the full screen height, even on phones |

</div>

In version 4, any whole number works, so `p-13` is fine.

## 3. Flexbox

<div className="lead">

Put `flex` on the parent. `justify-*` moves the items along the line, and `items-*` moves them across it.

</div>

<FlexFilm tailwind />

| You want | Classes |
|---|---|
| Along the main direction | `justify-start` `justify-center` `justify-end` `justify-between` `justify-around` `justify-evenly` |
| Across it | `items-stretch` `items-start` `items-center` `items-end` `items-baseline` |
| A new line when they don't fit | `flex-wrap` |

**On the items:** `flex-1` shares the space equally, `shrink-0` refuses to shrink, and `ml-auto` pushes to the far side.

## 4. Grid

<div className="lead">

Say how many columns you want with `grid-cols-3`, and change the number for wider screens.

</div>

```html
<!-- one column on phones, two from sm, three from lg -->
<div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
  <div class="sm:col-span-2">Takes two columns</div>
  <div>One</div>
</div>
```

`place-items-center` centers everything inside its cell.

## 5. Phones First

<div className="lead">

Style the phone version without a prefix, then add `md:` and the others for wider screens.

</div>

<Tiers
  caption="Each prefix means from this width and up. No prefix means every size."
  tiers={[
    { range: "(none)", title: "Every size", level: "good" },
    { range: "sm:", title: "640px and up", level: "ok" },
    { range: "md:", title: "768px and up", level: "ok" },
    { range: "lg:", title: "1024px and up", level: "ok" },
    { range: "xl:", title: "1280px and up", level: "ok" },
    { range: "2xl:", title: "1536px and up", level: "ok" },
  ]}
/>

```html
<p class="text-sm md:text-base">Grows with the screen</p>
<nav class="hidden md:block">Only from tablets up</nav>
<button class="md:hidden">Menu, only on phones</button>
```

**The common mistake:** `sm:` doesn't mean "on small screens", because it starts at 640px. For phones only, use `max-sm:`.

<details>
<summary>Follow the Parent's Width Instead of the Screen's</summary>

Put `@container` on the parent, then use `@md:` on the children. It's great for cards that appear in both wide and narrow places.

```html
<div class="@container">
  <div class="flex flex-col @md:flex-row">...</div>
</div>
```

</details>

## 6. Hover, Focus and Dark Mode

<div className="lead">

Put the situation in front of the class, as in `hover:bg-blue-700`.

</div>

<div className="stack">

| Prefix | When |
|---|---|
| `hover:` `active:` | Mouse over it, or pressing it |
| `focus-visible:` | Reached with the keyboard |
| `disabled:` `checked:` | The state of a form field |
| `first:` `last:` `odd:` `even:` | Its place in a list |
| `group-hover:` | The **parent** is hovered, which needs `group` on the parent |
| `peer-checked:` | The field **before it** is ticked, which needs `peer` on that field |
| `open:` | An opened `<details>` or `<dialog>` |
| `dark:` | Dark mode |

</div>

```html
<a class="group flex gap-2">
  Read more
  <span class="transition group-hover:translate-x-1">→</span>
</a>

<div class="bg-white dark:bg-gray-900 dark:text-white">...</div>
```

**`dark:` follows the computer's setting** at first. If you want your own button for it, add this to your CSS and put `class="dark"` on `<html>`:

```css
@custom-variant dark (&:where(.dark, .dark *));
```

## 7. Setting It Up

<div className="lead">

In version 4, your settings live in your CSS, inside `@theme`. There's no config file to start with.

</div>

```css
@import "tailwindcss";

@theme {
  --color-brand: #0b7a4b;
  --font-display: "Fraunces";
  --breakpoint-3xl: 120rem;
}
```

- **`--color-brand`** gives you `bg-brand`, `text-brand`, `border-brand` and the rest.
- **`--font-display`** gives you `font-display`.
- **`--breakpoint-3xl`** gives you `3xl:`, from 1920px. Use `rem`, like the built-in sizes.

### Why Names Must Be in Full

Tailwind looks through your files and only keeps the classes it finds, so it has to see each name in full:

<Compare
  caption="It reads your files as plain text, and doesn't run your code."
  items={[
    { level: "bad", title: "Never found", text: "`bg-${color}-500`" },
    { level: "good", title: "Found", text: "const colors = {\n  red: \"bg-red-500\",\n  blue: \"bg-blue-500\",\n}" },
  ]}
/>

<details>
<summary>Every @ Rule</summary>

<div className="stack">

| Rule | What it does |
|---|---|
| `@import "tailwindcss"` | Loads Tailwind |
| `@theme { }` | Your own colours, fonts and sizes |
| `@utility name { }` | Makes your own class, which also works with `hover:` and `md:` |
| `@custom-variant` | Makes your own prefix |
| `@variant dark { }` | Uses a prefix inside normal CSS |
| `@apply px-4 font-bold;` | Uses classes inside normal CSS. Best kept rare |
| `@source "../lib"` | Also looks for classes here. `@source not` skips a folder |
| `@reference "./app.css"` | Lets `@apply` work in a Vue or Svelte file |
| `@plugin "name"` | Loads an add-on |
| `@config "./tailwind.config.js"` | Keeps using an old version 3 config file |

</div>

</details>

## 8. Ready to Copy

<div className="lead">

These are the pieces you'll build most often. Copy one and change the colours and sizes.

</div>

```html
<!-- center anything -->
<div class="grid min-h-dvh place-items-center">...</div>

<!-- card -->
<div class="
  rounded-xl border border-gray-200 bg-white p-6 shadow-sm
">...</div>

<!-- button -->
<button class="
  rounded-md bg-blue-600 px-4 py-2 text-white transition
  hover:bg-blue-700 active:scale-95 disabled:opacity-50
  focus-visible:outline-2 focus-visible:outline-offset-2
  focus-visible:outline-blue-600
">Save</button>

<!-- header that stays at the top -->
<header class="
  sticky top-0 z-50 border-b border-gray-200
  bg-white/80 backdrop-blur-sm
">...</header>

<!-- cut long text with ... -->
<p class="max-w-xs truncate" title="The full text">
  The full text
</p>

<!-- heading that grows smoothly with the screen -->
<h1 class="text-[clamp(1.75rem,5vw,3rem)]">Hello</h1>
```

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "How many pixels is p-6?", answer: "24, because every step is 4 pixels." },
    { ask: "What does md:hidden do?", answer: "Hides it from 768px and up. It still shows on phones." },
    { ask: "Why doesn't bg-${color}-500 work?", answer: "Tailwind reads your files as text and needs to see the whole class name." },
    { ask: "How do you make an arrow move when its whole card is hovered?", answer: "Put group on the card, and inline-block group-hover:translate-x-1 on the arrow. (Plain inline text can't be moved.)" },
    { ask: "Where do your own colours go in version 4?", answer: "In your CSS, inside @theme: --color-brand." },
  ]}
/>

## Look It Up

<details>
<summary>Text</summary>

| You want | Classes |
|---|---|
| Size | `text-xs` `text-sm` `text-base` `text-lg` `text-xl` `text-2xl` up to `text-9xl` |
| Size and line height | `text-lg/7` |
| Weight | `font-light` `font-normal` `font-medium` `font-semibold` `font-bold` |
| Line height | `leading-none` `leading-tight` `leading-normal` `leading-relaxed` |
| Letter spacing | `tracking-tight` `tracking-normal` `tracking-wide` |
| Position | `text-left` `text-center` `text-right` |
| Style | `italic` `underline` `no-underline` `line-through` `uppercase` `capitalize` |
| Cut off | `truncate` (one line) `line-clamp-3` (three lines) |
| Wrapping | `text-balance` (even lines) `whitespace-nowrap` `break-words` `break-all` |

</details>

<details>
<summary>Colours</summary>

The pattern is property, colour, shade: `text-red-600`. Shades go from `50` (lightest) to `950` (darkest). Add `/50` for half see-through.

| Class starts with | Colours the |
|---|---|
| `text-` `bg-` `border-` | Text, background, border |
| `ring-` `outline-` | Rings and outlines |
| `divide-` | Lines between children |
| `decoration-` | Underline |
| `accent-` | Checkboxes, radio buttons and sliders |
| `caret-` | Typing cursor |
| `fill-` `stroke-` | Icons (SVG) |

**Greys:** slate, gray, zinc, neutral, stone.
**Colours:** red, orange, amber, yellow, lime, green, emerald, teal, cyan, sky, blue, indigo, violet, purple, fuchsia, pink, rose.

**A gradient:** `bg-linear-to-r from-pink-500 via-red-500 to-yellow-500`

</details>

<details>
<summary>Borders, Shadows and Effects</summary>

| You want | Classes |
|---|---|
| Border | `border` `border-2` `border-t` `border-dashed` |
| Lines between children | `divide-y` `divide-x` |
| Round corners | `rounded-sm` `rounded-md` `rounded-lg` `rounded-xl` `rounded-full` `rounded-t-lg` |
| Shadow | `shadow-xs` `shadow-sm` `shadow-md` `shadow-lg` `shadow-xl` `inset-shadow-sm` `shadow-none` |
| See-through | `opacity-50` |
| Filters | `blur-sm` `brightness-110` `contrast-125` `grayscale` `saturate-150` |
| Blur what's behind | `backdrop-blur-sm` |
| Background image | `bg-cover` `bg-contain` `bg-center` `bg-no-repeat` `bg-fixed` |
| Blend | `mix-blend-multiply` `bg-blend-overlay` |

</details>

<details>
<summary>Layout and Position</summary>

| You want | Classes |
|---|---|
| Kind of box | `block` `inline-block` `flex` `grid` `hidden` |
| Position | `relative` `absolute` `fixed` `sticky` |
| Edges | `top-0` `right-0` `inset-0` (all sides) `inset-x-0` |
| On top | `z-10` `z-50` |
| Too much content | `overflow-hidden` `overflow-x-auto` |
| Images | `object-cover` (fill and crop) `object-contain` (fit it all) |
| Grid | `col-span-2` `col-start-2` `row-span-2` `grid-rows-3` `grid-flow-col` |
| Flex | `flex-col` `flex-wrap` `grow` `shrink-0` `order-first` `self-end` |

</details>

<details>
<summary>Movement and the Mouse</summary>

| You want | Classes |
|---|---|
| Smooth changes | `transition` `transition-colors` `duration-300` `ease-out` `delay-150` |
| Ready animations | `animate-spin` `animate-ping` `animate-pulse` `animate-bounce` |
| Move, turn, resize | `translate-x-4` `-translate-y-2` `rotate-45` `scale-105` `skew-x-6` `origin-top-left` |
| Less movement | `motion-reduce:animate-none` |
| Cursor | `cursor-pointer` `cursor-not-allowed` |
| Text selection | `select-none` `select-all` |
| Ignore the mouse | `pointer-events-none` |

Buttons no longer show the hand cursor by themselves in version 4. Add `cursor-pointer` if you want it.

</details>

<details>
<summary>Odd Values and Odd Parts</summary>

```html
<!-- odd values. An underscore means a space -->
<div class="grid grid-cols-[200px_1fr] bg-[#1da1f2]">...</div>
<div class="absolute top-[calc(100%-2rem)]">...</div>

<!-- every link inside -->
<div class="[&_a]:text-blue-600">...</div>

<!-- the button of a file field -->
<input
  type="file"
  class="file:rounded-full file:border-0 file:bg-violet-50"
/>

<!-- other parts -->
<p class="selection:bg-pink-300">Select some of this</p>
<input class="placeholder:text-gray-400 caret-pink-500" />
<input type="checkbox" class="accent-pink-500" />
```

</details>

<details>
<summary>Coming from Version 3?</summary>

Run `npx @tailwindcss/upgrade` to change most of these for you.

| Version 3 | Version 4 |
|---|---|
| `@tailwind base;` and the others | `@import "tailwindcss";` |
| `tailwind.config.js` | `@theme` in your CSS |
| `shadow-sm`, `shadow` | `shadow-xs`, `shadow-sm` |
| `rounded-sm`, `rounded` | `rounded-xs`, `rounded-sm` |
| `blur-sm`, `blur` | `blur-xs`, `blur-sm` |
| `outline-none` | `outline-hidden` |
| `ring` | `ring-3` |
| `bg-gradient-to-r` | `bg-linear-to-r` |
| `bg-opacity-50` | `bg-black/50` |
| `flex-shrink-0`, `flex-grow` | `shrink-0`, `grow` |

`border` used to be light grey. Now it takes the text colour, so add your own, such as `border-gray-200`.

</details>

**Can't find it?** The search on the [Tailwind docs](https://tailwindcss.com/docs) is the fastest way.
