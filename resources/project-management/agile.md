---
id: agile
title: Agile & Other Methods
sidebar_label: Agile
description: "A plain-language refresher on Agile: what it means, how it differs from Waterfall, and how Scrum, Kanban, XP and Lean compare."
tags: [agile, project-management]
---

import { Flow, Choose, Compare, Nodes } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Agile means building something in small pieces and checking with real people after each one, instead of planning everything up front and hoping it was right.

<Flow
  caption="Each trip around the loop takes days or weeks, not months."
  loop="Use what you learned to pick the next piece"
  steps={[
    { title: "Plan a little" },
    { title: "Build a little" },
    { title: "Show people" },
    { title: "Learn", note: "What was wrong or missing?" },
  ]}
/>

## If You Only Remember Four Things

1. **Agile is a way of thinking, not a method.** It has no meetings, roles or rules of its own.
2. **Scrum, Kanban and XP are methods.** They are ways to put Agile into practice.
3. **Scrum works in fixed blocks of time. Kanban is a steady flow.**
4. **Finding out early that you're wrong is the point.** Small mistakes are cheap to fix.

<Nodes
  caption="Agile is the umbrella. The methods sit under it."
  height={150}
  nodes={[
    { id: "Agile", x: 210, y: 30, on: true },
    { id: "Scrum", x: 60, y: 115 },
    { id: "Kanban", x: 165, y: 115 },
    { id: "XP", x: 260, y: 115 },
    { id: "Lean", x: 350, y: 115 },
  ]}
  edges={[["Agile", "Scrum"], ["Agile", "Kanban"], ["Agile", "XP"], ["Agile", "Lean"]]}
/>

## 1. Agile or Waterfall?

<div className="lead">

**Waterfall** finishes one stage before it starts the next. Agile does a little of every stage, again and again.

</div>

Waterfall is the older way, and it's like building a house. You can't easily move the kitchen once the walls are up.

<Compare
  caption="The big difference is when you find out something is wrong."
  items={[
    { level: "warn", title: "Waterfall", text: "Plan all of it\nDesign all of it\nBuild all of it\nTest all of it\nShow the customer", note: "Problems show up at the end" },
    { level: "good", title: "Agile", text: "Small piece, show it\nSmall piece, show it\nSmall piece, show it", note: "Problems show up in the first few weeks" },
  ]}
/>

Waterfall still makes sense when the needs are clear and won't change, such as construction or hardware.

## 2. What Agile Values

<div className="lead">

People, working software, customers and change come before processes, paperwork, contracts and plans.

</div>

In 2001, 17 developers wrote the **Agile Manifesto**. It says both columns matter, but the first one matters more:

| More important | Less important |
|---|---|
| People talking to each other | Processes and tools |
| Software that works | Thick documentation |
| Working with the customer | Arguing over the contract |
| Adapting to change | Sticking to the plan |

<details>
<summary>The 12 Principles, Shortened</summary>

1. Keep the customer happy by delivering useful software early and often.
2. Welcome changes, even late.
3. Deliver every few weeks, not every few months.
4. Business people and developers work together daily.
5. Give motivated people what they need, and trust them.
6. Talk face to face when you can.
7. Working software is the real measure of progress.
8. Work at a pace you could keep up forever.
9. Keep the code and design in good shape.
10. Keep it simple: the best work is often the work you skip.
11. The best designs come from teams that organize themselves.
12. Stop regularly to ask what to improve.

</details>

## 3. The Methods Worth Knowing

<div className="lead">

Scrum and Kanban organize the work, XP is about the code, and Lean is about cutting waste.

</div>

### Scrum: Work in Fixed Blocks

Pick some work, finish it in a set time (often two weeks), show it, repeat. It has set roles and meetings. This is the one I use, so it has [its own page](./scrum.md).

### Kanban: Work as a Steady Flow

A board with columns, and cards that move across it. The key rule is a **limit on how many cards can be in progress**. When a column is full, you help finish something instead of starting something new.

<Flow
  caption="Like a kitchen: you don't start a new order while the counter is full."
  steps={[
    { title: "To Do" },
    { title: "Doing", note: "Limit: 3 cards" },
    { title: "Review", note: "Limit: 2 cards" },
    { title: "Done" },
  ]}
/>

There are no fixed blocks of time and no set roles. It suits support and maintenance work, where priorities change every day.

### Extreme Programming (XP): How to Write the Code

Scrum says how to organize the *work*. XP says how to write the *code*: work in pairs, write tests first, merge often, keep the design simple. Many teams use both.

### Lean: Cut the Waste

Remove anything that doesn't help the customer: half-finished work, features nobody asked for, waiting, and switching between tasks. It comes from Toyota's factories, and so does Kanban.

## 4. Which One Fits?

<div className="lead">

Look at how the work arrives. If you can plan two weeks ahead, try Scrum. If it turns up without warning, try Kanban.

</div>

<Choose
  caption="Most teams borrow from more than one."
  rows={[
    { when: "Building a product, with goals you can plan a couple of weeks ahead", pick: "Scrum" },
    { when: "Support, fixes, or work that arrives without warning", pick: "Kanban" },
    { when: "The code is buggy and hard to change", pick: "XP practices", why: "On top of whatever you use now" },
    { when: "Scrum feels too rigid, but you like its meetings", pick: "Scrumban", why: "Scrum's meetings with Kanban's flow" },
    { when: "Clear needs that won't change", pick: "Waterfall" },
  ]}
/>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "Is Agile a method?", answer: "No. It's a way of thinking. Scrum and Kanban are methods that follow it." },
    { ask: "What is the biggest risk with Waterfall?", answer: "You find out what's wrong at the end, when it's expensive to fix." },
    { ask: "What is Kanban's key rule?", answer: "Limit how much is in progress. Finish something before you start something new." },
    { ask: "How do Scrum and XP fit together?", answer: "Scrum organizes the work. XP is about how to write the code." },
  ]}
/>

## Extra Details

<details>
<summary>Two Numbers Kanban Teams Watch</summary>

- **Cycle time:** how long one card takes from start to finish.
- **Throughput:** how many cards get finished in a week or month.

Scrum teams usually watch **velocity** instead: how much they finish per Sprint.

</details>

<details>
<summary>Lean's Seven Principles</summary>

Eliminate waste, amplify learning, decide as late as possible, deliver as fast as possible, empower the team, build integrity in, and see the whole.

</details>

<details>
<summary>Less Common Methods</summary>

<div className="stack">

| Method | In one line |
|---|---|
| **DSDM** | Time and cost are fixed, and the features flex. Known for **MoSCoW**: Must have, Should have, Could have, Won't have this time. |
| **Crystal** | A family of light methods, picked by team size and how serious a failure would be. |
| **FDD** | Feature-Driven Development: list the features, then plan, design and build one at a time. More design up front. |

</div>

</details>

<details>
<summary>When Many Teams Share One Product</summary>

<div className="stack">

| Name | In one line |
|---|---|
| **Nexus** | Scrum for 3 to 9 teams, plus one group that keeps their work fitting together. |
| **LeSS** | Many teams, but still one to-do list and one Product Owner. |
| **SAFe** | Heavy and detailed. Common in big companies, and often criticized as too top-down. |
| **Spotify Model** | A way to arrange people (Squads, Tribes, Chapters, Guilds). Spotify itself has moved away from parts of it. |

</div>

</details>

**Go deeper:** [Agile Manifesto](https://agilemanifesto.org/) and its [12 principles](https://agilemanifesto.org/principles.html).
