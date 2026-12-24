# UI Tokens

> Purpose: the design tokens behind Dev Mountain's "Relief Map" look, so new UI matches it.
> Source of truth is `src/css/custom.css` (`--dm-*` variables feeding Infima's `--ifm-*`); keep this file in sync when a token changes.
> Use the variables in components; never hard-code colours or one-off sizes.

## Colour (OKLCH)

| Role | Day | Night |
| --- | --- | --- |
| `--dm-paper` (page) | `oklch(0.975 0.009 190)` | `oklch(0.215 0.024 200)` |
| `--dm-surface` (panels, inputs) | `oklch(0.996 0.003 190)` | `oklch(0.265 0.027 200)` |
| `--dm-tint` (bands, hover, code) | `oklch(0.945 0.018 180)` | `oklch(0.31 0.032 195)` |
| `--dm-ink` (text) | `oklch(0.26 0.045 175)` | `oklch(0.945 0.012 180)` |
| `--dm-muted` (secondary text) | `oklch(0.45 0.032 180)` | `oklch(0.78 0.022 185)` |
| `--dm-line` (dividers) | `oklch(0.885 0.016 185)` | `oklch(0.35 0.026 195)` |
| `--dm-contour` (dashed trail, scrollbar) | `oklch(0.8 0.045 170)` | `oklch(0.42 0.045 185)` |
| `--dm-accent` (links, buttons) | `oklch(0.47 0.1 162)` | `oklch(0.81 0.115 165)` |
| `--dm-sign` (trail-sign yellow: "here") | `oklch(0.87 0.17 91)` | same |
| `--dm-sign-ink` (text on yellow) | `oklch(0.24 0.04 160)` | same |
| `--dm-flag` (the GitHub flag only) | `oklch(0.55 0.19 27)` | same |
| `--dm-mark` (soft yellow highlight) | yellow at 45% | yellow at 22% |
| `--dm-sky`, `--dm-mist` (homepage sky) | `oklch(0.87 0.05 225)`, `oklch(0.935 0.022 205)` | `oklch(0.16 0.035 235)`, `oklch(0.25 0.032 205)` |

The About page swaps these for warm rock colours and adds `--dm-lamp` (`oklch(0.83 0.125 74)`), `--dm-lamp-strong` and `--dm-lamp-ink`: see `html.cave-page` in `custom.css`.

The ground, snow, sun and moonlight colours live in the shaders in `src/components/Mountain/scene.ts`. Code colours live in `src/prism.ts`.

## Type (self-hosted through Fontsource, no Google request)

- Display: Gabarito 700 to 800 (`--dm-font-display`): titles, headings, valley names. Letter-spacing -0.02 to -0.035em.
- Body: Atkinson Hyperlegible Next 420 (drawn to keep similar letters apart). 1.0625rem on reading pages.
- Code: Atkinson Hyperlegible Mono.
- Homepage title `min(14.6vw, 36vh)`; page h1 3rem, h2 2rem, h3 1.375rem.

## Spacing, radius, depth, motion

- Spacing on a 4/8 scale.
- Radius: 28px panels and bands, 20 to 24px cards and notes, 14 to 18px rows, code and tables, full pill for buttons and search. Controls at least 44px tall.
- Depth: `--dm-shadow-raised` for things floating over the map; a 1px `--dm-line` ring on reading pages.
- Motion: `--dm-ease: cubic-bezier(0.23, 1, 0.32, 1)`, 160 to 200ms for hover. The camera is the one big movement.

- Mix colours with `color-mix(in oklab, ...)`, not `oklch`: the production build turns oklch mixes with transparent pink.
