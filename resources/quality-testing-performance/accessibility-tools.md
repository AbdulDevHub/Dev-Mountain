---
id: accessibility-tools
title: Web Accessibility (a11y)
sidebar_label: Accessibility
description: "An accessibility refresher in plain words: the fixes that matter most, a five-minute check, and which tool to use when."
tags: [accessibility, a11y, testing, qa, screen-readers, wcag]
---

import { Choose, Compare, Flow, Tiers } from "@site/src/components/Diagrams"
import { ContrastSamples } from "@site/src/components/CodeFilms"
import QuickCheck from "@site/src/components/QuickCheck"

Accessibility means everyone can use your site, including people who can't see the screen, can't use a mouse, or can't hear the video. It's like a ramp at a door: someone needs it, and it helps the person with a suitcase too. It's often written **a11y**, for "a", 11 letters, "y".

Only have five minutes? Do [this check](#3-a-five-minute-check).

<Flow
  play
  caption="A screen reader reads your HTML, not how it looks."
  steps={[
    { title: "Your HTML", note: "<button>Save</button>" },
    { title: "The browser", note: "A button named Save" },
    { title: "The screen reader", note: "\"Save, button\"" },
    { title: "The person", note: "Knows what it does" },
  ]}
/>

## If You Only Remember Five Things

1. **Use the right HTML tag.** A real `<button>` works with a keyboard, and a clickable `<div>` doesn't.
2. **Give everything a name:** `alt` for pictures, `<label>` for boxes, words for icon buttons.
3. **Try it with only the keyboard,** and check that you always see where you are.
4. **Make text dark enough,** and never use colour alone to say something.
5. **Tools find only some of the problems,** so try it yourself too.

## 1. Can People Read It?

<div className="lead">

Normal text needs a contrast of at least **4.5**. Large text and icons need at least **3**.

</div>

**Contrast** compares how bright two colours are, from 1 (the same) to 21 (black on white). Here are five pairs:

<ContrastSamples />

"Large" means about 24px, or about 19px in bold. To check your own colours, use the [WebAIM contrast checker](https://webaim.org/resources/contrastchecker/).

## 2. The Fixes That Matter Most

<div className="lead">

Use real buttons, give every box a label, and give every icon button a name.

</div>

### A Real Button

```html
<!-- Bad: Tab skips it -->
<div onclick="save()">Save</div>

<!-- Good: works with Tab, Enter and Space -->
<button onclick="save()">Save</button>
```

### A Box With a Label

```html
<!-- Bad: the hint vanishes when you type -->
<input placeholder="Email">

<!-- Good: clicking the word works too -->
<label>Email <input type="email"></label>
```

### An Icon Button With a Name

```html
<!-- Bad: might be read as "times", or as nothing -->
<button>✕</button>

<!-- Good: read as "Close, button" -->
<button aria-label="Close">✕</button>
```

### Pictures and Hidden Things

<div className="stack">

| For | Write | Good to know |
|---|---|---|
| A picture that says something | `alt="Sales doubled in May"` | Say what matters, not "a chart" |
| A picture that's only decoration | `alt=""` | Screen readers skip it |
| Hiding something from everyone | `display: none` | Screen readers don't read it either |

</div>

**ARIA** attributes like `aria-label` add information for screen readers. They only change what's **said**, not what **works**, so reach for the right HTML tag first.

## 3. A Five-Minute Check

<div className="lead">

You don't need to install anything. Do this on any page you make.

</div>

1. **Put the mouse away.** Press `Tab` through the page. Can you reach everything, in a sensible order, and see where you are?
2. **Open a menu or pop-up.** Does `Esc` close it, and do you land back where you were?
3. **Zoom to 200%** with `Ctrl` and `+`. Is anything cut off or overlapping?
4. **Imagine it in black and white.** Can you still tell an error from a success?
5. **Run Lighthouse** in Chrome: `F12`, then the Lighthouse tab.

## 4. What Tools Can and Can't Find

<div className="lead">

A perfect score doesn't mean people can use it, because a tool can't tell if something makes sense.

</div>

<Compare
  caption="Use both: the tool first, then you."
  items={[
    { level: "good", title: "A tool can find", text: "Missing alt text, faint text, boxes with no label" },
    { level: "warn", title: "Only a person can find", text: "Alt text that's wrong, a confusing order, a menu you can't escape" },
  ]}
/>

**How much do they catch?** A UK government test in 2017 found that the best tool caught [about 40%](https://accessibility.blog.gov.uk/2017/02/24/what-we-found-when-we-tested-tools-on-the-worlds-least-accessible-webpage/) of the problems. The company behind axe [says 57%](https://www.deque.com/blog/automated-testing-study-identifies-57-percent-of-digital-accessibility-issues), counting in a different way. Either way, a lot is left for you.

## 5. Which Tool Do I Pick?

<div className="lead">

Start with axe DevTools and WAVE. Both are free browser extensions.

</div>

<Choose
  caption="What do you want to do?"
  rows={[
    { when: "Check the page I'm looking at", pick: [{ name: "axe DevTools", to: "https://www.deque.com/axe/devtools/" }], why: "Browser extension. Says what's wrong and how to fix it" },
    { when: "See the problems marked on the page", pick: [{ name: "WAVE", to: "https://wave.webaim.org/" }], why: "Browser extension, or paste an address" },
    { when: "Get a quick score", pick: [{ name: "Lighthouse", to: "https://developer.chrome.com/docs/lighthouse/overview" }], why: "Already in Chrome" },
    { when: "Be walked through a full check", pick: [{ name: "Accessibility Insights", to: "https://accessibilityinsights.io/" }], why: "Step by step, by Microsoft" },
    { when: "Get warned while I type", pick: [{ name: "eslint-plugin-jsx-a11y", to: "https://github.com/jsx-eslint/eslint-plugin-jsx-a11y" }], why: "For React" },
    { when: "Check every change on GitHub", pick: [{ name: "@axe-core/playwright", to: "https://www.npmjs.com/package/@axe-core/playwright" }, { name: "Pa11y", to: "https://pa11y.org/" }], why: "Fails the build when something breaks" },
    { when: "Check colours before I build", pick: [{ name: "Stark", to: "https://www.getstark.co/" }], why: "Works inside Figma" },
    { when: "Hear what a blind person hears", pick: [{ name: "A screen reader", to: "/resources/quality-testing-performance/accessibility-tools#6-try-a-screen-reader" }], why: "NVDA or VoiceOver, in the next section" },
  ]}
/>

## 6. Try a Screen Reader

<div className="lead">

A screen reader reads the page out loud. Ten minutes with one teaches you more than any article.

</div>

<Choose
  caption="Which one, for your device?"
  rows={[
    { when: "Windows", pick: [{ name: "NVDA", to: "https://www.nvaccess.org/" }], why: "Free. Often tested with Firefox or Chrome" },
    { when: "Mac or iPhone", pick: "VoiceOver", why: "Built in. Test with Safari" },
    { when: "Android", pick: "TalkBack", why: "Built in" },
    { when: "Chromebook", pick: "ChromeVox", why: "Built in" },
    { when: "Windows at a big company", pick: "JAWS", why: "Paid, and very common at work" },
  ]}
/>

### First Steps With NVDA

| Press | To |
|---|---|
| `Tab` | Move through links and buttons |
| `H` | Jump between headings |
| Down arrow | Read on |
| `Ctrl` | Make it stop talking |

## 7. When to Check

<div className="lead">

Check a little at every step, because problems are cheaper to fix early.

</div>

<Flow
  play
  caption="What to check at each step."
  loop="Every change goes through it again."
  steps={[
    { title: "Designing", note: "Colours: Stark" },
    { title: "Coding", note: "Warnings as you type" },
    { title: "In the browser", note: "axe, then the keyboard" },
    { title: "Before release", note: "A screen reader and zoom" },
    { title: "On every push", note: "Automatic checks" },
  ]}
/>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "Why is a clickable div a problem?", answer: "The keyboard can't reach it, and a screen reader doesn't say it's a button. A real button does both for free." },
    { ask: "Lighthouse gives you 100. Are you done?", answer: "No, because tools miss a lot. Try it with the keyboard and a screen reader too." },
    { ask: "What contrast does normal text need?", answer: "At least 4.5. Large text and icons need 3." },
    { ask: "What alt text does a decorative swirl need?", answer: "An empty one: alt=\"\". Then the screen reader skips it. Leaving alt out can make it read the file name." },
    { ask: "What's the quickest check you can do right now?", answer: "Put the mouse away and press Tab through the page." },
  ]}
/>

## Extra Details

<details>
<summary>What Is WCAG?</summary>

The official rules for accessible websites. Many laws point to them.

<Tiers
  caption="There are three levels. Aim for AA."
  tiers={[
    { level: "bad", range: "A", title: "The least", note: "Without it, some people can't use the site at all" },
    { level: "good", range: "AA", title: "The usual goal", note: "What most laws and companies ask for" },
    { level: "ok", range: "AAA", title: "The strictest", note: "Great for some pages, not realistic for all" },
  ]}
/>

The rules group into four ideas. People must be able to **notice** it, **use** it, **understand** it, and open it with **whatever tool they have**.

</details>

<details>
<summary>Other Tools People Use</summary>

These aren't testing tools. They're what some of your visitors rely on.

<div className="stack">

| Need | Tools |
|---|---|
| Making things bigger | Windows Magnifier and macOS Zoom (built in), ZoomText (paid) |
| Controlling it by voice | Voice Access on Windows and Voice Control on Apple (built in), Dragon (paid) |
| Describing the world | Be My Eyes (volunteers and AI, free), Google Lookout (Android, free) |

</div>

**For voice control,** the name should match the words people see. If a button shows "Send" but its `aria-label` is "Submit form", saying "click Send" may do nothing.

</details>

<details>
<summary>More Tools for Automatic Checks</summary>

<div className="stack">

| Tool | Use it when |
|---|---|
| `@axe-core/playwright` | You already test with [Playwright](./software-testing.md) |
| `cypress-axe` | You already test with Cypress |
| Pa11y | You want one command that checks a list of pages |
| [Guidepup](https://www.guidepup.dev/) | You want a test to drive a real screen reader |
| axe DevTools Linter | You want warnings in VS Code or on pull requests |
| JAWS Inspect | You want what JAWS says as text, for a bug report (paid) |

</div>

Many of these use the same engine underneath, called **axe-core**, so running three of them won't find three times as much.

</details>

**Go deeper:** [WCAG quick reference](https://www.w3.org/WAI/WCAG22/quickref/) and [how to build menus, tabs and pop-ups properly](https://www.w3.org/WAI/ARIA/apg/).
