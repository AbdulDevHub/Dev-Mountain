---
id: hard-problems-np
title: "Hard Problems: NP and Good-Enough Answers"
sidebar_label: Hard Problems (NP)
description: "What P, NP and NP-complete mean in plain words, how to show a problem is hard, and how to get an answer that is provably close."
tags: [algorithms, np-complete, complexity, approximation]
---

import { Choose, Flow, Tiers } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Some problems have no known fast solution, and most experts believe none exists. Knowing which ones saves you from spending weeks looking for one.

Think of a sudoku. **Checking** a finished one takes a minute. **Solving** it can take hours. Problems that are quick to check are called **NP**. Whether every one of them is also quick to *solve* is the biggest open question in computer science, known as **P vs NP**.

## If You Only Remember Five Things

1. **P** = quick to solve. **NP** = quick to check. ("Quick" means polynomial time, such as `n²` or `n³`.)
2. **NP does not mean "not polynomial".** Every P problem is in NP too.
3. **NP-complete** = the hardest ones in NP. Solve any one of them quickly and you've solved them all.
4. **To show yours is hard,** turn a known hard problem *into yours*. The direction matters.
5. **Hard doesn't mean hopeless.** You can settle for close, use small inputs, or lean on a solver.

## 1. The Families

<Tiers
  caption="From friendly to nasty."
  tiers={[
    { range: "P", title: "Quick to solve", note: "Sorting, shortest path, matching", level: "good" },
    { range: "NP", title: "Quick to check", note: "Includes all of P", level: "ok" },
    { range: "NP-complete", title: "The hardest in NP", note: "Sudoku, packing, timetables", level: "warn" },
    { range: "NP-hard", title: "At least that hard", note: "Might not even be quick to check", level: "bad" },
  ]}
/>

These families are about **yes/no questions**. "What's the shortest tour?" becomes "Is there a tour under 100 km?" If you can answer the yes/no version quickly, you can usually find the best number by asking a few times.

**Similar questions can be worlds apart:**

| Quick | Hard |
|---|---|
| Shortest route between two places | Shortest tour through all of them (travelling salesman) |
| Shortest path | Longest path with no repeats |
| Use every *road* once (Euler) | Visit every *town* once (Hamilton) |
| Colour a map with 2 colours | Colour it with 3 |
| Fractional knapsack | Whole-item knapsack |

## 2. Showing That a Problem Is Hard

A **reduction** turns one problem into another. Suppose you can turn *any* case of Old into a case of New. Then a quick answer to New would also answer Old. So if Old is hard, New must be too.

<Flow
  caption="Old is the famous hard problem. New is yours."
  steps={[
    { title: "A case of Old", note: "Any one at all" },
    { title: "Translate it", note: "This must be quick" },
    { title: "A case of New", note: "Pretend you can solve it" },
    { title: "Same yes or no", note: "It answers Old too" },
  ]}
/>

**The usual mistake is going backwards.** Turning yours into a hard one only shows that yours is *no harder*. Everything can be made complicated.

### A Short Example

- **Vertex cover:** pick `k` towns so that every road touches a picked town. (Put guards at the ends of roads.)
- **Independent set:** pick `k` towns with no road between any two of them.

They're mirror images. If the guarded towns cover every road, then no road joins two *unguarded* ones. So the towns you left out form an independent set, and the other way round.

**The translation:** in a map of `n` towns, there's an independent set of size `k` exactly when there's a vertex cover of size `n - k`. That takes one subtraction, so if one is hard, both are.

### What a Full Proof Needs

1. **It's in NP:** say what a proposed answer looks like and how to check it quickly.
2. **The translation,** from a known hard problem to yours.
3. **It's quick.**
4. **Yes stays yes.**
5. **No stays no.** Usually shown as: a yes on the new one gives a yes on the old one.

<details>
<summary>Where did the first hard problem come from?</summary>

In 1971 Stephen Cook, at the University of Toronto, showed that **SAT** is NP-complete, and Leonid Levin found the same thing independently. SAT asks: can these true/false switches be set so that a logic formula comes out true?

The idea is that checking an answer is something a computer does, and a computer's steps can be written as one big formula. Every other proof since then is a chain of reductions leading back to SAT.

</details>

<details>
<summary>The usual suspects</summary>

| Problem | In plain words |
|---|---|
| **3-SAT** | Set switches so that every group of three has one that helps |
| **Vertex cover** | Fewest towns that touch every road |
| **Independent set** | Most towns with no roads between them |
| **Clique** | The biggest group where everyone knows everyone |
| **Set cover** | Fewest teams that have every skill between them |
| **Subset sum** | Do some of these numbers add up to exactly this? |
| **Knapsack** | The best things that fit in the bag |
| **Bin packing** | Fewest boxes for these items |
| **Travelling salesman** | Shortest tour through every town |
| **3-colouring** | Colour a map so that no neighbours match |

</details>

## 3. So Now What?

<Choose
  caption="Your problem is NP-hard. It still has to be solved by Friday."
  rows={[
    { when: "The inputs are small", pick: "Try everything, cleverly", why: "Backtracking, or dynamic programming" },
    { when: "Close is good enough", pick: "An approximation", why: "With proof of how far off it can be" },
    { when: "I need the exact answer", pick: "A solver", why: "SAT and scheduling solvers handle surprisingly big cases" },
    { when: "My cases have a special shape", pick: "Use that", why: "Many hard problems are easy on trees" },
  ]}
/>

## 4. Provably Close Answers

A **2-approximation** promises an answer at most twice as bad as the best one, on every input.

How can you promise that without knowing the best answer? **Compare with something the best answer can't beat.**

### Vertex Cover, Within Twice the Best

Take any road that isn't covered. Guard **both** ends. Repeat.

```python
def guard_towns(roads):
    guarded = set()
    for a, b in roads:
        if a not in guarded and b not in guarded:
            guarded |= {a, b}
    return guarded

sorted(guard_towns([("A", "B"), ("B", "C"), ("C", "D")]))  # ['A', 'B', 'C', 'D']
```

**Why it's at most double:** the roads we picked never share a town. The best answer needs at least one guard on each of them. We used two. So we used at most twice as many. (Here the best is 2 guards, at B and C.)

Guarding only *one* end sounds thriftier, but it can go very wrong. Picture a hub with 100 spokes. You might guard all 100 outer towns, when the hub alone would do.

### More Examples

| Problem | Method | How close |
|---|---|---|
| Bin packing | Put it in the current box, or open a new one | At most 2x |
| Set cover | Keep taking the team with the most missing skills | About `ln n` times the best |
| Whole-item knapsack | Best of "most value per kilo" and "the single best item" | At least half |
| Split a graph into two teams, with most links between them | Flip a coin for each | Half of all links, on average |
| Travelling salesman where shortcuts never cost more | Walk round the [minimum spanning tree](./graph-algorithms.md) | At most 2x |

<details>
<summary>Why boxes are at most double</summary>

Look at two boxes in a row. The first item in the second box didn't fit in the first. So together they hold more than one box's worth.

If you used `b` boxes, the items add up to more than about `b / 2` boxes' worth, and even a perfect packing needs that many.

</details>

<details>
<summary>Allow halves, then round (LP rounding)</summary>

Suppose guards have different prices. Allow **fractions** of a guard, with one rule: the two ends of each road must add up to at least 1. That easier version is a **linear program**, and those can be solved quickly.

Now round: place a real guard wherever the fraction is at least 0.5. Every road has such an end, because two numbers below 0.5 can't reach 1. Rounding at most doubles each price, so the total is at most twice the fractional one. The fractional one was no dearer than the best real answer.

</details>

<details>
<summary>As close as you like: knapsack</summary>

Round every value down, say to the nearest thousand. Now there are few different values, so [dynamic programming](./dynamic-programming.md) is quick. Coarser rounding is faster but less exact, and you choose the trade. This is called a **PTAS** (polynomial-time approximation scheme).

</details>

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "What's the difference between P and NP?", answer: "P problems are quick to solve. NP problems are quick to check once someone hands you an answer." },
    { ask: "What makes a problem NP-complete?", answer: "It's in NP, and every other NP problem can be turned into it. So it's as hard as they get." },
    { ask: "To prove your problem is hard, which way do you translate?", answer: "From a known hard problem to yours." },
    { ask: "What does a 2-approximation promise?", answer: "Its answer is never more than twice as bad as the best one." },
    { ask: "How can you prove that without knowing the best answer?", answer: "Find something the best answer can't beat, such as one guard for each separate road." },
  ]}
/>
