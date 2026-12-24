---
id: seo-performance-basics
title: SEO & Performance Basics
sidebar_label: SEO & Performance Basics
description: "A refresher in plain words on getting found on Google, good link previews and fast pages, for Next.js and Vite."
tags: [seo, performance, nextjs, vite, css]
---

import { Choose, Compare, Flow, Tiers } from "@site/src/components/Diagrams"
import { LinkFilm } from "@site/src/components/CodeFilms"
import QuickCheck from "@site/src/components/QuickCheck"

**SEO** helps people find your page. **Performance** keeps them from leaving before it opens. Think of a shop with a clear sign outside and a door that opens quickly.

About to publish? Go to [Before You Launch](#6-before-you-launch).

<Flow
  play
  caption="How a page gets onto Google. A problem at any step stops the rest."
  steps={[
    { title: "Found", note: "Through a link or your sitemap" },
    { title: "Read", note: "Google opens the page" },
    { title: "Saved", note: "Added to its index" },
    { title: "Shown", note: "When someone searches for it" },
  ]}
/>

## If You Only Remember Five Things

1. **Every page needs its own title and description.**
2. **Add a sharing picture,** 1200 x 630, so links look good in chats.
3. **Pictures are usually the heaviest part of a page,** so shrink them first.
4. **Always give pictures a width and height,** so the page doesn't jump.
5. **Test the real, published site,** because your own computer makes everything look fast.

## 1. What People See Before They Click

<div className="lead">

Give every page a title, a description and a picture. That's what people see on Google and in a chat.

</div>

<LinkFilm />

```html
<title>Easy Sourdough Bread for Beginners</title>
<meta name="description" content="Bake your first loaf..." />

<meta property="og:title" content="Easy Sourdough Bread..." />
<meta property="og:description" content="Bake your first..." />
<meta property="og:image" content="https://example.com/a.jpg" />
<meta name="twitter:card" content="summary_large_image" />
```

<div className="stack">

| Part | Who reads it | Keep it under |
|---|---|---|
| `title` | Google and the browser tab | About 60 characters |
| `description` | Google | About 155 characters |
| `og:` (**Open Graph**) | Discord, Slack, LinkedIn | The two lengths above |
| `twitter:` | X, which uses `og:` for anything missing | The two lengths above |

</div>

The lengths are a rough guide, because Google cuts by width and not by letters. It also sometimes writes its own title or description.

## 2. Adding It in Next.js

<div className="lead">

Export `metadata` from a page or layout, and Next.js writes the tags for you.

</div>

```tsx
// app/layout.tsx
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  // so "/share.png" becomes a full address
  metadataBase: new URL("https://example.com"),
  title: { default: "My Bakery", template: "%s | My Bakery" },
  description: "Fresh bread, baked every morning.",
  openGraph: { type: "website", images: "/share.png" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#0d1117",  // colours the browser bar on phones
  colorScheme: "dark",    // dark scrollbars and form boxes
};
```

- **A page only sets what's different.** With `export const metadata = { title: "Menu" }`, you get "Menu | My Bakery".
- **If a page sets its own `openGraph`,** it replaces the whole one from the layout, picture included.

## 3. Adding It in Vite

<div className="lead">

Put the tags straight into `index.html`. Every page will share the same preview.

</div>

That's because a plain Vite app has only one HTML file. Most chat apps don't run your JavaScript, so changing the tags later doesn't help. If each page needs its own preview, build real HTML for each one, with something like Next.js or Astro.

## 4. Is It Fast Enough?

<div className="lead">

Google measures three things, called **Core Web Vitals**: how soon you see the page, how fast it reacts, and how much it jumps.

</div>

<Compare
  caption="Good scores, for at least three out of four visits."
  items={[
    { level: "good", title: "LCP: How Soon You See It", text: "2.5 seconds or less", note: "When the biggest thing appears" },
    { level: "good", title: "INP: How Fast It Reacts", text: "200 milliseconds or less", note: "From a click to something changing" },
    { level: "good", title: "CLS: How Much It Jumps", text: "0.1 or less", note: "Things moving while you read" },
  ]}
/>

<Choose
  caption="Match the bad score to the usual fix."
  rows={[
    { when: "Slow to appear (LCP)", pick: "Shrink the main picture", why: "And don't lazy-load that one" },
    { when: "Slow to react (INP)", pick: "Less JavaScript", why: "Split up long jobs" },
    { when: "Jumps around (CLS)", pick: "Set width and height", why: "On pictures, videos and ads" },
  ]}
/>

## 5. Pictures

<div className="lead">

Use SVG for logos, and AVIF or WebP for photos. Always set a width and height.

</div>

<Tiers
  caption="Which kind of file?"
  tiers={[
    { level: "good", range: "SVG", title: "Logos and icons", note: "Sharp at any size, and tiny" },
    { level: "good", range: "AVIF or WebP", title: "Photos", note: "Much smaller than JPEG" },
    { level: "ok", range: "JPEG", title: "Photos, if you must", note: "Works everywhere" },
    { level: "warn", range: "PNG", title: "Screenshots", note: "Big for photos" },
  ]}
/>

### In Next.js

`Image` resizes, converts and lazy-loads for you. Use `preload` only on the big picture at the top (before Next.js 16 it was called `priority`).

```tsx
import Image from "next/image";

<Image
  src="/hero.jpg"
  alt="Bread on a table"
  width={1200}
  height={600}
  preload
/>
```

### In Plain HTML or Vite

`loading="lazy"` waits until you scroll near the picture, so leave it off for the one at the top.

```html
<img src="/loaf.webp" alt="A round loaf"
  width="800" height="600" loading="lazy" />
```

## 6. Before You Launch

<div className="lead">

Go through this list once, on the live site.

</div>

1. **A title and description** on every page
2. **A sharing picture,** checked with [opengraph.xyz](https://www.opengraph.xyz/)
3. **A favicon:** an SVG, plus a 180px PNG for iPhones. [RealFaviconGenerator](https://realfavicongenerator.net/) makes the full set
4. **Smaller pictures.** [Squoosh](https://squoosh.app/) does one at a time
5. **A sitemap,** sent to [Google Search Console](https://search.google.com/search-console)
6. **Real links and headings:** one `<h1>`, and `<a href>` for links
7. **A speed test** on the live site

<Choose
  caption="Which speed test?"
  rows={[
    { when: "While I'm building", pick: [{ name: "Lighthouse", to: "https://developer.chrome.com/docs/lighthouse/overview" }], why: "In Chrome, press F12" },
    { when: "What real visitors get", pick: [{ name: "PageSpeed Insights", to: "https://pagespeed.web.dev/" }], why: "Uses real Chrome data, if the site has enough visitors" },
    { when: "What exactly is slow", pick: [{ name: "GTmetrix", to: "https://gtmetrix.com/" }], why: "Shows every file, one after another" },
  ]}
/>

## 7. When It Breaks

<div className="lead">

Find what you're seeing, then try the fix next to it.

</div>

<Choose
  caption="Match the symptom."
  rows={[
    { when: "The preview shows the old picture", pick: "Change the picture's file name", why: "Apps remember the old one" },
    { when: "The preview has no picture", pick: "Use the full address", why: "https://..., not /share.png" },
    { when: "Google can't find my site", pick: "Search for site:example.com", why: "Then look in Search Console" },
    { when: "It vanished from Google", pick: "Look for noindex", why: "Often left over from testing" },
    { when: "Two addresses show the same page", pick: "Add a canonical link", why: "It says which one is the real one" },
  ]}
/>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What are og: tags for?", answer: "The preview people see when your link is shared in a chat or on social media." },
    { ask: "Your page is slow. What do you look at first?", answer: "The pictures. They're usually the heaviest part." },
    { ask: "Why set a width and height on a picture?", answer: "The browser saves the space, so the text doesn't jump when the picture arrives." },
    { ask: "Which picture should not be lazy-loaded?", answer: "The big one at the top. People see it straight away, so it should start loading at once." },
    { ask: "Why does every page of a plain Vite app share the same preview?", answer: "There's only one HTML file, and most chat apps don't run JavaScript to see the changes." },
  ]}
/>

## Extra Details

<details>
<summary>Shrink Every Picture When Vite Builds</summary>

[vite-plugin-image-optimizer](https://github.com/FatehAK/vite-plugin-image-optimizer) does it on each build. It needs two helpers, `sharp` for photos and `svgo` for SVGs.

```bash
npm install -D vite-plugin-image-optimizer sharp svgo
```

```js
// vite.config.js
import { defineConfig } from "vite";
import { ViteImageOptimizer } from "vite-plugin-image-optimizer";

export default defineConfig({
  plugins: [
    ViteImageOptimizer({
      jpg: { quality: 75 },
      jpeg: { quality: 75 },
      png: { quality: 80 },
      webp: { quality: 75 },
    }),
  ],
});
```

**Set the quality yourself,** as above. The normal setting keeps full quality, so photos hardly shrink. The type stays the same: a JPEG stays a JPEG.

</details>

<details>
<summary>Minifying</summary>

Minifying removes spaces and shortens names, so files download faster. Vite and Next.js do it for you when you run the **build** command. You only need to check that you published the build, not the development version.

</details>

<details>
<summary>Files Next.js Picks Up by Name</summary>

Put these in the `app` folder and Next.js adds the right tags by itself.

<div className="stack">

| File | What it's for |
|---|---|
| `icon.svg`, `favicon.ico` | The tab icon |
| `apple-icon.png` | The icon on an iPhone's home screen |
| `opengraph-image.png` | The sharing picture |
| `sitemap.ts` | The list of your pages |
| `robots.ts` | What search engines may visit |

</div>

</details>

<details>
<summary>An Icon Made with AI</summary>

An image tool such as Google's Nano Banana can draw a simple square icon. It gives you a picture made of dots, not an SVG, so trace it into one afterwards, or export it as PNGs. Check it at 16px: if you can't tell what it is, make it simpler.

</details>

<details>
<summary>Stars, Prices and Questions in Search Results</summary>

Google can show extras like a recipe's rating. You describe the page in a small block of data called **JSON-LD**. Check it with the [Rich Results Test](https://search.google.com/test/rich-results). Google decides whether to show it.

</details>

**Go deeper:** [Google's SEO starter guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), [Core Web Vitals](https://web.dev/articles/vitals) and [Next.js metadata](https://nextjs.org/docs/app/getting-started/metadata-and-og-images).
