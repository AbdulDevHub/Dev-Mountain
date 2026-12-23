---
id: accessibility-tools
title: Web Accessibility (a11y)
sidebar_label: Accessibility
description: "An accessibility refresher in plain words: the fixes that matter most, a five-minute check, and which tool to use when."
tags: [accessibility, a11y, testing, qa, screen-readers, wcag]
---

import { Choose, Compare, Flow, Tiers } from "@site/src/components/Diagrams"
import { ContrastChecker } from "@site/src/components/Playground"
import QuickCheck from "@site/src/components/QuickCheck"

Accessibility means everyone can use your site: people who can't see the screen, can't use a mouse, or can't hear the video. It's like a ramp at a door. Someone needs it, and it helps the person with a suitcase too.

It's often written **a11y**: "a", 11 letters, "y".

<Flow
  caption="A screen reader reads your HTML, not how it looks."
  steps={[
    { title: "Your HTML", note: "<button>Save</button>" },
    { title: "The browser", note: "A button named Save" },
    { title: "The screen reader", note: "\"Save, button\"" },
    { title: "The person", note: "Knows what it does" },
  ]}
/>

## If You Only Remember Five Things

1. **Use the right HTML tag.** A real `<button>` works with a keyboard. A clickable `<div>` doesn't.
2. **Give everything a name:** `alt` for pictures, `<label>` for boxes, words for icon buttons.
3. **Try it with only the keyboard.** You should always see where you are.
4. **Make text dark enough,** and never use colour alone to say something.
5. **Tools find only some of the problems.** You have to try it yourself too.

## 1. Can People Read It?

**Contrast** compares how bright two colours are, from 1 (the same) to 21 (black on white).

<ContrastChecker />

"Large" means about 24px, or about 19px in bold.

## 2. The Fixes That Matter Most

<Compare
  caption="Before and after."
  items={[
    { level: "bad", title: "A div that looks like a button", text: "<div onclick=\"save()\">Save</div>", note: "Tab skips it" },
    { level: "good", title: "A real button", text: "<button onclick=\"save()\">Save</button>", note: "Works with Tab, Enter and Space" },
    { level: "bad", title: "A box with no label", text: "<input placeholder=\"Email\">", note: "The hint vanishes when you type" },
    { level: "good", title: "A labelled box", text: "<label>Email <input type=\"email\"></label>", note: "Clicking the word works too" },
    { level: "bad", title: "An icon button with no words", text: "<button>✕</button>", note: "Might be read as \"times\" or nothing" },
    { level: "good", title: "An icon button with a name", text: "<button aria-label=\"Close\">✕</button>", note: "Read as \"Close, button\"" },
  ]}
/>

**For pictures:** say what matters, like `alt="Sales doubled in May"`. If it's only decoration, use `alt=""`, so it's skipped.

**Hiding things:** `display: none` hides something from everyone, screen readers included.

**ARIA** attributes like `aria-label` add information for screen readers. They only change what's **said**, not what **works**. So reach for the right HTML tag first.

## 3. A Five-Minute Check

No tools to install. Do this on any page you make:

1. **Put the mouse away.** Press `Tab` through the page. Can you reach everything, in a sensible order, and see where you are?
2. **Open a menu or pop-up.** Does `Esc` close it, and do you land back where you were?
3. **Zoom to 200%** with `Ctrl` and `+`. Is anything cut off or overlapping?
4. **Imagine it in black and white.** Can you still tell an error from a success?
5. **Run Lighthouse** in Chrome: `F12`, then the Lighthouse tab.

## 4. What Tools Can and Can't Find

<Compare
  caption="A perfect score doesn't mean people can use it."
  items={[
    { level: "good", title: "A tool can find", text: "Missing alt text, faint text, boxes with no label" },
    { level: "warn", title: "Only a person can find", text: "Alt text that's wrong, a confusing order, a menu you can't escape" },
  ]}
/>

How much do they catch? A UK government test in 2017 found the best tool caught [about 40%](https://accessibility.blog.gov.uk/2017/02/24/what-we-found-when-we-tested-tools-on-the-worlds-least-accessible-webpage/) of the problems. The company behind axe [says 57%](https://www.deque.com/blog/automated-testing-study-identifies-57-percent-of-digital-accessibility-issues), counting in a different way. Either way, a lot is left for you.

## 5. Which Tool Do I Pick?

<Choose
  caption="Start with the first two. They're free."
  rows={[
    { when: "Check the page I'm looking at", pick: "axe DevTools", why: "Browser extension. Says what's wrong and how to fix it" },
    { when: "See the problems marked on the page", pick: "WAVE", why: "Browser extension, or paste an address" },
    { when: "Get a quick score", pick: "Lighthouse", why: "Already in Chrome" },
    { when: "Be walked through a full check", pick: "Accessibility Insights", why: "Step by step, by Microsoft" },
    { when: "Get warned while I type", pick: "eslint-plugin-jsx-a11y", why: "For React" },
    { when: "Check every change on GitHub", pick: "@axe-core/playwright or Pa11y", why: "Fails the build when something breaks" },
    { when: "Check colours before I build", pick: "Stark", why: "Works inside Figma" },
    { when: "Hear what a blind person hears", pick: "NVDA or VoiceOver", why: "See the next section" },
  ]}
/>

## 6. Try a Screen Reader

A screen reader reads the page out loud. Ten minutes with one teaches you more than any article.

<Choose
  caption="Which one, for your device?"
  rows={[
    { when: "Windows", pick: "NVDA", why: "Free. Often tested with Firefox or Chrome" },
    { when: "Mac or iPhone", pick: "VoiceOver", why: "Built in. Test with Safari" },
    { when: "Android", pick: "TalkBack", why: "Built in" },
    { when: "Chromebook", pick: "ChromeVox", why: "Built in" },
    { when: "Windows at a big company", pick: "JAWS", why: "Paid, and very common at work" },
  ]}
/>

**First steps with NVDA:** press `Tab` to move through links and buttons, `H` to jump between headings, the down arrow to read on, and `Ctrl` to make it stop talking.

## 7. When to Check

<Flow
  caption="Earlier is cheaper. Don't leave it all for the end."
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

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "Why is a clickable div a problem?", answer: "The keyboard can't reach it, and a screen reader doesn't say it's a button. A real button does both for free." },
    { ask: "Lighthouse gives you 100. Are you done?", answer: "No. Tools miss a lot. Try it with the keyboard and a screen reader." },
    { ask: "What contrast does normal text need?", answer: "At least 4.5. Large text and icons need 3." },
    { ask: "What alt text does a decorative swirl need?", answer: "An empty one: alt=\"\". Then the screen reader skips it. Leaving alt out can make it read the file name." },
    { ask: "What's the quickest check you can do right now?", answer: "Put the mouse away and press Tab through the page." },
  ]}
/>

## Extra Details

<details>
<summary>What is WCAG?</summary>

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
<summary>Other tools people use</summary>

These aren't testing tools. They're what some of your visitors rely on.

| Need | Tools |
|---|---|
| Making things bigger | Windows Magnifier and macOS Zoom (built in), ZoomText (paid) |
| Controlling it by voice | Voice Access on Windows and Voice Control on Apple (built in), Dragon (paid) |
| Describing the world | Be My Eyes (volunteers and AI, free), Google Lookout (Android, free) |

**For voice control,** the name should match the words people see. If a button shows "Send" but its `aria-label` is "Submit form", saying "click Send" may do nothing.

</details>

<details>
<summary>More tools for automatic checks</summary>

| Tool | Use it when |
|---|---|
| `@axe-core/playwright` | You already test with [Playwright](./software-testing.md) |
| `cypress-axe` | You already test with Cypress |
| Pa11y | You want one command that checks a list of pages |
| Guidepup | You want a test to drive a real screen reader |
| axe DevTools Linter | You want warnings in VS Code or on pull requests |
| JAWS Inspect | You want what JAWS says as text, for a bug report (paid) |

Many of these use the same engine underneath, called **axe-core**, so running three of them won't find three times as much.

</details>

**Go deeper:** [WCAG quick reference](https://www.w3.org/WAI/WCAG22/quickref/), [how to build menus, tabs and pop-ups properly](https://www.w3.org/WAI/ARIA/apg/), [axe DevTools](https://www.deque.com/axe/devtools/), [WAVE](https://wave.webaim.org/), [Accessibility Insights](https://accessibilityinsights.io/), [NVDA](https://www.nvaccess.org/), [Stark](https://www.getstark.co/), [Pa11y](https://pa11y.org/) and [Guidepup](https://www.guidepup.dev/).
