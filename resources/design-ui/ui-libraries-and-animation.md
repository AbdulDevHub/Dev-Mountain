---
title: UI Libraries
description: "Ready-made buttons, menus and icons for websites: which library to pick, and links to each one."
tags: [ui, design, component-libraries, animation, frontend, icons]
---

import { Choose, Compare } from "@site/src/components/Diagrams"
import SiteLinks from "@site/src/components/SiteLinks"

<div className="lead">

A UI library gives you ready-made buttons, menus and pop-ups, so you don't build them from nothing. If you use React with Tailwind and aren't sure, start with [shadcn/ui](https://ui.shadcn.com/).

</div>

It's like buying furniture instead of cutting the wood, and there are two ways to buy it:

<Compare
  caption="Copying gives you control, and installing gives you updates."
  items={[
    { level: "good", title: "Copy the code", text: "It becomes yours, so you can change anything", note: "shadcn/ui, HyperUI, Aceternity UI" },
    { level: "good", title: "Install a package", text: "Updates come to you, but it's harder to make it look different", note: "MUI, Chakra UI, Vuetify" },
  ]}
/>

## Which One Do I Pick?

<Choose
  caption="Start from what your project already uses."
  rows={[
    { when: "React and Tailwind", pick: [{ name: "shadcn/ui", to: "https://ui.shadcn.com/" }], why: "You own the code" },
    { when: "React, and I need everything ready", pick: [{ name: "MUI", to: "https://mui.com/" }], why: "Lots of parts, with Google's look" },
    { when: "Vue", pick: [{ name: "Vuetify", to: "https://vuetifyjs.com/en/" }] },
    { when: "Only HTML and Tailwind", pick: [{ name: "HyperUI", to: "https://www.hyperui.dev/" }], why: "Copy and paste" },
    { when: "A flashy landing page", pick: [{ name: "Aceternity UI", to: "https://ui.aceternity.com/" }], why: "Big animated effects" },
  ]}
/>

## All the Links

### For React

<SiteLinks
  sites={[
    { name: "shadcn/ui", icon: "shadcn", to: "https://ui.shadcn.com/", note: "Copies clean, plain parts into your project" },
    { name: "Aceternity UI", icon: "aceternity", to: "https://ui.aceternity.com/", note: "Animated cards, backgrounds and hero sections" },
    { name: "MUI", icon: "mui", to: "https://mui.com/", note: "A big set in Google's Material Design style" },
    { name: "Chakra UI", icon: "chakra", to: "https://chakra-ui.com/", note: "Easy to style, with a big set of parts" },
    { name: "Park UI", icon: "chakra", to: "https://github.com/chakra-ui/park-ui", note: "Styled parts from the Chakra UI team" },
    { name: "React Icons", icon: "react", to: "https://react-icons.github.io/react-icons/", note: "Many icon sets in one package" },
  ]}
/>

One part worth a look is Chakra's [loading skeleton](https://chakra-ui.com/docs/components/skeleton), a grey outline that shows while the page loads.

### For Vue and Plain HTML

<SiteLinks
  sites={[
    { name: "Vuetify", icon: "vuetify", to: "https://vuetifyjs.com/en/", note: "Material Design for Vue" },
    { name: "HyperUI", icon: "hyperui", to: "https://www.hyperui.dev/", note: "Tailwind pieces to copy" },
    { name: "Sailboat UI", icon: "sailboat", to: "https://sailboatui.com/", note: "More Tailwind pieces to copy" },
    { name: "Materialize", icon: "materialize", to: "https://materializeweb.com/", note: "Material Design without React or Vue" },
  ]}
/>

**About Materialize:** the [original version](https://materializecss.com/) stopped in 2018, and volunteers carry it on at the link above.

**Need page numbers?** Sailboat UI has a ready-made [pagination](https://sailboatui.com/docs/components/pagination/) part.

### Animation

<SiteLinks
  sites={[
    { name: "Anime.js", icon: "animejs", to: "https://animejs.com/", note: "Moves things on a page, without a framework" },
  ]}
/>

For more on movement, see [UI Motion & Inspiration](./ui-motion-and-inspiration.md).
