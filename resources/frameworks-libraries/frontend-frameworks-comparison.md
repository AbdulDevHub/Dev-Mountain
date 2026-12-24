---
id: frontend-frameworks-comparison
title: Frontend Frameworks Comparison
sidebar_label: Frontend Frameworks Comparison
description: "Which frontend tool do I reach for? Vite or Next.js, and React, Vue, Svelte, Angular, Astro and TanStack compared in plain words."
tags: [frontend, frameworks, react, vue, svelte, angular, astro, vite, tanstack, notes]
---

import { Choose, Compare, Nest } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

The names are confusing because they aren't all the same kind of thing. Think of a car, where some are the **engine** and some are the **whole car**.

Just want an answer? Go to [Which One for This Project?](#2-which-one-for-this-project)

<Nest
  caption="A full framework is a UI library with everything else already fitted."
  boxes={[
    { label: "Full framework: the whole car", note: "Next.js, Nuxt, SvelteKit, Astro, TanStack Start", row: true, inside: [
      { label: "UI library: what you drive with", note: "React, Vue, Svelte", on: true },
      { label: "Build tool: the engine", note: "Vite, Turbopack" },
      { label: "The rest", note: "pages, server, loading data" },
    ] },
  ]}
/>

**Vite** runs your project while you work, and packs it up for the live site. It doesn't draw anything itself, so you pair it with React, Vue or Svelte.

## If You Only Remember Four Things

1. **If strangers need to find it on Google,** use Next.js, or Astro if it's mostly reading.
2. **If it's behind a login,** use Vite + React.
3. **"React or Next.js?" isn't a real choice,** because Next.js is built on React.
4. **Pick what your team knows,** because speed differences rarely matter until the app is big.

## 1. Vite + React, or Next.js?

<div className="lead">

Use Next.js for public pages, and Vite + React for tools behind a login. If you're unsure and it's small, start with Vite, because there's less to learn.

</div>

<Choose
  caption="Put the pieces together yourself, or take the kit?"
  rows={[
    { when: "Public pages: shop, blog, landing page", pick: [{ name: "Next.js", to: "/resources/frameworks-libraries/nextjs" }], why: "Pages arrive ready to read, which helps search and first load" },
    { when: "Dashboard, admin panel, tool behind a login", pick: [{ name: "Vite", to: "https://vite.dev/" }, { name: "React", to: "/resources/frameworks-libraries/react" }], together: true, why: "Search doesn't matter, so keep it simple" },
    { when: "You want the server code in the same project", pick: [{ name: "Next.js", to: "/resources/frameworks-libraries/nextjs" }] },
    { when: "You already have a separate backend", pick: [{ name: "Vite", to: "https://vite.dev/" }, { name: "React", to: "/resources/frameworks-libraries/react" }], together: true },
    { when: "You want the fewest rules to learn", pick: [{ name: "Vite", to: "https://vite.dev/" }, { name: "React", to: "/resources/frameworks-libraries/react" }], together: true },
  ]}
/>

<div className="stack">

| | Vite + React | Next.js |
|---|---|---|
| **Pages and links** | Add React Router or TanStack Router | Built in: folders are pages |
| **Server code** | Separate project | Built in |
| **First thing the browser gets** | A nearly empty page, then JavaScript fills it | A finished page |
| **Hosting** | Anywhere that serves files | Easiest on Vercel. Also runs on your own server |

</div>

You don't combine the two, because Next.js has its own engine, called Turbopack. Moving from Vite to Next.js later is possible, but it's real work.

## 2. Which One for This Project?

<div className="lead">

Go down the list and stop at the first line that fits.

</div>

<Choose
  caption="From the simplest answer to the most specific."
  rows={[
    { when: "A few simple pages", pick: "Plain HTML, CSS and JavaScript" },
    { when: "Mostly reading: blog, docs, marketing", pick: [{ name: "Astro", to: "https://astro.build/" }] },
    { when: "Your team already knows one", pick: "Use that one" },
    { when: "You want the most jobs, help and packages", pick: [{ name: "React", to: "/resources/frameworks-libraries/react" }, { name: "Next.js", to: "/resources/frameworks-libraries/nextjs" }], together: true },
    { when: "A big company with many teams", pick: [{ name: "Angular", to: "/resources/frameworks-libraries/angular" }], why: "Everyone has to do things the same way" },
    { when: "You want a gentle start", pick: [{ name: "Vue", to: "https://vuejs.org/" }, { name: "Nuxt", to: "https://nuxt.com/" }], together: true },
    { when: "You want small and fast, with less code", pick: [{ name: "Svelte", to: "https://svelte.dev/" }, { name: "SvelteKit", to: "https://svelte.dev/docs/kit/introduction" }], together: true },
  ]}
/>

## 3. Each One in a Sentence

<div className="lead">

They all do the same job. They differ in how much they decide for you, and how many people use them.

</div>

<div className="stack">

| Name | In plain words | The catch |
|---|---|---|
| **Plain JavaScript** | Nothing to install, nothing extra to download | You build everything yourself, which hurts as it grows |
| **React** | The safe default: most jobs, tutorials and AI help | Leaves many choices to you, and the advice keeps changing |
| **Vue** | Looks closest to normal HTML | Fewer jobs and ready-made parts than React |
| **Svelte** | Does most of its work before the visitor arrives, so there's less to download | Smaller community |
| **Angular** | Google's all-in-one kit, with everything decided for you | The most to learn |
| **Astro** | Sends plain HTML, and adds JavaScript only where you ask | Not made for busy, app-like sites |

</div>

Learning Angular? Start with the [Angular guide](./angular.md). [NestJS](./nestjs.md) borrows a lot from it, so knowing one helps with the other.

### The Same Counter in Three of Them

<Compare
  caption="The idea is always the same: a value, a button, and a screen that keeps up."
  items={[
    { level: "ok", title: "React", text: "const [n, setN] = useState(0);\n\n<button onClick={\n  () => setN(n + 1)}>\n  {n}\n</button>" },
    { level: "ok", title: "Vue", text: "const n = ref(0)\n\n<button @click=\"n++\">\n  {{ n }}\n</button>" },
    { level: "ok", title: "Svelte", text: "let n = $state(0);\n\n<button onclick={\n  () => n++}>\n  {n}\n</button>" },
  ]}
/>

### How Astro Stays Fast

<Nest
  caption="These are called islands. Only the green one sends JavaScript, and it can be React, Vue or Svelte."
  boxes={[
    { label: "Blog post", note: "plain HTML", inside: [
      { label: "Title and text", note: "plain HTML" },
      { label: "Like button", note: "a small React part", on: true },
      { label: "Footer", note: "plain HTML" },
    ] },
  ]}
/>

## 4. TanStack: Useful Whatever You Pick

<div className="lead">

TanStack is a family of separate tools, and you can use just one. Start with Query.

</div>

- **TanStack Query** loads data from a server, keeps a copy and refreshes it.
- **TanStack Router** handles pages, and TypeScript catches broken links.
- **TanStack Start** is a full framework that competes with Next.js. [Version 1.0 came out in October 2026](https://tanstack.com/blog/tanstack-start-1-0), so it has fewer answers online.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "Why is \"React or Next.js?\" the wrong question?", answer: "Next.js is built on React. The real question is Vite + React or Next.js." },
    { ask: "An admin panel behind a login. Which one?", answer: "Vite + React, because nobody needs to find it on Google." },
    { ask: "A blog with one interactive chart?", answer: "Astro, with the chart as an island." },
    { ask: "What does Vite do?", answer: "It runs your project while you work and packs it up for the live site. It isn't a UI library." },
    { ask: "Which TanStack tool is worth learning first?", answer: "Query. It handles loading, saved copies and refreshing." },
  ]}
/>

## Extra Details

<details>
<summary>Words You'll Hear</summary>

- **SPA** (single-page app): one nearly empty page that JavaScript fills in. What Vite + React gives you.
- **SSR** (server-side rendering): the server makes the page for each visit.
- **SSG** (static site generation): pages are made once, before anyone visits.
- **Hydration:** attaching the clicks to a page the server already made.
- **Virtual DOM:** a sketch of the page, used to find what changed. React and Vue use one. Svelte doesn't.
- **Signals:** values that know exactly who uses them, so only those parts update. Angular, Vue and Svelte work this way.
- **Meta-framework:** another name for a full framework.

</details>

<details>
<summary>Who's Behind Each One</summary>

| Tool | Who |
|---|---|
| React | Started at Meta |
| Next.js | Vercel |
| Vue | An independent community |
| Nuxt | Its main company, NuxtLabs, was [bought by Vercel in 2025](https://thenewstack.io/why-platform-companies-keep-buying-frontend-framework-teams/) |
| Angular | Google |
| Astro | Its team [joined Cloudflare in January 2026](https://blog.cloudflare.com/astro-joins-cloudflare/). Still open source |
| TanStack | Started by Tanner Linsley |

</details>

<details>
<summary>Advice That's Now Out of Date</summary>

- **Create React App** is retired. Use Vite or a framework.
- **Angular and zone.js:** new projects [no longer include it](https://angular.dev/guide/zoneless). They use signals.
- **Svelte:** older code writes `let n = 0` and `$:`. Svelte 5 uses `$state` and `$derived`.

</details>

**See also:** [Backend Frameworks Comparison](./backend-frameworks-comparison.md), [React](./react.md) and [Next.js](./nextjs.md).
