---
title: UI Libraries
description: "Ready-made buttons, menus and icons for websites: which library to pick, and links to each one."
tags: [ui, design, component-libraries, animation, frontend, icons]
---

import { Choose, Compare } from "@site/src/components/Diagrams"

A UI library gives you ready-made buttons, menus and pop-ups, so you don't build them from nothing. It's like buying furniture instead of cutting the wood.

<Compare
  caption="There are two kinds."
  items={[
    { level: "good", title: "Copy the code", text: "It becomes yours. Change anything", note: "shadcn/ui, HyperUI, Aceternity UI" },
    { level: "good", title: "Install a package", text: "Updates come to you, but it's harder to make it look different", note: "MUI, Chakra UI, Vuetify" },
  ]}
/>

## Which One Do I Pick?

<Choose
  caption="Not sure, and using React with Tailwind? Start with shadcn/ui."
  rows={[
    { when: "React and Tailwind", pick: "shadcn/ui", why: "You own the code" },
    { when: "React, and I need everything ready", pick: "MUI", why: "Lots of parts, with Google's look" },
    { when: "Vue", pick: "Vuetify" },
    { when: "Only HTML and Tailwind", pick: "HyperUI", why: "Copy and paste" },
    { when: "A flashy landing page", pick: "Aceternity UI", why: "Big animated effects" },
  ]}
/>

## All the Links

### For React

- [shadcn/ui](https://ui.shadcn.com/): copies clean, plain parts into your project
- [Aceternity UI](https://ui.aceternity.com/): animated cards, backgrounds and hero sections
- [MUI](https://mui.com/): a big set in Google's Material Design style
- [Chakra UI](https://chakra-ui.com/): easy to style, with a handy [loading skeleton](https://chakra-ui.com/docs/components/skeleton)
- [Park UI](https://github.com/chakra-ui/park-ui): styled parts from the Chakra UI team

### For Vue

- [Vuetify](https://vuetifyjs.com/en/): Material Design for Vue

### For Plain HTML

- [HyperUI](https://www.hyperui.dev/): Tailwind pieces to copy
- [Sailboat UI](https://sailboatui.com/): more Tailwind pieces, such as [page numbers](https://sailboatui.com/docs/components/pagination/)
- [Materialize](https://materializeweb.com/): Material Design without React or Vue. The [original version](https://materializecss.com/) stopped in 2018, and volunteers carry it on here

### Icons

- [React Icons](https://react-icons.github.io/react-icons/): many icon sets in one package

### Animation

- [Anime.js](https://animejs.com/): moves things on a page, without a framework

For more on movement, see [UI Motion & Inspiration](./ui-motion-and-inspiration.md).
