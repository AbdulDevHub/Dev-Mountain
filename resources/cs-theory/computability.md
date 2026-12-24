---
id: computability
title: "Computability: What No Computer Can Do"
sidebar_label: Computability
description: "Turing machines, the halting problem, and why some questions can never be answered by any program, however fast."
tags: [theory, turing-machine, halting-problem, computability]
---

import { Choose, Flow, Tiers } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Some problems are slow. Others are **impossible**, which means that no program will ever solve them, on any computer, however long you wait. That was proved in 1936, before modern computers existed.

The famous one: **write a program that looks at any other program and says whether it will ever finish.** You can't, and neither can anyone else.

## If You Only Remember Five Things

1. **A Turing machine is a very simple imaginary computer** that can do whatever any real one can.
2. **Decidable:** some program always finishes with the right yes or no.
3. **The halting problem is undecidable.** No program can always tell whether another will stop.
4. **Semi-decidable:** you find out when the answer is yes, but might wait forever when it's no.
5. **Almost every question about what a program *does* is undecidable.** (Rice's theorem.)

## 1. The Turing Machine

<div className="lead">

It's a strip of paper, a position on it and a list of rules. If this machine can't do something, your laptop can't either.

</div>

Picture a very long strip of paper with squares, and a person who can see one square at a time. They follow a small rule card:

> "If you're in state 3 and see a 1, write a 0, move right, go to state 5."

In code, that's only a few lines. This one flips every 0 and 1:

```python
def run(rules, tape, state="start"):
    cells, at = dict(enumerate(tape)), 0
    while state != "halt":
        write, move, state = rules[state, cells.get(at, " ")]
        cells[at] = write
        at += 1 if move == "R" else -1
    return "".join(cells[i] for i in sorted(cells)).strip()

flip = {("start", "0"): ("1", "R", "start"),
        ("start", "1"): ("0", "R", "start"),
        ("start", " "): (" ", "R", "halt")}
run(flip, "1011")  # '0100'
```

**The Church-Turing thesis** says that anything you can work out by following steps, a Turing machine can work out too. It can't be proved, because "following steps" is an everyday idea. But every other model that people have invented turned out to have the same power.

## 2. The Halting Problem

<div className="lead">

Any program that claims to know whether others will stop can be tricked into being wrong about one of them.

</div>

Suppose someone hands you `will_stop(program, input)`, which is always right. Write this:

```text
def trouble(program):
    if will_stop(program, program):
        loop forever
    else:
        stop
```

Now run `trouble(trouble)`. Does it stop?

<Flow
  play
  caption="Either answer proves itself wrong, so will_stop can't exist."
  steps={[
    { title: "Say it stops", note: "Then will_stop says yes, so it loops forever" },
    { title: "Say it loops", note: "Then will_stop says no, so it stops" },
    { title: "Both are nonsense", note: "So nobody can write will_stop" },
  ]}
/>

It's a cousin of "this sentence is false". The trick of feeding something to itself is called **diagonalization**.

**This doesn't mean that you can never tell,** because plenty of programs obviously stop. It means that no single method works for *all* of them.

## 3. Yes, No, or Wait Forever

<div className="lead">

Some questions always get an answer. Others only ever get a yes, and a few don't even get that.

</div>

<Tiers
  caption="Three kinds of question."
  tiers={[
    { range: "Decidable", title: "Always get an answer", note: "Is this number prime?", level: "good" },
    { range: "Semi-decidable", title: "Get a yes, or wait forever", note: "Does this program stop? Run it and see.", level: "warn" },
    { range: "Not even that", title: "No method for yes", note: "Does this program run forever?", level: "bad" },
  ]}
/>

**A handy fact:** if you can confirm *yes* and you can also confirm *no*, you can decide it. You run both at the same time, taking turns, and one of them must finish.

Semi-decidable sets are also called **recursively enumerable**: a program can print every member, one after another, though perhaps in no helpful order.

## 4. Showing That Something Else Is Impossible

<div className="lead">

If solving New would also solve the halting problem, then nobody can solve New.

</div>

This is the same trick as for [hard problems](../algorithms/hard-problems-np.md), except that the famous problem is now an impossible one.

**For example,** take "does this program ever print *hello*?". Start with any program P, remove everything it prints, and add "print *hello*" at every place where it would stop. The new program prints *hello* exactly when P stops, so a *hello* checker would solve the halting problem.

**Rice's theorem** covers everything of this kind: any question about what a program *does* (not how it's written) is undecidable, unless the answer is the same for all programs.

| Undecidable: what it does | Decidable: how it's written |
|---|---|
| Does it ever return 0? | Does it contain the word `while`? |
| Do these two programs do the same thing? | Are these two files identical? |
| Is there an input that crashes it? | Has it got more than 100 lines? |

## 5. So What?

<div className="lead">

A tool that judges what your code will do has to guess, give up or be strict, because a perfect one can't exist.

</div>

<Choose
  caption="Why tools behave the way they do."
  rows={[
    { when: "A linter warns about code that's fine", pick: "It has to guess", why: "It can't be right every time, so it plays safe" },
    { when: "A virus scanner misses something", pick: "It can't be perfect", why: "'Is this harmful?' is a question about behaviour" },
    { when: "A type checker refuses a correct program", pick: "On purpose", why: "It only allows what it can prove quickly" },
    { when: "A test run hangs", pick: "Set a time limit", why: "You can't know whether waiting will help" },
  ]}
/>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What is the halting problem?", answer: "Deciding, for any program and input, whether it will ever stop. No program can do this in every case." },
    { ask: "How does the proof go?", answer: "Assume a checker exists. Build a program that does the opposite of what the checker says about it. Now the checker must be wrong." },
    { ask: "Decidable or semi-decidable: what's the difference?", answer: "Decidable always gives an answer. Semi-decidable gives a yes, but may run forever when the answer is no." },
    { ask: "What does Rice's theorem say?", answer: "Every interesting question about what a program does is undecidable." },
    { ask: "Can a faster computer help?", answer: "No. It isn't about speed. The method can't exist." },
  ]}
/>

## Extra Details

<details>
<summary>Going Deeper: Reductions, Oracles and Randomness</summary>

<div className="stack">

| Term | Meaning |
|---|---|
| **Many-one reduction** | Translate each question into one question of the other kind, with the same answer |
| **Turing reduction** | You may ask the other problem as many questions as you like |
| **Oracle** | An imaginary helper that instantly answers one impossible question |
| **Turing jump** | The halting problem for machines *with* an oracle. It's harder still, and so on forever. |
| **Arithmetical hierarchy** | Sorts problems by how many "for all" and "there is" they need |
| **Kolmogorov complexity** | The length of the shortest program that prints a text. Random text has no program much shorter than itself. You can't compute this number in general. |
| **Hilbert's tenth problem** | Does this equation have a whole-number solution? Proved undecidable in 1970. |

</div>

</details>
