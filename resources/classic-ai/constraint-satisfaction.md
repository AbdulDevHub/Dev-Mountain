---
id: constraint-satisfaction
title: "Constraint Problems: Sudoku and Timetables"
sidebar_label: Constraint Problems
description: "Fill in values so that every rule holds: backtracking, forward checking, arc consistency, and choosing what to fill in first."
tags: [ai, csp, backtracking, sudoku, algorithms]
---

import { Cells, Choose, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

A sudoku, a school timetable and a seating plan are the same kind of problem: **give everything a value without breaking a rule**. That's called a **constraint satisfaction problem (CSP)**.

You already solve sudoku the smart way. You don't try every number in every square. Instead, you cross out what can't fit, start with the square that has the fewest options left, and rub out when you get stuck.

<Flow
  play
  caption="The whole method."
  loop="Until every square is filled"
  steps={[
    { title: "Pick a square", note: "The one with fewest options" },
    { title: "Try a value" },
    { title: "Cross out", note: "What the others can no longer be" },
    { title: "Someone has no options?", note: "Undo, try the next value" },
  ]}
/>

## If You Only Remember Four Things

1. **It has three parts:** variables (what needs a value), domains (the options) and constraints (the rules).
2. **Backtracking** means you fill in one at a time, and undo when you're stuck.
3. **Cross out options early,** because noticing trouble sooner saves the most time.
4. **Do the hardest one first,** the one with the fewest options left.

## 1. Set It Up

<div className="lead">

Ask what needs a value, what the options are, and which combinations aren't allowed.

</div>

<div className="stack">

| Part | Sudoku | Timetable |
|---|---|---|
| **Variables** | Each empty square | Each class |
| **Domains** | 1 to 9 | Each room and time |
| **Constraints** | No repeats in a row, column or box | No room or teacher used twice at once |

</div>

**To check your setup,** remember that a full answer gives every variable exactly one value. If yours reads oddly, you've probably swapped the variables and the values.

## 2. Backtracking With Crossing Out

<div className="lead">

After each choice, cross that value off its neighbours. If a neighbour has nothing left, undo at once.

</div>

This is called **forward checking**, and it saves you from finding out ten steps later.

<Cells
  caption="Colouring a map: A, B and C all touch each other. The options left for C shrink as you choose."
  rows={[
    { label: "Start", cells: ["red", "green", "blue"] },
    { label: "A = red", cells: ["red", "green", "blue"], dim: [0] },
    { label: "B = green", cells: ["red", "green", "blue"], dim: [0, 1], on: [2] },
  ]}
/>

```python
def solve(options, neighbours, chosen=None):
    chosen = chosen or {}
    if len(chosen) == len(options):
        return chosen
    # the one with the fewest options left
    waiting = [v for v in options if v not in chosen]
    var = min(waiting, key=lambda v: len(options[v]))
    for value in sorted(options[var]):
        left = {v: set(o) for v, o in options.items()}
        left[var] = {value}
        for n in neighbours[var]:
            if n not in chosen:
                left[n].discard(value)  # cross it out
        if all(left.values()):  # everyone still has an option
            answer = solve(left, neighbours, {**chosen, var: value})
            if answer:
                return answer
    return None

touching = {"A": "BC", "B": "ACD", "C": "ABD", "D": "BC"}
colours = {town: {"red", "green", "blue"} for town in touching}
solve(colours, touching)
# {'A': 'blue', 'B': 'green', 'C': 'red', 'D': 'blue'}
```

## 3. Crossing Out More: Arc Consistency

<div className="lead">

Keep crossing out until nothing changes, not only next to your last choice.

</div>

Forward checking only looks at direct neighbours of your last choice. **Arc consistency** goes on, by asking this about every pair:

> For each option of X, does Y still have at least one option that goes with it? If not, cross that option off X. X changed, so check X's neighbours again.

For example, meeting X must come before Y, and both can be at 1, 2 or 3 o'clock. X can't be 3, because nothing later is left for Y, and Y can't be 1. Nothing has been chosen yet, and you've already removed two options.

The usual algorithm is called **AC-3**. It doesn't always solve the problem alone, but it shrinks it a lot.

| | Work per step | Spots trouble |
|---|---|---|
| Plain backtracking | Least | Late |
| Forward checking | A little | Sooner |
| Arc consistency at every step | Most | Soonest |

## 4. What to Try First

<div className="lead">

Pick the hardest variable, but the easiest value.

</div>

<Choose
  caption="These are rules of thumb, and they save a lot of time."
  rows={[
    { when: "Which variable?", pick: "Fewest options left", why: "If it's going to fail, fail now. (Called MRV.)" },
    { when: "A tie?", pick: "The one with the most rules on unfilled ones", why: "The degree rule" },
    { when: "Which value?", pick: "The one that crosses out the least", why: "Leave room for the others" },
  ]}
/>

**Don't write your own for real work.** Google's OR-Tools and similar solvers handle thousands of rules. CSPs are [NP-hard](../algorithms/hard-problems-np.md) in general, so the worst case is always slow, but real problems are usually kinder.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What are the three parts of a CSP?", answer: "Variables, their domains (options), and the constraints (rules)." },
    { ask: "What does forward checking do?", answer: "After each choice, crosses out options its neighbours can't use, and undoes at once if one has none left." },
    { ask: "Which variable should you fill in first?", answer: "The one with the fewest options left. If it's going to fail, you want to know now." },
    { ask: "Which value should you try first?", answer: "The one that removes the fewest options from the others." },
    { ask: "When is X arc consistent with Y?", answer: "When every option of X has at least one option of Y that goes with it." },
  ]}
/>
