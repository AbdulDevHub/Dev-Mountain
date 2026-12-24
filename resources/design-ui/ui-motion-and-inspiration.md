---
title: UI Motion & Inspiration
description: "Animation libraries, loaders and sites worth copying ideas from, with a quick guide to picking one."
tags: [ui, animation, motion, design, frontend, inspiration]
---

import { Choose, Tiers } from "@site/src/components/Diagrams"
import SiteLinks from "@site/src/components/SiteLinks"

<div className="lead">

Good movement explains something, such as where a menu came from or that a click worked. If it doesn't help, leave it out.

</div>

<Tiers
  caption="How long should it take? A rough guide."
  tiers={[
    { level: "good", range: "0.1 to 0.2 seconds", title: "Small things", note: "A button, a tick box" },
    { level: "good", range: "0.2 to 0.4 seconds", title: "Bigger things", note: "A menu, a pop-up" },
    { level: "warn", range: "Over 0.5 seconds", title: "Feels slow", note: "Fine for a one-off, not for every click" },
  ]}
/>

**Some people get dizzy,** so turn big movements off for anyone who asks their computer for less motion. In CSS, that's `prefers-reduced-motion`.

## Which One Do I Pick?

<div className="lead">

Start at the top, because the simplest one that works is the best one.

</div>

<Choose
  caption="From the simplest to the most special."
  rows={[
    { when: "A hover or a fade", pick: "Plain CSS", why: "Nothing to install" },
    { when: "A ready-made bounce or shake", pick: [{ name: "Animate.css", to: "https://animate.style/" }], why: "Add a class name" },
    { when: "Things appear as I scroll", pick: [{ name: "AOS", to: "https://michalsnik.github.io/aos/" }], why: "Simple, but not updated much any more" },
    { when: "Several steps, one after another", pick: [{ name: "GSAP", to: "/resources/frameworks-libraries/gsap" }], why: "It has its own page here" },
    { when: "Ready-made moving parts for React", pick: [{ name: "Motion Primitives", to: "https://motion-primitives.com/" }] },
    { when: "A drawing made by a designer", pick: [{ name: "Lottie", to: "https://lottiefiles.com/" }], why: "Plays files from LottieFiles" },
    { when: "A loading spinner", pick: [{ name: "LDRS", to: "https://uiball.com/ldrs/" }] },
  ]}
/>

For 3D, see the [Three.js](../frameworks-libraries/threejs.md) page.

## All the Links

### Animation Libraries

<SiteLinks
  sites={[
    { name: "Animate.css", icon: "animate-css", to: "https://animate.style/", note: "Ready-made animations by class name" },
    { name: "AOS", icon: "aos", to: "https://michalsnik.github.io/aos/", note: "Animates things as you scroll to them" },
    { name: "Rellax", icon: "rellax", to: "https://yaireo.github.io/rellax/", note: "Backgrounds that scroll slower than the page (parallax)" },
    { name: "Motion Primitives", icon: "motion-primitives", to: "https://motion-primitives.com/", note: "Animated parts for React" },
    { name: "react-glow", icon: "glow", to: "https://www.npmjs.com/package/@codaworks/react-glow", note: "A glow that follows the mouse" },
  ]}
/>

### Moving Backgrounds

These can be heavy on phones, so test on one.

<SiteLinks
  sites={[
    { name: "Vanta.js", icon: "vanta", to: "https://www.vantajs.com/?effect=waves", note: "Waves, clouds and more in 3D" },
    { name: "Shadertoy Example", icon: "shadertoy", to: "https://www.shadertoy.com/view/fstyD4", note: "A picture drawn live by the graphics card" },
  ]}
/>

### Loaders, Pictures and Tools

<SiteLinks
  sites={[
    { name: "LottieFiles", icon: "lottie", to: "https://lottiefiles.com/", note: "Small animated drawings" },
    { name: "LDRS", icon: "ldrs", to: "https://uiball.com/ldrs/", note: "Loading spinners" },
    { name: "fffuel", icon: "fffuel", to: "https://www.fffuel.co/", note: "Makes SVG patterns, blobs and gradients" },
    { name: "HTML5 Animation to GIF", icon: "gif", to: "https://html5animationtogif.com/", note: "Turns a web animation into a GIF" },
  ]}
/>

### Worth Copying Ideas From

<SiteLinks
  sites={[
    { name: "Linear", icon: "linear", to: "https://linear.app/", note: "Calm, quick movement" },
    { name: "Nuxt.com's Code", icon: "nuxt", to: "https://github.com/nuxt/nuxt.com", note: "See how a polished site is built" },
    { name: "Vercel's 3D Event Badge", icon: "vercel", to: "https://vercel.com/blog/building-an-interactive-3d-event-badge-with-react-three-fiber", note: "How they made a badge that swings" },
    { name: "Vercel Text Gradient", icon: "vercel", to: "https://kevinhufnagl.com/verceltext-gradient/", note: "The colour-changing headline" },
    { name: "Glowing Corner Hover", icon: "youtube", to: "https://www.youtube.com/watch?v=CJ26NLtdzPA", note: "A short video, with CSS and JavaScript" },
  ]}
/>
