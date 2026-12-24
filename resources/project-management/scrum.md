---
id: scrum
title: Scrum
sidebar_label: Scrum
description: "A plain-language refresher on Scrum: the Sprint loop, who does what, each meeting, and the common mistakes."
tags: [agile, scrum, project-management]
---

import { Flow, Bars, Choose, Compare } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Scrum is a way for a small team to build something in short rounds. Each round, called a **Sprint**, ends with something that works.

<Flow
  caption="One Sprint. Two weeks is the most common length, and one month is the longest."
  loop="The next Sprint starts right away"
  steps={[
    { title: "Sprint Planning", note: "What will we finish, and why?" },
    { title: "Build", note: "With a 15-minute Daily Scrum" },
    { title: "Sprint Review", note: "Show it and get feedback" },
    { title: "Retrospective", note: "How can we work better?" },
  ]}
/>

## If You Only Remember Five Things

1. **Short rounds, each ending with something that works.**
2. **Three roles:** the Product Owner picks *what*, the Developers decide *how*, and the Scrum Master helps it all run well.
3. **The Review is about the product. The Retrospective is about the team.**
4. **"Done" has a written meaning** that everyone agrees on.
5. **The Scrum Master is a coach, not a boss.**

Scrum is one way of being [Agile](./agile.md). That page covers Kanban and the others.

## 1. Who Does What

<div className="lead">

The Product Owner decides what comes first, the Developers build it, and the Scrum Master clears the way.

</div>

Think of a restaurant.

<div className="stack">

| Role | In a restaurant | What they do |
|---|---|---|
| **Product Owner** | Decides what goes on the menu | Puts the work in order of value. One person, not a committee. |
| **Developers** | The cooks | Decide how to build it and who does what. Includes testers and designers. |
| **Scrum Master** | Keeps the kitchen running smoothly | Coaches the team and clears away problems. Doesn't hand out tasks. |

</div>

It's all one team, usually 10 people or fewer.

## 2. The Meetings

<div className="lead">

There are four: one to plan, a short one each day, one to show the work, and one to improve how you work.

</div>

<Choose
  caption="Each meeting answers one question."
  rows={[
    { when: "What will we finish this Sprint, and why?", pick: "Sprint Planning", why: "The whole team, at the start" },
    { when: "Are we still on track today?", pick: "Daily Scrum", why: "Developers, 15 minutes a day" },
    { when: "Did we build the right thing?", pick: "Sprint Review", why: "With the people who use or pay for it" },
    { when: "How can we work better next time?", pick: "Retrospective", why: "The team, at the very end" },
  ]}
/>

<Bars
  caption="The longest each meeting should take in a two-week Sprint. For a one-month Sprint, double the first three. The Daily Scrum stays at 15 minutes."
  bars={[
    { label: "Sprint Planning", value: 240, display: "4 hours" },
    { label: "Sprint Review", value: 120, display: "2 hours" },
    { label: "Retrospective", value: 90, display: "1.5 hours" },
    { label: "Daily Scrum", value: 15, display: "15 minutes" },
  ]}
/>

<details>
<summary>More About Each Meeting</summary>

**Sprint Planning** answers three things in order: why this Sprint matters (the **Sprint Goal**), what can be finished, and how it will get done.

**Daily Scrum** is for the Developers. "What I did, what I'll do, what's in my way" is one popular format, not a rule.

**Sprint Review** is a working session, not only a demo. The to-do list often changes because of it.

**Retrospective** looks at people, tools and how you work together. Pick the most useful improvements and act on them soon.

**During a Sprint:** don't make changes that put the Sprint Goal at risk, and don't lower the quality to finish on time.

**Cancelling a Sprint:** only the Product Owner can, and only when the Sprint Goal no longer makes sense.

</details>

## 3. The Three Things You Keep

<div className="lead">

A list of everything you might do, a list for this Sprint, and the finished result.

</div>

<Flow
  caption="Work moves from a wish list to something real."
  steps={[
    { title: "Product Backlog", note: "Everything we might do, in order" },
    { title: "Sprint Backlog", note: "What we picked for this Sprint, and the plan" },
    { title: "Increment", note: "The finished, working result" },
  ]}
/>

**Definition of Done** is a checklist that says when work is really finished, such as "tested, reviewed and documented". If something doesn't meet it, it isn't done and isn't shown at the Review.

<Compare
  caption="Why the checklist matters."
  items={[
    { level: "warn", title: "Without one", text: "\"It's done, I just need to test it.\"", note: "Everyone means something different" },
    { level: "good", title: "With one", text: "Code reviewed\nTests pass\nDocs updated", note: "Done means done" },
  ]}
/>

<details>
<summary>Each One Has a Goal Attached</summary>

| What you keep | What it aims at |
|---|---|
| **Product Backlog** | **Product Goal:** where the product is heading. One at a time. |
| **Sprint Backlog** | **Sprint Goal:** the reason for this Sprint. |
| **Increment** | **Definition of Done:** the quality bar. |

</details>

## 4. Words You'll Hear

<div className="lead">

These aren't official Scrum, but nearly every team uses them.

</div>

<div className="stack">

| Word | Meaning |
|---|---|
| **User story** | A feature from the user's side: *"As a [who], I want [what], so that [why]."* |
| **Epic** | A big piece of work, split into several stories |
| **Story points** | A rough size, not hours. A 5 is bigger than a 3. |
| **Velocity** | How many points the team usually finishes per Sprint. For planning, not for judging people. |
| **Refinement** | Tidying the to-do list before planning: adding detail, splitting, sizing |
| **Spike** | A short, time-limited investigation when you don't know enough to plan |
| **Burndown chart** | A line showing how much work is left |
| **Technical debt** | Shortcuts taken now that cost more time later |

</div>

## 5. Signs It's Going Wrong

<div className="lead">

The meetings still happen, but nobody learns or changes anything because of them.

</div>

<div className="stack">

| You notice | What's happening |
|---|---|
| All the meetings happen, but nothing ever changes | **Zombie Scrum:** going through the motions |
| The Scrum Master hands out tasks | They've become a manager, so the team stops deciding for itself |
| Several people argue over priorities | There's no single Product Owner |
| Management wants velocity to go up | People inflate the numbers, or cut corners |
| The Retrospective keeps getting skipped | You've dropped the one meeting that makes the rest better |
| The Sprint length keeps changing | You can't build a rhythm or plan ahead |
| Months of design first, months of testing after | **Water-Scrum-Fall:** Waterfall with Scrum in the middle |

</div>

## 6. Scrum or Kanban?

<div className="lead">

Scrum works in fixed blocks of time, and Kanban is a steady flow. Choose by how your work arrives.

</div>

<div className="stack">

| | Scrum | Kanban |
|---|---|---|
| **Rhythm** | Fixed Sprints | Steady flow |
| **Roles** | Three | None required |
| **New work mid-way** | Usually waits for the next Sprint | Can start when there's room |
| **What limits you** | Time | How many things are in progress |
| **What you measure** | Velocity | Time per item |

</div>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What's the difference between the Review and the Retrospective?", answer: "The Review is about the product. The Retrospective is about how the team works." },
    { ask: "Who decides what to build, and who decides how?", answer: "The Product Owner decides what comes first. The Developers decide how." },
    { ask: "How long is the Daily Scrum, and who is it for?", answer: "15 minutes, for the Developers." },
    { ask: "A feature works but hasn't been tested. Is it done?", answer: "Check the Definition of Done. If testing is on the list, no." },
    { ask: "Why shouldn't velocity be a target?", answer: "People inflate their estimates to hit it, and then it's useless for planning." },
  ]}
/>

## Extra Details

<details>
<summary>Why Scrum Works: Look, Then Adjust</summary>

Scrum assumes you can't predict everything, so you learn by doing. The formal name is **empiricism**, and it has three parts:

- **Transparency:** everyone can see the real state of the work.
- **Inspection:** check it often.
- **Adaptation:** change course as soon as something is off.

</details>

<details>
<summary>The Five Values</summary>

**Commitment, Focus, Openness, Respect, Courage.** To remember them: C.F.O.R.C.

</details>

<details>
<summary>Writing Good Stories and Getting Them Ready</summary>

**INVEST** is a checklist for a good story: Independent, Negotiable, Valuable, Estimable, Small, Testable.

**Definition of Ready** is an unofficial checklist for starting work, such as "the size is known and nothing is blocking it".

**Point scale:** many teams use 1, 2, 3, 5, 8, 13. The gaps grow because big things are harder to guess.

</details>

**Go deeper:** the official [Scrum Guide](https://scrumguides.org/) is short, and [Scrum.org](https://www.scrum.org/) has more. For several teams on one product, see the fold-out on the [Agile page](./agile.md#extra-details).
