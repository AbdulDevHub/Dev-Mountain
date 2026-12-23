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

Suppose someone asks you what 1+1+1+1+1 is, and then asks you to add one more. You wouldn't count from the start again, because you still remember the 5 and only have to add 1 to it. Dynamic programming does the same with harder problems. (The name itself tells you nothing.)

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

1. **Use it when the same small problem keeps coming back**, because that's when saving answers pays off.
2. **Say in one sentence what a saved answer means.** If you can't, work on that sentence before you write any code.
3. **At each step, list the choices and keep the best one.** Often there are only two, which are "take it" and "skip it".
4. **The time it takes is the number of saved answers times the work for each one.**

## 1. The Recipe

Imagine a staircase where standing on step `i` costs `cost[i]`, and you climb one or two steps at a time. To find the cheapest way to the top, answer these four questions in order:

| Step | Question | Here |
|---|---|---|
| **1. Meaning** | What does one saved answer mean? | `best[i]` = cheapest way to stand on step `i` |
| **2. Choices** | How do I get there from smaller ones? | You came from step `i-1` or step `i-2`, so take the cheaper one and add `cost[i]` |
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
    { when: "The order is easy to see", pick: "Bottom up (a table)", why: "Fill it in with a loop. There's no deep recursion, and you can often save memory." },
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

Most dynamic programming problems turn out to be one of these in disguise, or close to it.

### Take It or Skip It (Knapsack)

You have a bag that holds a limited weight, and a set of items that each have a weight and a value. You take each item whole or leave it behind, and you want the most value you can carry.

- **Meaning:** `best[w]` is the most value that fits in `w` kilograms, using the items you've looked at so far.
- **Choices:** skip the item and keep `best[w]`, or take it and get its `value` plus the best you could do with the weight that's left, `best[w - weight]`.

```python
def knapsack(items, capacity):
    best = [0] * (capacity + 1)
    for weight, value in items:
        for w in range(capacity, weight - 1, -1):   # backwards: use each item once
            best[w] = max(best[w], value + best[w - weight])
    return best[capacity]

knapsack([(6, 66), (5, 50), (5, 50)], 10)  # 100
```

Making change is a close relative. You want the fewest coins that add up to an amount, and this time you may use each coin as often as you like.

<Cells
  caption="The fewest coins that make each amount, with coins worth 1, 3 and 4. The answer for 6 looks back 1, 3 and 4 places and finds that 3 + 3 is best."
  rows={[
    { label: "Amount", cells: [0, 1, 2, 3, 4, 5, 6] },
    { label: "Fewest coins", cells: [0, 1, 2, 1, 1, 2, 2], on: [6], dim: [0, 1, 4] },
  ]}
/>

### Compare Two Words (A Grid)

How many letters must you add, remove or change to turn one word into another? Spell checkers use this to find the closest real word, and `git diff` uses a similar idea on lines.

- **Meaning:** `d[i][j]` is the number of changes that turn the first `i` letters of `a` into the first `j` letters of `b`.
- **Choices:** if the two letters are the same, this step costs nothing. Otherwise it costs 1, plus the cheapest of removing, adding or changing a letter.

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

Find the longest list of numbers that keeps going up, where you may skip any numbers you like. In `[3, 1, 4, 2, 5]` the answer has three numbers, such as 3, 4, 5.

- **Meaning:** `best[i]` is the length of the longest one that **ends** at item `i`.
- **Choices:** attach item `i` to the best run that ends at any earlier, smaller item.

```python
def longest_rising(a):
    best = []
    for i, value in enumerate(a):
        before = [best[j] for j in range(i) if a[j] < value]
        best.append(1 + max(before, default=0))
    return max(best, default=0)

longest_rising([3, 1, 4, 2, 5])  # 3
```

This takes `O(n²)` time, because each item looks back at all the ones before it. Asking for the best answer that "ends exactly here" is a trick worth remembering, because once you know the last item, the choices are easy to list.

### Best Up to Now (Paid Meetings)

This is like [fitting in the most meetings](./greedy-algorithms.md), except that each meeting pays a different amount. The greedy way fails here, because one big payday can beat three small ones.

- **Meaning:** `best[i]` is the most money you can make from the first `i` meetings, sorted by end time.
- **Choices:** skip the meeting, or take it and add the best of everything that ended before it starts.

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
| "How many ways..." | The same patterns, but add the choices together instead of picking the best |

## Common Mistakes

- **Starting with code.** Write the one-sentence meaning first, because every line of code follows from it.
- **Using the wrong start values.** Work out the empty case by hand and check that your table agrees.
- **Losing the choices.** The table only holds the best *score*. To get the actual items, also save which choice won each time, then walk back from the end.
- **Going forwards in knapsack.** The loop would then see values that already include the current item and use it more than once, which solves a different problem.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "When does dynamic programming help?", answer: "When the same small problems keep coming back, and the best big answer is built from the best small ones." },
    { ask: "What are the four steps?", answer: "Say what a saved answer means, list the choices, fill in the obvious answers, and pick an order to work in." },
    { ask: "What's the difference between top down and bottom up?", answer: "Top down is recursion with a cache, so it starts from the question you want answered. Bottom up is a loop that fills a table, starting from the smallest problem." },
    { ask: "How do you work out the speed?", answer: "Multiply the number of saved answers by the work it takes to get each one." },
    { ask: "How is it different from divide and conquer?", answer: "In divide and conquer the parts don't overlap, so there's nothing to reuse. Here the same parts come back, so you save them." },
  ]}
/>

## Extra Details

<details>
<summary>Is knapsack really fast?</summary>

Knapsack takes `O(items x capacity)` time. That looks fast, but capacity is a *number*, and adding one digit to it makes the table ten times bigger. This is called **pseudo-polynomial** time, which is fine for small numbers and hopeless for huge ones, so knapsack still counts as one of the [hard problems](./hard-problems-np.md).

</details>

<details>
<summary>Longest rising run in O(n log n)</summary>

For each possible length, keep the smallest number that a run of that length can end with. Then use binary search to find where each new number belongs.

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
