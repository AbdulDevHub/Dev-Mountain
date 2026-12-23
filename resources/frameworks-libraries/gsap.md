---
id: gsap
title: GSAP (GreenSock Animation Platform)
sidebar_label: GSAP
description: "A GSAP refresher in plain words: moving things, easing, timelines and scroll animations, with live demos to compare them."
tags: [animation, javascript, frontend]
---

import { Choose, Compare, Flow } from "@site/src/components/Diagrams"
import { EaseDemo, TimelineDemo } from "@site/src/components/Playground"
import QuickCheck from "@site/src/components/QuickCheck"

GSAP moves things on a web page. You say **what**, **where to** and **how long**, and it works out every step in between.

<Flow
  caption="One movement is called a tween."
  steps={[
    { title: "What", note: "\".box\"" },
    { title: "Where to", note: "x: 200" },
    { title: "How long", note: "duration: 1" },
    { title: "What it feels like", note: "ease: \"power2.out\"" },
  ]}
/>

```js
gsap.to(".box", { x: 200, duration: 1, ease: "power2.out" });
```

## If You Only Remember Five Things

1. **`to`** goes from now to there. **`from`** starts there and comes back to now.
2. **Move with `x`, `y`, `scale`, `rotation` and `opacity`.** Moving `left`, `top` or `width` can stutter.
3. **`.out` for arriving, `.in` for leaving.**
4. **More than one step? Use a timeline.**
5. **Register plugins first,** or they do nothing.

## 1. The Four Commands

<Compare
  caption="The finished look comes from your CSS. from() ends there."
  items={[
    { level: "good", title: "gsap.to", text: "now -> x: 200", note: "Hover, click, leaving" },
    { level: "good", title: "gsap.from", text: "opacity: 0 -> now", note: "Things appearing" },
    { level: "ok", title: "gsap.fromTo", text: "x: 0 -> x: 200", note: "You set both ends" },
    { level: "ok", title: "gsap.set", text: "x: 200, right away", note: "No movement" },
  ]}
/>

| Setting | What it does |
|---|---|
| `duration`, `delay` | Seconds. Without a duration, it takes 0.5 |
| `ease` | How it speeds up and slows down |
| `repeat: -1` | Forever |
| `yoyo: true` | Goes back again on each repeat |
| `stagger: 0.1` | With several items, each starts 0.1 seconds after the last |
| `onComplete` | A function to run at the end |

## 2. Easing: What It Feels Like

Real things don't start and stop at full speed. Both balls take the same time.

<EaseDemo />

The number after `power` is the strength, from 1 (gentle) to 4 (sharp).

## 3. Timelines: One After Another

A timeline plays tweens in order. The last value says **when** the next one starts.

<TimelineDemo />

| Write this | It starts |
|---|---|
| Nothing | At the end of the timeline |
| `"-=0.3"` | 0.3 seconds before the end |
| `"+=0.2"` | 0.2 seconds after the end |
| `"<"` | With the previous one |
| `">"` | When the previous one ends |
| `1.5` | 1.5 seconds in |
| `"intro"` | At a label you added with `tl.addLabel("intro")` |

```js
const tl = gsap.timeline({ defaults: { duration: 0.6, ease: "power2.out" } });

tl.from(".title", { opacity: 0, y: 30 })
  .from(".subtitle", { opacity: 0, y: 20 }, "-=0.3")
  .from(".button", { opacity: 0, scale: 0.8 }, "-=0.3");
```

You can control all of it together: `tl.pause()`, `tl.play()`, `tl.reverse()`.

## 4. Scrolling

**ScrollTrigger** links an animation to the page's scroll.

```js
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

gsap.from(".card", {
  opacity: 0,
  y: 60,
  scrollTrigger: {
    trigger: ".card",
    start: "top 85%",       // when the card's top is 85% down the screen
  },
});
```

<Choose
  caption="Two different ideas."
  rows={[
    { when: "Play it when it comes into view", pick: "Just start", why: "As above" },
    { when: "Scrolling moves it, forwards and backwards", pick: "scrub: true", why: "Also set an end" },
    { when: "Hold the section still while it plays", pick: "pin: true" },
    { when: "See where it starts and ends", pick: "markers: true", why: "Remove it before you publish" },
  ]}
/>

## 5. With React

Use `useGSAP` instead of `useEffect`. It cleans up for you.

```bash
npm install gsap @gsap/react
```

```jsx
import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export function Spinner() {
  const box = useRef(null);

  useGSAP(
    () => {
      gsap.to(".dot", { rotation: 360, duration: 2, repeat: -1, ease: "none" });
    },
    { scope: box }          // ".dot" only means the ones in here
  );

  return <div ref={box}><div className="dot">★</div></div>;
}
```

To run it again when something changes, add `dependencies: [value]` next to `scope`.

**Animating on a click?** Wrap that function in `contextSafe`, so it's cleaned up too: `const { contextSafe } = useGSAP({ scope: box })`.

## 6. Respect People Who Get Dizzy

Some people ask their computer for less movement. Check before you animate:

```js
gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
  gsap.from(".hero", { y: 60, opacity: 0 });
});
```

## 7. When It Breaks

<Choose
  caption="Match the symptom."
  rows={[
    { when: "A plugin does nothing", pick: "gsap.registerPlugin(...)" },
    { when: "from() ends in the wrong place", pick: "Fix the CSS", why: "It ends at whatever the CSS says" },
    { when: "It flashes before it animates", pick: "Hide it in CSS, then animate autoAlpha", why: "visibility: hidden, then from { autoAlpha: 0 }" },
    { when: "Scroll positions are off", pick: "ScrollTrigger.refresh()", why: "Images or fonts changed the height" },
    { when: "It runs twice in React", pick: "Use useGSAP" },
    { when: "It jumps when it starts", pick: "Remove the CSS transition", why: "The two fight over the same thing" },
    { when: "It stutters", pick: "Animate x and y, not left and top" },
  ]}
/>

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "What's the difference between to and from?", answer: "to goes from how it is now to your values. from starts at your values and ends at how it is now." },
    { ask: "Which ease for a menu sliding in?", answer: "One ending in .out, so it arrives fast and settles." },
    { ask: "What does \"-=0.3\" do in a timeline?", answer: "Starts 0.3 seconds before the end, so the two overlap." },
    { ask: "Why x instead of left?", answer: "The browser can move it without working out the layout again, so it's smoother." },
    { ask: "Your scroll animation does nothing. What did you forget?", answer: "Probably gsap.registerPlugin(ScrollTrigger)." },
  ]}
/>

## Extra Details

<details>
<summary>Do I even need it?</summary>

For one simple hover or fade, a CSS transition is enough. Reach for GSAP when you have several steps, scroll effects, or drawings that move.

It's free, including the plugins that used to cost money, since [Webflow bought it](https://gsap.com/pricing/). It isn't open source, though: the licence doesn't let you use it to build a tool that competes with Webflow's.

</details>

<details>
<summary>More plugins</summary>

| Plugin | What it does |
|---|---|
| `SplitText` | Animates letters, words or lines one by one |
| `Flip` | Smoothly moves things to a new layout |
| `Draggable` | Lets people drag things |
| `DrawSVG`, `MorphSVG` | Draws a line, or turns one shape into another |
| `MotionPathPlugin` | Moves something along a curve |
| `ScrollSmoother` | Makes scrolling glide |

</details>

<details>
<summary>Stagger patterns</summary>

```js
gsap.from(".tile", {
  opacity: 0,
  scale: 0.5,
  stagger: { each: 0.05, from: "center", grid: "auto" },
});
```

`from` can be `"start"`, `"center"`, `"edges"`, `"end"` or `"random"`.

</details>

<details>
<summary>Cleaning up without React</summary>

When part of the page goes away, stop its animations, or they pile up.

```js
const ctx = gsap.context(() => {
  gsap.to(".box", { x: 100 });
});

ctx.revert();        // later: stops everything made inside, and undoes it
```

</details>

**Go deeper:** [GSAP docs](https://gsap.com/docs/v3/), the [ease visualizer](https://gsap.com/docs/v3/Eases), [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) and [GSAP with React](https://gsap.com/resources/React/).
