---
id: sass-cheatsheet
title: Sass Cheat Sheet
sidebar_label: Sass Cheat Sheet
description: "A Sass refresher in plain words: variables, nesting, mixins, modules and loops, and when plain CSS is enough."
tags: [css, sass, scss, preprocessor]
---

import { Choose, Compare, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Sass is CSS with shortcuts: reusable pieces, loops and sums. Browsers can't read it, so a tool turns it into normal CSS first.

<Flow
  caption="By the time a browser sees it, all the Sass is gone."
  steps={[
    { title: "styles.scss", note: "What you write" },
    { value: "sass", title: "Convert", note: "Vite and Next.js do it for you" },
    { title: "styles.css", note: "What the browser gets" },
  ]}
/>

## If You Only Remember Five Things

1. **Use `.scss` files.** Any normal CSS works in them.
2. **`&` means "the thing I'm inside of".**
3. **`@mixin` is a reusable block of styles.** `@include` drops it in.
4. **`@use` brings in another file.** The old `@import` is going away.
5. **Sass variables are fixed before the page loads.** For dark mode, use CSS variables.

## 1. Do I Still Need Sass?

CSS has learned some of its tricks, so plain CSS is often enough.

<Choose
  caption="Reach for Sass when you'd otherwise be copying and pasting."
  rows={[
    { when: "Variables", pick: "Plain CSS", why: "--brand and var(--brand)" },
    { when: "Rules inside rules", pick: "Plain CSS", why: "Nesting works in today's browsers" },
    { when: "Reusable blocks with options", pick: "Sass", why: "@mixin" },
    { when: "Making many classes with a loop", pick: "Sass", why: "@each, @for" },
  ]}
/>

## 2. Variables and Nesting

<Compare
  caption="What you write, and what the browser gets."
  items={[
    { level: "ok", title: "Sass", text: "$brand: #0b7a4b;\n\n.card {\n  color: $brand;\n\n  .title { font-weight: 700; }\n  &:hover { opacity: 0.9; }\n  &.is-active { color: red; }\n}" },
    { level: "good", title: "CSS", text: ".card { color: #0b7a4b; }\n\n.card .title { font-weight: 700; }\n.card:hover { opacity: 0.9; }\n.card.is-active { color: red; }" },
  ]}
/>

- **`&` matters.** `&:hover` is the card being hovered. Without the `&`, it means anything hovered inside the card.
- **`&__title`** makes `.card__title`, which is handy for BEM, a way of naming classes `block__part`. Plain CSS nesting can't do this.
- **Stay within three levels.** Deeper rules get too specific and are hard to override.
- **A variable made inside `{ }`** only exists there.

## 3. Mixins: Reusable Blocks

```scss
@mixin flex-center($direction: row) {     // row, unless you say otherwise
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: $direction;
}

.header { @include flex-center; }
.modal  { @include flex-center(column); }
```

**`@content`** lets you pass in your own styles. The classic use is screen sizes:

```scss
@use "sass:map";

$breakpoints: (sm: 576px, md: 768px, lg: 992px);   // a map: names and values

@mixin from($name) {
  @media (min-width: map.get($breakpoints, $name)) {
    @content;
  }
}

.sidebar {
  display: none;
  @include from(md) { display: block; }
}
```

### Mixin, Function or Extend?

<Choose
  caption="When in doubt, use a mixin."
  rows={[
    { when: "Reuse a block of styles", pick: "@mixin" },
    { when: "Work out one value", pick: "@function" },
    { when: "Share a small, fixed base", pick: "@extend", why: "Joins the selectors together, which can get messy" },
  ]}
/>

```scss
@use "sass:math";

@function rem($px) {
  @return math.div($px, 16px) * 1rem;
}

.title { font-size: rem(24px); }     // 1.5rem

%button-base {                       // % means: only output this if someone extends it
  padding: 0.5rem 1rem;
  border-radius: 4px;
}

.btn-primary { @extend %button-base; background: green; }
```

## 4. Splitting Into Files

```text
styles/
  _variables.scss    the _ means "don't make a CSS file from this one"
  _mixins.scss
  main.scss
```

```scss
// _variables.scss
$brand: #0b7a4b;
$radius: 4px;
```

```scss
// main.scss
@use "variables" as v;      // no _ and no .scss

.button {
  background: v.$brand;     // v. says where it came from
  border-radius: v.$radius;
}
```

- `@use` lines go at the top of the file.
- Each file is loaded once, however many times you use it.
- `@use "variables" as *` skips the `v.` part.
- Two files can't `@use` each other.

<details>
<summary>One file that hands out all the others</summary>

`@forward` passes a file along, so others need a single `@use`.

```scss
// styles/_index.scss
@forward "variables";
@forward "mixins";
```

```scss
// anywhere else
@use "styles" as s;     // finds styles/_index.scss
```

</details>

## 5. Loops and Choices

```scss
$sizes: (small: 8px, medium: 16px, large: 24px);

@each $name, $size in $sizes {
  .p-#{$name} { padding: $size; }       // #{ } drops a value into a name
}
// .p-small { padding: 8px; }  .p-medium { padding: 16px; }  .p-large { padding: 24px; }

@for $i from 1 through 3 {
  .m-#{$i} { margin: $i * 4px; }        // .m-1, .m-2, .m-3
}

@mixin theme($mode) {
  @if $mode == dark {
    background: #111;
  } @else {
    background: #fff;
  }
}
```

There's also `@while`, but `@each` and `@for` cover nearly everything. Combine tests with `and`, `or` and `not`.

## 6. Sums, Colours and Other Helpers

```scss
@use "sass:math";
@use "sass:color";

.box {
  width: 100px + 20px;                              // 120px
  width: math.div(100%, 3);                         // not 100% / 3
  height: calc(100% - 20px);                        // different units need calc()
  background: color.scale(#3498db, $lightness: -20%);  // darker
  border-color: color.mix(red, blue);
}
```

| Module | Handy functions |
|---|---|
| `sass:math` | `div`, `round`, `ceil`, `floor`, `min`, `max` |
| `sass:color` | `scale`, `adjust`, `mix`, `channel` |
| `sass:map` | `get`, `merge`, `keys`, `values`, `has-key` |
| `sass:list` | `nth`, `length`, `append`, `join` |
| `sass:string` | `quote`, `slice`, `to-upper-case` |

## 7. Old Code You'll Run Into

| Old | Now | Why |
|---|---|---|
| `@import "file"` | `@use "file"` | Goes away in Sass 3 |
| `$a / 2` | `math.div($a, 2)` | `/` no longer divides |
| `darken($c, 10%)` | `color.adjust($c, $lightness: -10%)` | Gone in Sass 2 |
| `map-get($m, a)` | `map.get($m, a)` | Goes away in Sass 3 |
| `if($x, 1, 2)` | `if(sass($x): 1; else: 2)` | Now matches CSS's own `if()` |

**Watch out:** in Sass 2, an old `darken()` or `/` may not give an error. It's copied into your CSS as it is, and the browser ignores it.

## Sass Variables or CSS Variables?

<Compare
  caption="Need it to change while someone uses the page? Then it has to be a CSS variable."
  items={[
    { level: "ok", title: "Sass: $brand", text: "Swapped for its value early.\nThe browser never sees it.", note: "Good for screen sizes, loops and sums" },
    { level: "good", title: "CSS: --brand", text: "Still there in the browser.\nCan change at any time.", note: "Good for themes and dark mode" },
  ]}
/>

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "What does &:hover mean inside .card?", answer: ".card:hover. The & stands for the thing you're inside of." },
    { ask: "What's the difference between a mixin and a function?", answer: "A mixin gives you styles. A function gives you one value." },
    { ask: "Why does _variables.scss start with an underscore?", answer: "So Sass doesn't make a separate CSS file from it. It's only there to be used." },
    { ask: "Can $brand change when someone turns on dark mode?", answer: "No. It's swapped for its value before the page loads. Use a CSS variable." },
    { ask: "What replaced @import?", answer: "@use, which puts a name in front: v.$brand." },
  ]}
/>

## Extra Details

<details>
<summary>Installing and running it</summary>

```bash
npm install -D sass

npx sass input.scss output.css                       # once
npx sass --watch src/styles:dist/css                 # again on every save
npx sass --style=compressed input.scss output.css    # small, for the live site
```

With Vite or Next.js, install `sass` and import `.scss` files. There's nothing else to set up.

</details>

<details>
<summary>.scss or .sass?</summary>

`.scss` looks like CSS, with `{ }` and `;`. `.sass` is the older style that uses indentation instead. Nearly everyone uses `.scss`.

</details>

<details>
<summary>Messages while it builds</summary>

```scss
@use "sass:math";

@mixin square($size) {
  @if math.is-unitless($size) {
    @error "Size needs a unit, got #{$size}.";   // stops
  }
  width: $size;
  height: $size;
}
```

`@warn` shows a warning and carries on. `@debug` prints a value.

</details>

**Go deeper:** [Sass documentation](https://sass-lang.com/documentation/) and its [built-in modules](https://sass-lang.com/documentation/modules/).
