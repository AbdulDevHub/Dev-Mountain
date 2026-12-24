---
id: dynamic-programming
title: Dynamic Programming
sidebar_label: Dynamic Programming
description: "Dynamic programming in plain words: save the answers to small problems and build up. A four-step recipe and the classic examples."
tags: [algorithms, dynamic-programming, memoization, interviews]
---

import { Cells, Choose } from "@site/src/components/Diagrams"
import { CoinsFilm } from "@site/src/components/CodeFilms"
import QuickCheck from "@site/src/components/QuickCheck"

**Dynamic programming (DP)** means solving a big problem by saving the answers to smaller ones, so you never work out the same thing twice.

Suppose someone asks you what 1+1+1+1+1 is, and then asks you to add one more. You wouldn't count from the start again, because you still remember the 5 and only have to add 1 to it. Dynamic programming does the same with harder problems. (The name itself tells you nothing.)

## If You Only Remember Four Things

1. **Use it when the same small problem keeps coming back**, because that's when saving answers pays off.
2. **Say in one sentence what a saved answer means.** If you can't, work on that sentence before you write any code.
3. **At each step, list the choices and keep the best one.** Often there are only two, which are "take it" and "skip it".
4. **The time it takes is the number of saved answers times the work for each one.**

## 1. See It Work

<div className="lead">

Start with the smallest problem and work up. Each new answer comes from looking back at ones you already have.

</div>

Say you want to make 6 with as few coins as you can:

<CoinsFilm />

Taking the biggest coin first would give you 4 + 1 + 1, which is three coins. Dynamic programming finds 3 + 3, because it compares every possible last coin.

## 2. The Recipe

<div className="lead">

Answer four questions in this order, and the code almost writes itself.

</div>

<div className="stack">

| Question | For the coins |
| --- | --- |
| **1. Meaning:** what does one saved answer mean? | `best[a]` is the fewest coins that make amount `a` |
| **2. Choices:** how do I get there from smaller ones? | Try each coin as the last one. Look up `best[a - coin]`, add 1, and keep the smallest |
| **3. Start:** which answers are obvious? | `best[0] = 0`, because making nothing takes no coins |
| **4. Order:** which must be ready first? | The smaller amounts, so go from 1 upwards |

</div>

```python
from math import inf

def fewest_coins(coins, amount):
    best = [0]
    for a in range(1, amount + 1):
        options = [best[a - c] for c in coins if c <= a]
        # inf means these coins can't make this amount
        best.append(1 + min(options, default=inf))
    return best[amount]

fewest_coins([1, 3, 4], 6)  # 2
```

**How long does it take?** There's one saved answer per amount, and each one tries every coin, so it's `O(amount x coins)`.

### Two Ways to Write It

The code above is called **bottom up**, because it starts from the smallest amount. You can also go **top down**, which means writing the recursion and letting a cache remember every answer. That's also called **memoization**:

```python
from functools import cache

def fewest_coins_top_down(coins, amount):
    @cache
    def best(a):
        if a == 0:
            return 0
        options = [best(a - c) for c in coins if c <= a]
        return 1 + min(options, default=inf)
    return best(amount)

fewest_coins_top_down([1, 3, 4], 6)  # 2
```

<Choose
  caption="Both save the same answers, so pick whichever you find easier to think in."
  rows={[
    { when: "The recursion is easy to see", pick: "Top down", why: "Write the recursion and add a cache" },
    { when: "The order is easy to see", pick: "Bottom up", why: "There's no deep recursion, and you can often save memory" },
  ]}
/>

## 3. Which Pattern Is It?

<div className="lead">

Most dynamic programming problems turn out to be one of a few patterns in disguise, so look for the clue in the question.

</div>

<div className="stack">

| Clue in the question | Try |
|---|---|
| A budget, a capacity or a target total | [Take it or skip it](#take-it-or-skip-it-knapsack) |
| Two strings or two lists | [A grid](#compare-two-words-a-grid), with one side for each |
| The longest or best run in one list | [Ending here](#ending-here-longest-rising-run) |
| Things with start and end times that pay differently | [Best up to now](#best-up-to-now-paid-meetings) |
| Moving through a map of squares | One answer per square |
| Splitting a list somewhere in the middle | One answer per stretch, from `i` to `j` |
| "How many ways..." | The same patterns, but add the choices together instead of picking the best |

</div>

### The Same Problem, Four Questions

One set of coins can be asked about in four ways. Only the way you combine the choices changes:

<div className="stack">

| The question | Save this | Combine the choices with |
| --- | --- | --- |
| **Can** I make 6? | True or false | "Any of them true?" |
| **How many ways** can I make 6? | A number | Add them up |
| **What's the fewest** coins? | A number | Keep the smallest |
| **Show me every way** | Nothing: you must list them all | Use [backtracking](./backtracking.md) |

</div>

When you count ways, deal with one kind of coin at a time. Otherwise `1 + 1 + 4` and `4 + 1 + 1` count as two.

### Take It or Skip It (Knapsack)

You have a bag that holds a limited weight, and items that each have a weight and a value. You take each item whole or leave it behind. What's the most value you can carry?

- **Meaning:** `best[w]` is the most value that fits in `w` kilograms, using the items you've looked at so far.
- **Skip it:** keep `best[w]`.
- **Take it:** get its `value`, plus the best for the weight that's left, `best[w - weight]`.

```python
def knapsack(items, capacity):
    best = [0] * (capacity + 1)
    for weight, value in items:
        for w in range(capacity, weight - 1, -1):  # backwards
            best[w] = max(best[w], value + best[w - weight])
    return best[capacity]

knapsack([(6, 66), (5, 50), (5, 50)], 10)  # 100
```

**Why backwards?** Going forwards, the loop would see values that already include this item, and use it more than once. The coins from earlier are the opposite case, where using one again is allowed.

### Compare Two Words (A Grid)

How many letters must you add, remove or change to turn one word into another? Spell checkers use this to find the closest real word, and `git diff` uses a similar idea on lines.

<Cells
  caption="Each number is how many changes turn the start of one word into the start of the other. The last box has the answer: cat becomes cart with 1 change."
  rows={[
    { label: "", cells: ["", "c", "a", "r", "t"], dim: [0, 1, 2, 3, 4] },
    { label: "nothing", cells: [0, 1, 2, 3, 4] },
    { label: "c", cells: [1, 0, 1, 2, 3] },
    { label: "ca", cells: [2, 1, 0, 1, 2] },
    { label: "cat", cells: [3, 2, 1, 1, 1], on: [4] },
  ]}
/>

- **Meaning:** `d[i][j]` is the number of changes that turn the first `i` letters of `a` into the first `j` letters of `b`.
- **The letters are the same:** this step is free, so copy the answer from diagonally above.
- **They're different:** it costs 1, plus the cheapest of removing, adding or changing a letter.

```python
def edit_distance(a, b):
    d = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a) + 1):
        for j in range(len(b) + 1):
            if i == 0 or j == 0:
                d[i][j] = i + j              # one word is empty
            elif a[i - 1] == b[j - 1]:
                d[i][j] = d[i - 1][j - 1]    # same letter
            else:
                d[i][j] = 1 + min(
                    d[i - 1][j],             # remove
                    d[i][j - 1],             # add
                    d[i - 1][j - 1],         # change
                )
    return d[-1][-1]

edit_distance("cat", "cart")  # 1
```

### Ending Here (Longest Rising Run)

What's the longest list of numbers that keeps going up, if you may skip any numbers you like?

<Cells
  caption="How long the best run is when it ends at each number. The 5 can follow the 4, which already ends a run of 2, so it makes 3."
  rows={[
    { label: "Number", cells: [3, 1, 4, 2, 5] },
    { label: "Longest", cells: [1, 1, 2, 2, 3], on: [4] },
  ]}
/>

- **Meaning:** `best[i]` is the length of the longest run that **ends** at item `i`.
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

This takes `O(n²)` time, because each item looks back at all the ones before it.

**"Ends exactly here" is a trick worth remembering.** Once you know the last item, the choices are easy to list.

### Best Up to Now (Paid Meetings)

This is like [fitting in the most meetings](./greedy-algorithms.md), except that each meeting pays a different amount. The greedy way fails here, because one big payday can beat three small ones.

- **Meaning:** `best[i]` is the most money you can make from the first `i` meetings, sorted by end time.
- **Skip it:** keep the best so far.
- **Take it:** get its pay, plus the best of everything that ended before it starts.

```python
from bisect import bisect_right

def best_paid(meetings):  # (start, end, pay)
    meetings = sorted(meetings, key=lambda m: m[1])
    ends = [end for _, end, _ in meetings]
    best = [0]
    for i, (start, _, pay) in enumerate(meetings):
        # how many meetings end by the time this one starts
        earlier = bisect_right(ends, start, 0, i)
        best.append(max(best[i], pay + best[earlier]))
    return best[-1]

best_paid([(1, 3, 5), (2, 5, 6), (4, 6, 5)])  # 10
```

## Common Mistakes

- **Starting with code.** Write the one-sentence meaning first, because every line of code follows from it.
- **Using the wrong start values.** Work out the empty case by hand and check that your table agrees.
- **Losing the choices.** The table only holds the best *score*. To get the actual items, also save which choice won each time, then walk back from the end.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "When does dynamic programming help?", answer: "When the same small problems keep coming back, and the best big answer is built from the best small ones." },
    { ask: "What are the four steps?", answer: "Say what a saved answer means, list the choices, fill in the obvious answers, and pick an order to work in." },
    { ask: "What's the difference between top down and bottom up?", answer: "Top down is recursion with a cache, so it starts from the question you want answered. Bottom up is a loop that fills a table, starting from the smallest problem." },
    { ask: "How do you work out the speed?", answer: "Multiply the number of saved answers by the work it takes to get each one." },
    { ask: "Why does the knapsack loop go backwards?", answer: "So that each item is used at most once. Going forwards, the loop would build on values that already include the same item." },
    { ask: "How is it different from divide and conquer?", answer: "In divide and conquer the parts don't overlap, so there's nothing to reuse. Here the same parts come back, so you save them." },
  ]}
/>

**Watch it explained:** [Dynamic Programming](https://www.youtube.com/watch?v=oBt53YbR9Kk) (freeCodeCamp.org) is 5 hours, with a drawing for every problem. Top down comes first, and bottom up starts at 3:10:00.

## Extra Details

<details>
<summary>Is Knapsack Really Fast?</summary>

Knapsack takes `O(items x capacity)` time. That looks fast, but capacity is a *number*, and adding one digit to it makes the table ten times bigger. This is called **pseudo-polynomial** time, which is fine for small numbers and hopeless for huge ones, so knapsack still counts as one of the [hard problems](./hard-problems-np.md).

</details>

<details>
<summary>Longest Rising Run in O(n log n)</summary>

For each possible length, keep the smallest number that a run of that length can end with. Then use binary search to find where each new number belongs.

```python
from bisect import bisect_left

def longest_rising_fast(a):
    tails = []  # tails[k] = smallest end of a run of length k+1
    for value in a:
        spot = bisect_left(tails, value)
        tails[spot:spot + 1] = [value]
    return len(tails)

longest_rising_fast([3, 1, 4, 2, 5])  # 3
```

</details>
