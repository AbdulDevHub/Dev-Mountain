---
title: UI Motion & Inspiration
description: "Animation libraries, loaders and sites worth copying ideas from, with a quick guide to picking one."
tags: [ui, animation, motion, design, frontend, inspiration]
---

import { Choose, Tiers } from "@site/src/components/Diagrams"

Good movement explains something: where a menu came from, or that a click worked. If it doesn't help, leave it out.

<Tiers
  caption="How long should it take? A rough guide."
  tiers={[
    { level: "good", range: "0.1 to 0.2 seconds", title: "Small things", note: "A button, a tick box" },
    { level: "good", range: "0.2 to 0.4 seconds", title: "Bigger things", note: "A menu, a pop-up" },
    { level: "warn", range: "Over 0.5 seconds", title: "Feels slow", note: "Fine for a one-off, not for every click" },
  ]}
/>

**Some people get dizzy.** Turn big movements off for anyone who asks their computer for less motion (`prefers-reduced-motion`).

## Which One Do I Pick?

<Choose
  caption="Start at the top. The simplest one that works is best."
  rows={[
    { when: "A hover or a fade", pick: "Plain CSS", why: "Nothing to install" },
    { when: "A ready-made bounce or shake", pick: "Animate.css", why: "Add a class name" },
    { when: "Things appear as I scroll", pick: "AOS", why: "Simple, but not updated much any more" },
    { when: "Several steps, one after another", pick: "GSAP", why: "It has its own page here" },
    { when: "Ready-made moving parts for React", pick: "Motion Primitives" },
    { when: "A drawing made by a designer", pick: "Lottie", why: "Plays files from LottieFiles" },
    { when: "A loading spinner", pick: "LDRS" },
  ]}
/>

See the [GSAP](../frameworks-libraries/gsap.md) and [Three.js](../frameworks-libraries/threejs.md) pages for live demos.

## All the Links

### Animation Libraries

- [Animate.css](https://animate.style/): ready-made animations by class name
- [AOS](https://michalsnik.github.io/aos/): animate on scroll
- [Rellax](https://yaireo.github.io/rellax/): backgrounds that scroll slower than the page (parallax)
- [Motion Primitives](https://motion-primitives.com/): animated parts for React
- [react-glow](https://www.npmjs.com/package/@codaworks/react-glow): a glow that follows the mouse

### Moving Backgrounds

- [Vanta.js](https://www.vantajs.com/?effect=waves): waves, clouds and more in 3D
- [Shadertoy example](https://www.shadertoy.com/view/fstyD4): a picture drawn live by the graphics card

These can be heavy on phones, so test on one.

### Loaders, Pictures and Tools

- [LottieFiles](https://lottiefiles.com/): small animated drawings
- [LDRS](https://uiball.com/ldrs/): loading spinners
- [fffuel](https://www.fffuel.co/): makes SVG patterns, blobs and gradients
- [HTML5 Animation to GIF](https://html5animationtogif.com/): turns a web animation into a GIF

### Worth Copying Ideas From

- [Linear](https://linear.app/): calm, quick movement
- [Nuxt.com's code](https://github.com/nuxt/nuxt.com): see how a polished site is built
- [Vercel's 3D event badge](https://vercel.com/blog/building-an-interactive-3d-event-badge-with-react-three-fiber): how they made a badge that swings
- [Vercel text gradient](https://kevinhufnagl.com/verceltext-gradient/): the colour-changing headline
- [Glowing corner hover](https://www.youtube.com/watch?v=CJ26NLtdzPA): a short video, with CSS and JavaScript
