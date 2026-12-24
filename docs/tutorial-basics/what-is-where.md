---
title: What Is Where
description: Which file to open for which change on this site.
tags: [docusaurus, reference, guide]
---

<div className="lead">

Find what you want to change, and open the file next to it.

</div>

## Pages

<div className="stack">

| I want to change | Open |
| --- | --- |
| A page in a valley | `resources/`, in its category folder |
| Its place in the menu, or which valley it's in | `sidebars-resources.ts` |
| Its picture | `scripts/make_icons.mjs`, then run it |
| One of these guides | `docs/`, and `sidebars.ts` for the menu |
| The homepage or About | `src/pages/` |
| About Me | `src/pages/about-me.tsx` |

</div>

## Looks

<div className="stack">

| I want to change | Open |
| --- | --- |
| Colours, fonts and spacing | `src/css/custom.css` |
| The mountain | `src/components/Mountain/` |
| The cave | `src/components/Cave/` |
| Diagrams and moving pictures | `src/components/Diagrams/` and `src/components/CodeFilms/` |
| Pictures and files to download | `static/` |

</div>

## The Whole Site

<div className="stack">

| I want to change | Open |
| --- | --- |
| The name, footer or phone menu | `docusaurus.config.ts` |
| Where an old address leads | `vercel.json` |

</div>

Restart `yarn start` after you change `docusaurus.config.ts` or a sidebar file.

**More detail:** [CONTRIBUTING.md](https://github.com/AbdulDevHub/Dev-Mountain/blob/main/CONTRIBUTING.md) on GitHub.
