---
id: network-flow
title: "Network Flow: Pushing the Most Through"
sidebar_label: Network Flow
description: "How much can you push through a network of pipes? Ford-Fulkerson, minimum cuts, and turning matching and scheduling into flow."
tags: [algorithms, graphs, network-flow, matching]
---

import { Choose, Flow, Nodes } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Water runs through pipes from a tap to a drain, and each pipe has a limit. The most you can push through in total is called the **maximum flow**.

The surprise is how many other problems are this one in disguise: matching people to jobs, filling shifts, cutting a picture in two.

## If You Only Remember Four Things

1. **There are two rules:** no pipe goes over its limit, and whatever enters a junction must leave it.
2. **Find a path with room, push as much as fits, repeat.**
3. **You may undo.** Pushing back along a pipe cancels what you sent before.
4. **The most you can push is the smallest total you'd have to cut** to stop everything.

## 1. The Method: Ford-Fulkerson

<div className="lead">

Find a path with room left, push as much as fits, and repeat until no path has room.

</div>

<Flow
  play
  caption="Each round adds some flow. When no path has room, you're done, and the answer is the best possible."
  loop="Look for another path"
  steps={[
    { title: "Find a path", note: "From tap to drain, with room left" },
    { title: "Find its narrowest pipe", note: "That's how much fits" },
    { title: "Push that much" },
    { title: "Open the way back", note: "So it can be undone later" },
  ]}
/>

<Nodes
  caption="Limits: S-A 3, S-B 2, A-B 1, A-T 2, B-T 3. Push 2 along S-A-T, 2 along S-B-T, and 1 along S-A-B-T. Total: 5."
  arrows
  width={420}
  height={180}
  nodes={[
    { id: "S", x: 50, y: 90, on: true, label: "S (tap)" },
    { id: "A", x: 205, y: 30 },
    { id: "B", x: 205, y: 150 },
    { id: "T", x: 360, y: 90, label: "T (drain)" },
  ]}
  edges={[["S", "A"], ["S", "B"], ["A", "B"], ["A", "T"], ["B", "T"]]}
/>

### Why the Way Back Matters

An early path might use a pipe badly, so you need a way to undo it. When you push 1 from A to B, you also get 1 unit of room from B to A. A later path can use it, which really means "send that unit somewhere else instead".

The map of room left, forwards and back, is called the **residual graph**.

```python
from collections import defaultdict, deque

def max_flow(pipes, tap, drain):  # pipes are (from, to, limit)
    room = defaultdict(lambda: defaultdict(int))
    for a, b, limit in pipes:
        room[a][b] += limit
        room[b][a] += 0  # the way back starts empty

    total = 0
    while True:
        came_from, queue = {tap: None}, deque([tap])
        # BFS finds the path with the fewest pipes
        while queue and drain not in came_from:
            here = queue.popleft()
            for nxt, left in room[here].items():
                if left > 0 and nxt not in came_from:
                    came_from[nxt] = here
                    queue.append(nxt)
        if drain not in came_from:
            return total

        path, node = [], drain
        while came_from[node] is not None:
            path.append((came_from[node], node))
            node = came_from[node]
        # the narrowest pipe
        push = min(room[a][b] for a, b in path)
        for a, b in path:
            room[a][b] -= push
            room[b][a] += push
        total += push

pipes = [("S", "A", 3), ("S", "B", 2), ("A", "B", 1),
         ("A", "T", 2), ("B", "T", 3)]
max_flow(pipes, "S", "T")  # 5
```

**Always pick the path with the fewest pipes,** as the BFS above does. That version is called **Edmonds-Karp**, and it takes `O(V x E²)` at worst. Picking badly can be painfully slow, and with some irrational limits (such as ones built from √5) it may never end.

## 2. Max Flow = Min Cut

<div className="lead">

Everything has to cross every cut, so no flow can be bigger than any cut. When you find a flow and a cut of the same size, both are the best possible.

</div>

A **cut** splits the network in two, with the tap on one side and the drain on the other. Its size is the total limit of the pipes going from the tap's side to the drain's side.

In the picture above, cutting S-A and S-B costs 3 + 2 = 5. The flow is also 5, so you know it can't get any better.

**To find the smallest cut,** run the method to the end, then see which places you can still reach from the tap. The full pipes leaving that group are the cut, and they're the bottleneck.

## 3. Turning Other Problems Into Flow

<div className="lead">

Many questions are flow in disguise. Draw a tap, a drain and pipes with limits, so that the maximum flow is your answer.

</div>

### Matching

Say you have three people and three jobs, and each person can do only some of them. How many can you pair up?

<Nodes
  caption="Every pipe has a limit of 1, so each person gets one job and each job one person. The maximum flow is the number of pairs."
  arrows
  width={460}
  height={210}
  nodes={[
    { id: "S", x: 30, y: 105, on: true },
    { id: "Ann", x: 150, y: 30 },
    { id: "Bo", x: 150, y: 105 },
    { id: "Cy", x: 150, y: 180 },
    { id: "Cook", x: 310, y: 30 },
    { id: "Drive", x: 310, y: 105 },
    { id: "Clean", x: 310, y: 180 },
    { id: "T", x: 430, y: 105, on: true },
  ]}
  edges={[["S", "Ann"], ["S", "Bo"], ["S", "Cy"], ["Ann", "Cook"], ["Ann", "Drive"], ["Bo", "Cook"], ["Cy", "Drive"], ["Cy", "Clean"], ["Cook", "T"], ["Drive", "T"], ["Clean", "T"]]}
/>

### How to Build One

| In the problem | In the network |
|---|---|
| Things to hand out | A pipe from the tap to each one |
| Who may get what | A pipe between them |
| "At most 3 each" | A limit of 3 on that pipe |
| A place itself has a limit | Split it into "in" and "out", joined by a pipe with that limit |
| Many taps or drains | One extra tap or drain, joined to all of them |
| "Can everyone be served?" | Is the maximum flow equal to the total needed? |

**If all the limits are whole numbers, there's a best answer in whole numbers too.** That's why you never get half a person in a job.

<Choose
  caption="Signs that a question is really about flow."
  rows={[
    { when: "Pair two groups up, with rules about who fits", pick: "Matching" },
    { when: "Rows and columns that must each reach a total", pick: "Rows on the left, columns on the right" },
    { when: "How many separate routes are there?", pick: "Every limit is 1" },
    { when: "What's the least I can remove to separate these?", pick: "Minimum cut" },
  ]}
/>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What are the two rules of a flow?", answer: "Stay within every pipe's limit, and at every junction, what goes in comes out." },
    { ask: "Why do we allow pushing backwards?", answer: "To undo part of an earlier choice and send it another way. Otherwise you can get stuck too early." },
    { ask: "When do you stop?", answer: "When no path from tap to drain has room left." },
    { ask: "What does max flow = min cut mean?", answer: "The most you can push equals the smallest total limit you'd have to cut to separate the tap from the drain." },
    { ask: "How do you match people to jobs with flow?", answer: "Tap to people, people to jobs they can do, jobs to drain, with every limit set to 1." },
  ]}
/>
