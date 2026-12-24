---
id: greedy-algorithms
title: Greedy Algorithms
sidebar_label: Greedy Algorithms
description: "When taking the best choice right now gives the best answer overall, when it doesn't, and how to tell the difference."
tags: [algorithms, greedy, scheduling, proofs]
---

import { Cells, Choose, Compare, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

A **greedy algorithm** takes the best-looking choice right now and never changes its mind.

It's how you give change: you hand over the biggest coin that fits, then the next, until you're done. It's quick and easy to write, so the hard part is knowing whether it's **right**.

<Flow
  play
  caption="The whole method. Only the first step takes any thought."
  loop="Until nothing is left"
  steps={[
    { title: "Sort", note: "By the rule you picked" },
    { title: "Take the best one" },
    { title: "Does it fit?", note: "Keep it, or skip it for good" },
  ]}
/>

## If You Only Remember Four Things

1. **Greedy means one rule and no going back.** It's usually a sort and one loop, so it's `O(n log n)`.
2. **It's often wrong,** so try to break your rule with a tiny example before you trust it.
3. **One bad example proves it wrong,** but a hundred good ones don't prove it right.
4. **When it fails, try [dynamic programming](./dynamic-programming.md),** which compares the choices instead of guessing.

## 1. A Rule That Works: Fit in the Most Meetings

<div className="lead">

Always take the meeting that **ends first**, because it leaves the most room for the rest.

</div>

You have one room and many meeting requests, and you want to fit in as many as you can. Three rules sound sensible:

<Compare
  caption="Only one of them always works."
  items={[
    { level: "bad", title: "Starts first", text: "9-17 blocks\n10-11, 12-13", note: "One long meeting ruins the day" },
    { level: "bad", title: "Shortest first", text: "11-13 blocks\n9-12, 12-15", note: "A short one can sit across two" },
    { level: "good", title: "Ends first", text: "Take whatever\nfinishes soonest", note: "Leaves the most room for the rest" },
  ]}
/>

```python
def most_meetings(meetings):
    chosen, free_from = [], float("-inf")
    # sorted by when they end
    for start, end in sorted(meetings, key=lambda m: m[1]):
        if start >= free_from:
            chosen.append((start, end))
            free_from = end
    return chosen

most_meetings([(9, 12), (11, 13), (12, 15), (15, 16)])
# [(9, 12), (12, 15), (15, 16)]
```

Here a meeting may start the moment another one ends. If the room needs a break in between, use `>` instead of `>=`. In an interview, ask which one they mean.

## 2. A Rule That Breaks: Coins

<div className="lead">

"Biggest coin first" works for most real money, but change the coins and it falls apart.

</div>

With 25, 10, 5 and 1 cent coins, it always uses the fewest coins. With these ones it doesn't:

<Cells
  caption="Making 12 with coins worth 5, 4 and 1."
  rows={[
    { label: "Greedy", cells: [5, 5, 1, 1] },
    { label: "Best", cells: [4, 4, 4], on: [0, 1, 2] },
  ]}
/>

It can even get stuck. To make 4 with coins worth 3 and 2, greedy takes the 3 and then can't make the last 1, although 2 + 2 works.

**It's safe when each coin is a multiple of the next smaller one,** such as 100, 20, 10, 5, 1. Quarters and dimes don't follow that pattern, since 25 isn't a multiple of 10. Greedy still works for them, but that takes its own proof.

## 3. How Do I Know It's Right?

<div className="lead">

Take any perfect answer and **swap** in greedy's choices one at a time. If nothing ever gets worse, greedy is right too.

</div>

Textbooks call this an *exchange argument*:

<Flow
  caption="You end up with greedy's answer, and it's still perfect."
  steps={[
    { title: "Take a perfect answer", note: "Any one will do" },
    { title: "Find the first difference", note: "Where greedy chose something else" },
    { title: "Swap in greedy's choice", note: "Show it still works and is no worse" },
    { title: "Repeat", note: "Until it is greedy's answer" },
  ]}
/>

**For the meetings:** greedy's first pick ends no later than the perfect answer's first pick, so swapping it in can't bump into anything after it. The count stays the same, and you can do the same with the second meeting, and so on.

**To prove a rule wrong,** look for one example that breaks it:

- Use only two or three items.
- Make one item look tempting but block two good ones.
- Try ties, and items that are almost equal.

## 4. The Famous Ones

<div className="lead">

Each of these has one simple rule that's proven to work.

</div>

<div className="stack">

| Problem | The rule |
|---|---|
| Fit in the most meetings | Ends first |
| Finish jobs with the smallest worst delay | Earliest deadline first |
| Fewest rooms for all the meetings | By start time, reuse any free room |
| Take *parts* of items (fractional knapsack) | Most value per kilogram |
| Connect every town with the least cable | [Cheapest link that doesn't make a loop](./graph-algorithms.md) |
| Shortest route | [Closest place not visited yet](./shortest-paths.md) (Dijkstra) |
| Compress a file (Huffman) | Join the two rarest letters first |

</div>

<details>
<summary>Watch Out: Whole Items Are Different</summary>

If you can cut the items, "most value per kilogram" is perfect. If you must take each one whole, it can go wrong. Say your bag holds 10 kg:

- A weighs 6 kg and is worth 66 (11 per kg). B and C weigh 5 kg each and are worth 50 each (10 per kg).
- Greedy takes A, and then nothing else fits, so it gets **66**. The best is B + C, which is worth **100**.

That's the **0/1 knapsack**, and it needs dynamic programming.

</details>

<details>
<summary>Fewest Rooms for All the Meetings</summary>

Imagine standing at the door with a counter: add 1 when a meeting starts, and take 1 away when one ends. The highest number you reach is how many rooms you need.

```python
def rooms_needed(meetings):
    moments = []
    for start, end in meetings:
        moments += [(start, 1), (end, -1)]
    now = most = 0
    for _, change in sorted(moments):   # at a tie, the -1 comes first
        now += change
        most = max(most, now)
    return most

rooms_needed([(9, 12), (11, 13), (12, 15)])   # 2
```

</details>

<details>
<summary>Huffman Coding</summary>

Common letters get short codes, and rare ones get long codes. You keep joining the two rarest until one tree is left, where left is 0 and right is 1.

```python
import heapq

def huffman(counts):
    heap = [(n, i, letter) for i, (letter, n) in enumerate(counts.items())]
    heapq.heapify(heap)
    tag = len(heap)  # breaks ties
    while len(heap) > 1:
        a, _, left = heapq.heappop(heap)
        b, _, right = heapq.heappop(heap)
        heapq.heappush(heap, (a + b, tag, (left, right)))
        tag += 1

    codes = {}
    def walk(node, code):
        if isinstance(node, tuple):
            walk(node[0], code + "0")
            walk(node[1], code + "1")
        else:
            codes[node] = code or "0"
    walk(heap[0][2], "")
    return codes

huffman({"e": 12, "t": 9, "z": 1})  # {'z': '00', 't': '01', 'e': '1'}
```

No code is the start of another one, so you never need gaps between letters.

</details>

## 5. When Greedy Is Wrong but Good Enough

<div className="lead">

Sometimes the perfect answer takes too long to find, and a greedy answer that's provably *close* is a good deal.

</div>

[Hard Problems](./hard-problems-np.md) shows how to prove that an answer is close.

<Choose
  caption="A quick way to decide."
  rows={[
    { when: "I can't break it with small examples, and a swap works", pick: "Greedy" },
    { when: "I found an example that breaks it", pick: "Dynamic programming" },
    { when: "The problem is known to be very hard", pick: "Greedy, as an estimate", why: "And say how far off it can be" },
  ]}
/>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What makes an algorithm greedy?", answer: "It takes the best-looking choice right now and never goes back on it." },
    { ask: "You want to fit in the most meetings. What do you sort by?", answer: "The end time. Whatever finishes first leaves the most room." },
    { ask: "How do you prove a greedy rule is wrong?", answer: "Find one example where it gives a worse answer. Two or three items are usually enough." },
    { ask: "How do you prove it's right?", answer: "Take any perfect answer and swap in greedy's choices one at a time, showing it never gets worse." },
    { ask: "Why does 'most value per kilogram' fail for whole items?", answer: "It can leave empty space in the bag that a different mix would have used." },
  ]}
/>

**Watch it explained:** [Greedy Algorithms Tutorial](https://www.youtube.com/watch?v=bC7o8P_Ste4) (freeCodeCamp.org, 1 hour 53 minutes). The meeting rooms are at 38:30.
