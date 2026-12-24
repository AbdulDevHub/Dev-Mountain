---
title: PNPM – Fast, Disk-Efficient Package Manager
sidebar_label: pnpm
description: pnpm in plain words - why it saves space, how to switch from npm or Yarn, and what to do when an install fails.
tags: [pnpm, npm, package-manager, nodejs, javascript, tooling]
---

import { Choose, Compare } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

pnpm installs JavaScript packages, like npm does. The difference is that it keeps **one copy of each package on your computer** and shares it between projects.

<Compare
  items={[
    { title: "npm", text: "Ten projects using React keep ten copies of React", note: "Like buying the same book for every room", level: "warn" },
    { title: "pnpm", text: "Ten projects using React share one copy", note: "Like a library: one book, and every room has a card for it", level: "good" },
  ]}
  caption="Why pnpm saves space and time"
/>

## If You Only Remember Four Things

1. **The commands are nearly the same.** `npm install react` becomes `pnpm add react`.
2. **`pnpm import` switches a project** from npm or Yarn and keeps the same versions.
3. **It's stricter.** Your code can only use packages you've listed in `package.json`.
4. **It doesn't run a package's install scripts** until you say yes. That's for safety.

## 1. Install It

<div className="lead">

Install it once with npm, and it works in every project.

</div>

```bash
npm install -g pnpm
```

On Windows, this is the way pnpm recommends, because Windows Defender sometimes blocks its own installer. To update it later, run `pnpm self-update`.

You may see **Corepack** in older guides. It used to come with Node.js, but not from version 25 on.

## 2. The Commands

<div className="lead">

Most are the npm commands with one word changed.

</div>

<div className="stack">

| To | npm | pnpm |
| --- | --- | --- |
| Install everything | `npm install` | `pnpm install` |
| Add a package | `npm install react` | `pnpm add react` |
| Add a tool for development | `npm install -D vite` | `pnpm add -D vite` |
| Remove one | `npm uninstall react` | `pnpm remove react` |
| Update | `npm update` | `pnpm update` |
| Run a script | `npm run dev` | `pnpm dev` |
| Run a tool without installing it | `npx cowsay hi` | `pnpm dlx cowsay hi` |

</div>

## 3. Switch a Project to pnpm

<div className="lead">

`pnpm import` copies the exact versions from your old lock file, so nothing gets updated by surprise.

</div>

**First, look in `package.json`.** If there's a `packageManager` line naming npm or Yarn, delete it, or pnpm will refuse to run.

Then, in the project's folder:

```bash
pnpm import
```

This reads `package-lock.json` or `yarn.lock` and writes `pnpm-lock.yaml` with the same versions.

1. Delete the `node_modules` folder.
2. Run `pnpm install`.
3. Run the project and its tests.
4. If all is well, delete the old lock file and commit the new one.

## 4. When It Breaks

<div className="lead">

Most errors come from pnpm being stricter, and they usually point at a real gap in `package.json`.

</div>

<Choose
  rows={[
    { when: "Cannot find a package that worked before", pick: "pnpm add that-package", why: "You were using it without listing it" },
    { when: "Ignored build scripts", pick: "pnpm approve-builds", why: "Say yes only to packages you trust" },
    { when: "This project is configured to use yarn", pick: "Use yarn there", why: "The project chose it. To switch on purpose, see section 3" },
    { when: "The disk is filling up", pick: "pnpm store prune", why: "Removes copies no project uses" },
  ]}
  caption="What does it say?"
/>

<details>
<summary>Why "It Worked Before" Happens</summary>

You add package A, and A needs package B. npm puts both where your code can reach them, so you can use B without ever asking for it. That's called a **phantom dependency**. One day A stops using B, and your project breaks.

pnpm hides B from your code, so you find out straight away. Adding B yourself fixes it for good.

</details>

<details>
<summary>Where the Shared Copies Live</summary>

Run `pnpm store path` to see. Each project's `node_modules` holds links to that folder instead of full copies. The project and the shared folder have to be on the same drive for this to save space.

</details>

## Quick Check

<QuickCheck
  questions={[
    { ask: "Why does pnpm use less space than npm?", answer: "It keeps one copy of each package on the computer, and every project links to it." },
    { ask: "How do you move a project from npm without changing versions?", answer: "Run pnpm import. It turns package-lock.json into pnpm-lock.yaml." },
    { ask: "After switching, your code can't find lodash. Why?", answer: "You used it without listing it, because another package happened to bring it in. Run pnpm add lodash." },
  ]}
/>

**Go deeper:** [why pnpm exists](https://pnpm.io/motivation) and the [pnpm docs](https://pnpm.io/).
