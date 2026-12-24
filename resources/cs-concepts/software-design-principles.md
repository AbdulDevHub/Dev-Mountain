---
id: software-design-principles
title: "Software Design: Code That's Easy to Change"
sidebar_label: Software Design Principles
description: "SOLID, clean code and architecture in plain words: how to write software that doesn't fight you when plans change."
tags: [software-engineering, solid, clean-code, architecture, microservices]
---

import { Choose, Compare, Flow, Nest } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Good design has one test: **when the plan changes, how much code do you have to touch?** And the plan always changes.

Think of a kitchen. If the plates, pans and spices each have their own place, anyone can cook. If everything is in one drawer, every meal starts with a search.

## If You Only Remember Five Things

1. **Keep things that change together in one place,** and things that don't, apart.
2. **Each piece does one job,** and its name says which.
3. **Depend on a promise, not on a particular thing.** ("Something that can save", not "this database".)
4. **Don't build for a future you're only guessing at.**
5. **Start with one simple app.** Split it when it hurts, not before.

## 1. Two Words Worth Knowing

<div className="lead">

You want high **cohesion** and low **coupling**. Nearly every rule on this page is a way to get those two.

</div>

<div className="stack">

| Word | Means | You want it |
|---|---|---|
| **Cohesion** | How well the things inside one piece belong together | High |
| **Coupling** | How much pieces depend on each other's insides | Low |

</div>

## 2. SOLID

<div className="lead">

SOLID is five rules for classes. If you only use one, use the last: depend on a promise, and be handed the real thing.

</div>

<div className="stack">

| Letter | In plain words | You're breaking it when |
|---|---|---|
| **S**ingle responsibility | One reason to change | The class name has "And" or "Manager" in it |
| **O**pen/closed | Add new behaviour without editing old code | Every new type means another `if` in five files |
| **L**iskov substitution | A child can stand in for its parent with no surprises | A `Penguin` is a `Bird`, but `fly()` crashes |
| **I**nterface segregation | Small, focused promises | You write empty methods just to satisfy an interface |
| **D**ependency inversion | Depend on a promise, and be handed the real thing | `new MySqlDatabase()` deep inside your logic |

</div>

Here is that last one in code. The shop is handed something that can charge money, and it doesn't care what:

```python
class Shop:
    def __init__(self, payments):  # handed in, not created here
        self.payments = payments

    def buy(self, amount):
        ok = self.payments.charge(amount)
        return "thanks" if ok else "try another card"

class FakePayments:                # for tests: no real money
    def charge(self, amount):
        return amount < 100

Shop(FakePayments()).buy(20)  # 'thanks'
```

That's **dependency injection**. You can test the shop without a bank, and change banks without touching it.

**Prefer "has a" to "is a",** because building an object out of smaller parts (composition) bends more easily than a tall family tree of classes (inheritance).

For ready-made solutions, see [Design Patterns](./design-patterns.md).

## 3. Clean Code

<div className="lead">

Write code that reads like a sentence. If it needs a comment to explain *what* it does, try a better name first.

</div>

<Compare
  caption="The same check. One of them needs no comment."
  items={[
    { level: "bad", title: "What is this?", text: "if (u.a > 17 && u.s == 2)" },
    { level: "good", title: "Oh, that", text: "if (user.isAdult()\n    && user.isActive())" },
  ]}
/>

- **Names say what, and comments say why.**
- **Keep functions small,** with one level of detail in each.
- **Leave early.** Deal with odd cases at the top, so the main path isn't buried in `if`s.
- **Share code when it's repeated three times.** Twice is often a coincidence, and the wrong shared code is worse than a copy.
- **Tidy up in small steps, with tests running,** and don't change behaviour in the same commit.

**Warning signs:** very long functions, five or more parameters, the same `if` in many places, and one change that touches ten files.

## 4. Layers

<div className="lead">

Keep your rules in the middle, where they don't know that a website or a database exists. Then you can swap either one without touching them.

</div>

<Nest
  caption="Each layer only knows about the ones inside it."
  boxes={[
    { label: "Outside", note: "web pages, database, email", inside: [
      { label: "Adapters", note: "translate between outside and inside", inside: [
        { label: "Use cases", note: "\"place an order\"", inside: [
          { label: "Rules", note: "\"an order needs at least one item\"", on: true },
        ] },
      ] },
    ] },
  ]}
/>

This is called **clean architecture** (or *hexagonal*, or *ports and adapters*). It pays off when an app lives for years, but it's far too much for a weekend project.

## 5. One App or Many?

<div className="lead">

Start with one app. Split a piece off when a real problem calls for it, and not because it sounds modern.

</div>

<Compare
  caption="They solve different problems."
  items={[
    { level: "good", title: "Monolith", text: "One app,\none deploy", note: "Easy to run, test and debug. The right start." },
    { level: "ok", title: "Microservices", text: "Many small apps\ntalking over a network", note: "Teams work alone and parts scale alone, but the network fails, data is spread out, and bugs cross borders" },
  ]}
/>

<Choose
  caption="When should you split a piece off?"
  rows={[
    { when: "A small team, or a new product", pick: "Don't", why: "You don't know where the lines are yet" },
    { when: "Teams keep blocking each other's releases", pick: "Split along team lines" },
    { when: "One part needs far more power than the rest", pick: "Split that part" },
    { when: "It feels messy", pick: "Tidy up inside first", why: "A messy app becomes a messy network" },
  ]}
/>

**If you do split,** expect calls to fail. Set time limits, retry carefully, and stop calling a service that's down, which is called a **circuit breaker**. See [Reliability](../system-design/system-reliability-and-metrics.md).

## 6. From Idea to Release

<div className="lead">

Release something small every week or two, see whether people use it, and then decide what's next.

</div>

<Flow
  play
  caption="Small loops beat one big plan."
  loop="Every week or two"
  steps={[
    { title: "Pick the most useful thing" },
    { title: "Build it small", note: "With tests" },
    { title: "Review", note: "A second pair of eyes" },
    { title: "Release", note: "Automatically" },
    { title: "Listen", note: "Do people use it?" },
  ]}
/>

**Waterfall** (all the planning first, then all the building) still fits when mistakes are very expensive and the needs won't change, as in a medical device. See [Agile](../project-management/agile.md) and [Scrum](../project-management/scrum.md).

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What's the test of good design?", answer: "When plans change, you only have to touch a little code." },
    { ask: "Cohesion and coupling: which do you want high?", answer: "Cohesion high (things inside belong together), coupling low (pieces don't depend on each other's insides)." },
    { ask: "What does dependency injection mean?", answer: "An object is handed what it needs instead of creating it, so you can swap it, for example in tests." },
    { ask: "What's wrong with a Penguin that is a Bird with fly()?", answer: "It can't stand in for its parent, because calling fly() on it crashes. That breaks Liskov substitution." },
    { ask: "Should a new project start with microservices?", answer: "Usually not. Start with one app, and split when a real problem calls for it." },
  ]}
/>
