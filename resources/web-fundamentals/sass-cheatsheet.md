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
3. **`@mixin` is a reusable block of styles**, and `@include` drops it in.
4. **`@use` brings in another file**, and replaces the old `@import`.
5. **Sass variables are fixed before the page loads**, so use CSS variables for dark mode.

## 1. Do I Still Need Sass?

<div className="lead">

Often not, because CSS has learned some of its tricks. Reach for Sass when you'd otherwise be copying and pasting.

</div>

<Choose
  caption="What plain CSS can do, and what still needs Sass."
  rows={[
    { when: "Variables", pick: "Plain CSS", why: "--brand and var(--brand)" },
    { when: "Rules inside rules", pick: "Plain CSS", why: "Nesting works in today's browsers" },
    { when: "Reusable blocks with options", pick: "Sass", why: "@mixin" },
    { when: "Making many classes with a loop", pick: "Sass", why: "@each, @for" },
  ]}
/>

## 2. Variables and Nesting

<div className="lead">

A variable starts with `$`. You can write rules inside other rules, and `&` means "the thing I'm inside of".

</div>

<Compare
  caption="What you write, and what the browser gets."
  items={[
    { level: "ok", title: "Sass", text: "$brand: #0b7a4b;\n\n.card {\n  color: $brand;\n\n  .title { font-weight: 700; }\n  &:hover { opacity: 0.9; }\n  &.is-active { color: red; }\n}" },
    { level: "good", title: "CSS", text: ".card { color: #0b7a4b; }\n\n.card .title { font-weight: 700; }\n.card:hover { opacity: 0.9; }\n.card.is-active { color: red; }" },
  ]}
/>

- **Don't forget the `&`.** `&:hover` is the card being hovered, but `:hover` alone means anything hovered inside the card.
- **`&__title`** makes `.card__title`, which is handy for BEM, a way of naming classes `block__part`. Plain CSS nesting can't do this.
- **Stay within three levels.** Deeper rules get too specific and are hard to override.
- **A variable made inside `{ }`** only exists there.

## 3. Mixins: Reusable Blocks

<div className="lead">

A mixin is a block of styles with a name. You write it once with `@mixin`, and drop it in with `@include`.

</div>

```scss
@mixin flex-center($direction: row) {  // row, unless you say so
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

// a map: names and values
$breakpoints: (sm: 576px, md: 768px, lg: 992px);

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

// % means: only output this if someone extends it
%button-base {
  padding: 0.5rem 1rem;
  border-radius: 4px;
}

.btn-primary { @extend %button-base; background: green; }
```

## 4. Splitting Into Files

<div className="lead">

`@use` brings in another file. The file's name goes in front of whatever you take from it, so you can always see where it came from.

</div>

```text
styles/
  _variables.scss
  _mixins.scss
  main.scss
```

The `_` means "don't make a CSS file from this one".

```scss
// _variables.scss
$brand: #0b7a4b;
$radius: 4px;
```

```scss
// main.scss
@use "variables" as v;   // no _ and no .scss

.button {
  background: v.$brand;
  border-radius: v.$radius;
}
```

- `@use` lines go at the top of the file.
- Each file is loaded once, however many times you use it.
- `@use "variables" as *` skips the `v.` part.
- Two files can't `@use` each other.

<details>
<summary>One File That Hands Out All the Others</summary>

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

<div className="lead">

A loop writes the repeated classes for you, and `@if` picks between two versions.

</div>

```scss
$sizes: (small: 8px, medium: 16px, large: 24px);

@each $name, $size in $sizes {
  .p-#{$name} { padding: $size; }   // #{ } puts a value in a name
}
// .p-small { padding: 8px; }
// .p-medium { padding: 16px; }
// .p-large { padding: 24px; }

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

<div className="lead">

Sass does the sum before the page loads, so the units have to go together. For something like `100% - 20px`, use CSS's own `calc()`.

</div>

```scss
@use "sass:math";
@use "sass:color";

.box {
  width: 100px + 20px;          // 120px
  width: math.div(100%, 3);     // not 100% / 3
  height: calc(100% - 20px);
  border-color: color.mix(red, blue);
  background: color.scale(#3498db, $lightness: -20%);  // darker
}
```

<div className="stack">

| Module | Handy functions |
|---|---|
| `sass:math` | `div`, `round`, `ceil`, `floor`, `min`, `max` |
| `sass:color` | `scale`, `adjust`, `mix`, `channel` |
| `sass:map` | `get`, `merge`, `keys`, `values`, `has-key` |
| `sass:list` | `nth`, `length`, `append`, `join` |
| `sass:string` | `quote`, `slice`, `to-upper-case` |

</div>

## 7. Old Code You'll Run Into

<div className="lead">

If you see one of these in an older project, this is what to write now.

</div>

<div className="stack">

| Old | Now | Why |
|---|---|---|
| `@import "file"` | `@use "file"` | Goes away in Sass 3 |
| `$a / 2` | `math.div($a, 2)` | `/` no longer divides |
| `darken($c, 10%)` | `color.adjust($c, $lightness: -10%)` | Gone in Sass 2 |
| `map-get($m, a)` | `map.get($m, a)` | Goes away in Sass 3 |
| `if($x, 1, 2)` | `if(sass($x): 1; else: 2)` | Now matches CSS's own `if()` |

</div>

**Watch out:** in Sass 2, an old `darken()` or `/` may not give an error. Sass copies it into your CSS as it is, and the browser ignores it.

## 8. Sass Variables or CSS Variables?

<div className="lead">

If it has to change while someone uses the page, it has to be a CSS variable.

</div>

<Compare
  caption="The same colour, stored in two ways."
  items={[
    { level: "ok", title: "Sass: $brand", text: "Swapped for its value early.\nThe browser never sees it.", note: "Good for screen sizes, loops and sums" },
    { level: "good", title: "CSS: --brand", text: "Still there in the browser.\nCan change at any time.", note: "Good for themes and dark mode" },
  ]}
/>

## Quick Check

Try to answer each one from memory before you look.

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
<summary>Installing and Running It</summary>

```bash
npm install -D sass

# once
npx sass input.scss output.css

# again on every save
npx sass --watch src/styles:dist/css

# small, for the live site
npx sass --style=compressed input.scss output.css
```

With Vite or Next.js, install `sass` and import `.scss` files. There's nothing else to set up.

</details>

<details>
<summary>.scss or .sass?</summary>

`.scss` looks like CSS, with `{ }` and `;`. `.sass` is the older style that uses indentation instead. Nearly everyone uses `.scss`.

</details>

<details>
<summary>Messages While It Builds</summary>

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
