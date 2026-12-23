---
id: dynamic-programming
title: Dynamic Programming
sidebar_label: Dynamic Programming
description: "Dynamic programming in plain words: save the answers to small problems and build up. A four-step recipe and the classic examples."
tags: [algorithms, dynamic-programming, memoization, interviews]
---

import { Cells, Choose, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

**Dynamic programming (DP)** means solving a big problem by saving the answers to smaller ones, so you never work out the same thing twice.

Quick: what is 1+1+1+1+1? Now add one more. You didn't start again. You remembered 5 and added 1. That's the whole idea. The name means nothing useful.

<Flow
  caption="Small answers first. Each new one is built from ones you already have."
  steps={[
    { title: "Smallest problem", note: "The answer is obvious" },
    { title: "Slightly bigger", note: "Uses the one before" },
    { title: "Bigger again", note: "Look up, don't redo" },
    { title: "The one you wanted" },
  ]}
/>

## If You Only Remember Four Things

1. **Use it when the same small problem keeps coming back.**
2. **Say in one sentence what a saved answer means.** If you can't, stop and fix that first.
3. **At each step, list the choices and keep the best.** Usually "take it" or "skip it".
4. **Speed = number of saved answers x work for each one.**

## 1. The Recipe

Take a staircase where step `i` costs `cost[i]`. You climb one or two steps at a time. What's the cheapest way to the top?

| Step | Question | Here |
|---|---|---|
| **1. Meaning** | What does one saved answer mean? | `best[i]` = cheapest way to stand on step `i` |
| **2. Choices** | How do I get there from smaller ones? | From step `i-1` or step `i-2`: take the cheaper, add `cost[i]` |
| **3. Start** | Which answers are obvious? | `best[0] = cost[0]`, `best[1] = cost[1]` |
| **4. Order** | Which must be ready first? | Left to right |

```python
def cheapest_climb(cost):
    best = cost[:2]
    for i in range(2, len(cost)):
        best.append(cost[i] + min(best[i - 1], best[i - 2]))
    return min(best[-1], best[-2])      # the top is one or two steps away

cheapest_climb([10, 15, 20])  # 15
```

## 2. Two Ways to Write It

<Choose
  caption="Same answers, same speed. Pick whichever you find easier to think in."
  rows={[
    { when: "The recursion is easy to see", pick: "Top down (memoization)", why: "Write the recursion and add a cache" },
    { when: "The order is easy to see", pick: "Bottom up (a table)", why: "A loop. No deep recursion, and you can save memory." },
  ]}
/>

```python
from functools import cache

def cheapest_climb_top_down(cost):
    @cache                             # remembers every answer
    def best(i):
        if i < 2:
            return cost[i]
        return cost[i] + min(best(i - 1), best(i - 2))
    return min(best(len(cost) - 1), best(len(cost) - 2))
```

## 3. The Patterns

Most problems are one of these in disguise.

### Take It or Skip It (Knapsack)

A bag holds a limited weight. Each item has a weight and a value, and you take it whole or leave it.

- **Meaning:** `best[w]` = most value that fits in `w` kilograms, using the items so far
- **Choices:** skip it (`best[w]`), or take it (`value + best[w - weight]`)

```python
def knapsack(items, capacity):
    best = [0] * (capacity + 1)
    for weight, value in items:
        for w in range(capacity, weight - 1, -1):   # backwards: use each item once
            best[w] = max(best[w], value + best[w - weight])
    return best[capacity]

knapsack([(6, 66), (5, 50), (5, 50)], 10)  # 100
```

<Cells
  caption="Making the fewest coins for 6 with coins worth 1, 3 and 4. The answer for 6 looks back 1, 3 and 4 places and finds 3 + 3."
  rows={[
    { label: "Amount", cells: [0, 1, 2, 3, 4, 5, 6] },
    { label: "Fewest coins", cells: [0, 1, 2, 1, 1, 2, 2], on: [6], dim: [0, 1, 4] },
  ]}
/>

### Compare Two Words (A Grid)

How many letters must you add, remove or change to turn one word into another? Spell checkers and `git diff` use this idea.

- **Meaning:** `d[i][j]` = changes to turn the first `i` letters of `a` into the first `j` letters of `b`
- **Choices:** same letter costs nothing. Otherwise 1 + the best of remove, add or change.

```python
def edit_distance(a, b):
    d = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a) + 1):
        for j in range(len(b) + 1):
            if i == 0 or j == 0:
                d[i][j] = i + j                     # one word is empty
            elif a[i - 1] == b[j - 1]:
                d[i][j] = d[i - 1][j - 1]
            else:
                d[i][j] = 1 + min(d[i - 1][j], d[i][j - 1], d[i - 1][j - 1])
    return d[-1][-1]

edit_distance("cat", "cart")  # 1
```

### Ending Here (Longest Rising Run)

Find the longest list of numbers that goes up, skipping any you like. In `[3, 1, 4, 2, 5]` it's 3, 4, 5.

- **Meaning:** `best[i]` = longest one that **ends** at item `i`
- **Choices:** attach it to any earlier, smaller item

```python
def longest_rising(a):
    best = []
    for i, value in enumerate(a):
        before = [best[j] for j in range(i) if a[j] < value]
        best.append(1 + max(before, default=0))
    return max(best, default=0)

longest_rising([3, 1, 4, 2, 5])  # 3
```

This is `O(n²)`. "Ends exactly here" is a trick worth remembering, because it makes the choices easy to list.

### Best Up to Now (Paid Meetings)

Like [fitting in the most meetings](./greedy-algorithms.md), but each one pays a different amount. Greedy fails, because one big payday can beat three small ones.

- **Meaning:** `best[i]` = most money from the first `i` meetings, sorted by end time
- **Choices:** skip it, or take it and add the best of everything that ended before it starts

```python
from bisect import bisect_right

def best_paid(meetings):                     # (start, end, pay)
    meetings = sorted(meetings, key=lambda m: m[1])
    ends = [end for _, end, _ in meetings]
    best = [0]
    for i, (start, _, pay) in enumerate(meetings):
        earlier = bisect_right(ends, start, 0, i)   # how many end by my start
        best.append(max(best[i], pay + best[earlier]))
    return best[-1]

best_paid([(1, 3, 5), (2, 5, 6), (4, 6, 5)])  # 10
```

## 4. Which Pattern Is It?

| Clue in the question | Try |
|---|---|
| A budget, a capacity, a target total | Knapsack |
| Two strings or two lists | A grid, one side for each |
| "Longest" or "best" run in one list | Ending here |
| Moving through a map of squares | One answer per square |
| Split a list somewhere in the middle | One answer per stretch, from `i` to `j` |
| How many ways... | The same, but add the choices instead of picking the best |

## Common Mistakes

- **Starting with code.** Write the one-sentence meaning first.
- **Wrong start values.** Check the empty case by hand.
- **Losing the choices.** The table holds the best *score*. To get the actual items, also save which choice won, then walk back from the end.
- **Going forwards in knapsack.** That lets you use an item more than once, which is a different problem.

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "When does dynamic programming help?", answer: "When the same small problems keep coming back, and the best big answer is built from best small ones." },
    { ask: "What are the four steps?", answer: "Say what a saved answer means, list the choices, fill in the obvious ones, and pick an order." },
    { ask: "What's the difference between top down and bottom up?", answer: "Top down is recursion with a cache. Bottom up is a loop that fills a table from the smallest problem." },
    { ask: "How do you work out the speed?", answer: "Number of saved answers times the work for each one." },
    { ask: "How is it different from divide and conquer?", answer: "There the parts don't overlap. Here they do, so you save them." },
  ]}
/>

## Extra Details

<details>
<summary>Is knapsack really fast?</summary>

It takes `O(items x capacity)`. That looks fast, but capacity is a *number*, and adding one digit to it makes the table ten times bigger. This is called **pseudo-polynomial**: fine for small numbers, hopeless for huge ones. Knapsack is still one of the [hard problems](./hard-problems-np.md).

</details>

<details>
<summary>Longest rising run in O(n log n)</summary>

Keep the smallest possible ending for each length, and use binary search to place each number.

```python
from bisect import bisect_left

def longest_rising_fast(a):
    tails = []                 # tails[k] = smallest end of a run of length k+1
    for value in a:
        spot = bisect_left(tails, value)
        tails[spot:spot + 1] = [value]
    return len(tails)

longest_rising_fast([3, 1, 4, 2, 5])  # 3
```

</details>
