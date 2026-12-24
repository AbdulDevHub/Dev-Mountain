---
title: Custom uBlock Origin Lite Filter Rules
sidebar_label: uBOL Custom Filters
description: Hide anything on a web page with uBlock Origin Lite - what to type, what goes wrong, and a prompt that writes the filter for you.
tags: [ublock-origin, adblocking, privacy, css-selectors, browser-extensions]
---

import { Choose, Compare, Flow } from "@site/src/components/Diagrams"

uBlock Origin Lite (uBOL) can hide any part of a web page, and keep it hidden. You point at the thing, and it remembers.

<Flow
  steps={[
    { title: "Click the uBOL icon", note: "While you're on the page" },
    { title: "Create a custom filter" },
    { title: "Click the thing to hide" },
    { title: "Move the slider", note: "Until only that thing is marked" },
    { title: "Preview, then Create" },
  ]}
  caption="Hide something for good"
/>

**Just want it gone once?** Choose **Remove an element** instead. It comes back when you refresh.

## The Mistake to Avoid

<div className="lead">

In the picker, leave out the website and type only the part that finds the thing. It already knows which page you're on.

</div>

<Compare
  items={[
    { title: "Works", text: ".promo-banner", level: "good" },
    { title: "Does nothing", text: "example.com##.promo-banner", note: "This is how the older uBlock Origin does it", level: "bad" },
  ]}
  caption="What to type in the picker"
/>

## What to Type

<div className="lead">

Use the shortest thing that matches only what you want to hide.

</div>

<Choose
  rows={[
    { when: "Something with a class", pick: ".promo-banner" },
    { when: "Something with an id", pick: "#newsletter" },
    { when: "Something with a steady label", pick: "[data-testid=\u0022promo\u0022]" },
    { when: "Only if it has certain words", pick: ".card:has-text(Sponsored)" },
    { when: "Only if it has a certain thing inside", pick: ".card:has(.badge)" },
    { when: "Only the second one", pick: ".sidebar > div:nth-of-type(2)" },
  ]}
  caption="What are you hiding?"
/>

**Shorter is better.** The picker may suggest a long list of classes. Most are about layout, such as `flex` or `gap-3`, and change when the site is updated. Keep the one or two that are special to that thing.

**Odd characters need a `\` in front:** `h-[10rem]` becomes `.h-\[10rem\]`, and `md:flex` becomes `.md\:flex`.

## When It Doesn't Work

<div className="lead">

Count how many things your filter matches. That tells you if it's too wide or finds nothing.

</div>

<Choose
  rows={[
    { when: "The box closes and nothing happens", pick: "Take out the website part" },
    { when: "It hides too much, or nothing", pick: "Count the matches", why: "See below" },
    { when: "It worked, then stopped", pick: "Make a new one", why: "The site probably changed" },
    { when: "Ads still show, or leave gaps", pick: "Set the slider to complete", why: "And allow uBOL to read and change the site" },
    { when: "I hid the wrong thing", pick: "Remove a custom filter", why: "In the same menu" },
  ]}
  caption="What's wrong?"
/>

**To count the matches**, press `F12`, open **Console** and run this with your own filter. You want the number of things you meant to hide:

```js
document.querySelectorAll(".promo-banner").length
```

It can't count `:has-text()`, which only uBlock understands.

**To see all your filters**, open uBOL's dashboard and choose **Custom filters**. You can change or delete them there, and move one to another site.

## Let AI Write It

<div className="lead">

Give an AI the page's HTML and these rules, and it can write the filter for you.

</div>

To get the HTML, right-click the thing, choose **Inspect**, then right-click the marked line and choose **Copy → Copy element**. Check it for private details, then paste this into an AI chat:

````text
Write a custom cosmetic filter for uBlock Origin Lite (uBOL), not classic uBlock Origin.

1. Give me ONLY the selector: no domain, no "##", no code fence, no explanation.
2. You can use plain CSS selectors, :has(), and :has-text(words). Prefer plain CSS. Use :has-text() or :has() when I say "only if it contains...".
3. Escape special characters in class names: "h-[10rem]" becomes ".h-\[10rem\]", "md:flex" becomes ".md\:flex".
4. Use the shortest selector that still matches only my target. Prefer an id, data-* or aria-label over a long list of classes.

HTML:
[PASTE HTML HERE]

What I want hidden:
[FOR EXAMPLE: the card that says "Sponsored"]
````

## More You Can Do

<div className="lead">

You can change how hard uBOL works on a site, or write filters that cover every site.

</div>

<details>
<summary>The Three Modes</summary>

Move the slider in uBOL's menu to change the mode for a site.

| Mode | What it does |
| --- | --- |
| **Basic** | Stops ads from loading. Doesn't tidy the page |
| **Optimal** | Also hides leftovers on sites it knows |
| **Complete** | Hides as much as it can, everywhere |

If it keeps going back to basic, uBOL isn't allowed to read and change data on all sites. Turn that on in your browser's extension settings.

</details>

<details>
<summary>Write Filters by Hand, or for Every Site</summary>

In the dashboard, open **Custom filters** and find **Filter-creation sandbox**. It may only be there in Chrome, Edge and similar browsers. Here you **do** write the website part:

| Filter | What it does |
| --- | --- |
| `example.com##.promo-banner` | Hides it on one site |
| `*##.promo-banner` | Hides it on every site |
| `\|\|example.com/ads/*.js^$script` | Stops those scripts from loading at all |

- For the ones with `##`, you also have to turn on **Allow user scripts** in the browser's page for uBOL.
- `||` means "this site and anything under it", and `^` means "the name ends here".
- After the `$` you can say what kind of thing: `script`, `image` or `subdocument` (a page inside a page).

</details>

<details>
<summary>Bring Back Something a List Hides</summary>

In the older uBlock Origin you'd write an exception with `#@#`. uBOL's custom filters skip those. Set the site to **basic** instead. That stops the lists from hiding things there, and your own filters still work.

</details>

**Check the date on advice you find.** uBOL changes often, and many guides are about the older uBlock Origin. This page was checked in December 2026 against [uBOL's own guide](https://github.com/uBlockOrigin/uBOL-home/wiki/Quick-guide) and its code.
