---
id: divide-and-conquer
title: Divide and Conquer
sidebar_label: Divide and Conquer
description: "Split a problem, solve the parts, combine the answers: how divide and conquer works, how to find its speed, and the classic examples."
tags: [algorithms, recursion, divide-and-conquer, big-o]
---

import { Bars, Choose, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

**Divide and conquer** means cutting a problem into smaller copies of itself, solving those, and putting the answers together.

Picture counting a huge pile of coins with friends. You split the pile, everyone counts their part, and then you add up the totals.

<Flow
  play
  caption="The first and last steps are where the thinking goes. The middle one is just recursion."
  steps={[
    { title: "Divide", note: "Cut it into smaller copies" },
    { title: "Conquer", note: "Solve each copy the same way" },
    { title: "Combine", note: "Join the answers" },
  ]}
/>

## If You Only Remember Four Things

1. **Ask three questions:** how do I split, when do I stop, and how do I combine?
2. **Don't forget answers that cross the cut.** They sit in neither half, and the combine step has to find them.
3. **Throwing away half each time is `O(log n)`,** as in binary search.
4. **Two halves plus one pass over everything is `O(n log n)`,** as in merge sort.

New to functions that call themselves? Start with [Recursion](../cs-concepts/recursion-fundamentals.md).

## 1. Throw Half Away: Binary Search

<div className="lead">

If one look at the middle tells you which side to keep, you can throw half away at every step.

</div>

That's how you find a name in a phone book: you open the middle, and drop the half it can't be in.

The list doesn't even have to be sorted. Here is the bottom of a valley, in a list that goes down and then up:

```python
def valley_bottom(a):
    lo, hi = 0, len(a) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] > a[mid + 1]:
            lo = mid + 1  # still going down, so go right
        else:
            hi = mid      # going up, so it's here or left
    return a[lo]

valley_bottom([9, 6, 2, 5, 8])  # 2
```

## 2. Split and Combine: Counting Swapped Pairs

<div className="lead">

Solve each half, then count what **crosses** the cut: left + right + crossing. Most mistakes come from forgetting the third one.

</div>

Say you want to know how far a list is from being sorted, so you count the pairs that are in the wrong order. In `[3, 1, 2]` there are two: 3 before 1, and 3 before 2.

Checking every pair is `O(n²)`, but you can do it while merge sorting. When an item from the right half goes first, it was behind everything still waiting on the left:

```python
def count_swapped(a):
    if len(a) <= 1:
        return a, 0
    mid = len(a) // 2
    left, x = count_swapped(a[:mid])
    right, y = count_swapped(a[mid:])

    merged, crossing, i = [], 0, 0
    for value in right:
        while i < len(left) and left[i] <= value:
            merged.append(left[i])
            i += 1
        crossing += len(left) - i  # these are bigger
        merged.append(value)
    return merged + left[i:], x + y + crossing

count_swapped([3, 1, 2])  # ([1, 2, 3], 2)
```

## 3. How Fast Is It?

<div className="lead">

Draw the calls as levels, and ask how much work each level does in total.

</div>

<Bars
  caption="Merge sort on 8 items. Every level touches all 8, and there are log n levels of splitting, so the work is n x log n."
  bars={[
    { label: "1 list of 8", value: 8, display: "8 steps" },
    { label: "2 lists of 4", value: 8, display: "8 steps" },
    { label: "4 lists of 2", value: 8, display: "8 steps" },
  ]}
/>

<Choose
  caption="Compare the work at the top with the work at the bottom."
  rows={[
    { when: "Every level does the same work", pick: "One level x number of levels", why: "Merge sort: n log n" },
    { when: "The top level does the most", pick: "Just the top level", why: "The rest shrinks away" },
    { when: "The bottom level does the most", pick: "Count the tiny problems", why: "There are so many of them" },
  ]}
/>

<details>
<summary>The Master Theorem: The Same Idea as a Formula</summary>

Write the time as `T(n) = a T(n/b) + n^d`:

- **a** is how many smaller problems you make
- **b** is how many times smaller each one is
- **n^d** is the work to split and combine

<div className="stack">

| Compare | Time | Example |
|---|---|---|
| `d > log_b(a)` | `O(n^d)`: the top wins | |
| `d = log_b(a)` | `O(n^d log n)`: a tie | Merge sort: a=2, b=2, d=1 |
| `d < log_b(a)` | `O(n^(log_b a))`: the bottom wins | Karatsuba: a=3, b=2, d=1 |

</div>

It only works when every problem shrinks by the same factor. If a problem of size n splits into pieces of size √n, draw the levels instead. There are only about `log log n` of them.

</details>

## 4. The Famous Ones

<div className="lead">

All of these beat the obvious way by splitting the problem, then skipping work that the obvious way repeats or doesn't need.

</div>

<div className="stack">

| Problem | The trick | Speed | Obvious way |
|---|---|---|---|
| Sort a list | Merge two sorted halves | `O(n log n)` | `O(n²)` |
| Closest two points on a map | Only compare points near the cut | `O(n log n)` | `O(n²)` |
| Multiply huge numbers (Karatsuba) | 3 smaller multiplications instead of 4 | `O(n^1.58)` | `O(n²)` |
| Multiply matrices (Strassen) | 7 smaller multiplications instead of 8 | `O(n^2.81)` | `O(n³)` |
| Find the k-th smallest (quickselect) | Split around one item, keep one side | `O(n)` on average | `O(n log n)` |

</div>

<details>
<summary>Closest Pair, a Little Closer</summary>

1. Sort the points left to right, and split them down the middle.
2. Find the closest pair on each side. Call the smaller distance `d`.
3. A closer pair could still cross the middle. Both of its points must be within `d` of the line.
4. In that strip, go from bottom to top. (Keep the points in height order as you merge, so you never sort them again.) Each point only needs comparing with the next few, because points on the same side can't be packed closer than `d`.

Step 4 is what keeps the combine step at `O(n)`.

</details>

<details>
<summary>Karatsuba, in Code</summary>

Split each number into a high and a low part. You need three things: `high x high`, `low x low`, and the cross terms. The cross terms come from one multiplication and two subtractions.

```python
def karatsuba(x, y):
    if x < 10 or y < 10:
        return x * y
    half = max(len(str(x)), len(str(y))) // 2
    base = 10 ** half
    a, b = divmod(x, base)
    c, d = divmod(y, base)
    high = karatsuba(a, c)
    low = karatsuba(b, d)
    cross = karatsuba(a + b, c + d) - high - low
    return high * base**2 + cross * base + low

karatsuba(1234, 5678)  # 7006652
```

</details>

## 5. Is This the Right Tool?

<div className="lead">

Use it when the smaller problems don't share any work. If they do, use dynamic programming.

</div>

<Choose
  caption="How do the smaller problems relate to each other?"
  rows={[
    { when: "The parts don't share any work", pick: "Divide and conquer" },
    { when: "The same small problem comes up again and again", pick: "Dynamic programming", why: "Save each answer instead of redoing it" },
    { when: "One choice is clearly best right now", pick: "Greedy" },
  ]}
/>

Read next: [Greedy Algorithms](./greedy-algorithms.md) and [Dynamic Programming](./dynamic-programming.md).

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What are the three steps?", answer: "Divide into smaller copies, conquer each one, combine the answers." },
    { ask: "You solved the left half and the right half. What might you be missing?", answer: "Answers that cross the cut, with one part in each half." },
    { ask: "When can you use binary search on something that isn't sorted?", answer: "When looking at the middle tells you which side to keep, such as finding the bottom of a valley." },
    { ask: "Why is merge sort O(n log n)?", answer: "Each level touches all n items, and halving gives about log n levels." },
  ]}
/>
