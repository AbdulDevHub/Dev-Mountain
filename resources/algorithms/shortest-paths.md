---
id: shortest-paths
title: "Shortest Paths: Dijkstra and Friends"
sidebar_label: Shortest Paths
description: "Find the cheapest route through a map with Dijkstra, when to use Bellman-Ford or A* instead, and how to bend them to new problems."
tags: [algorithms, graphs, dijkstra, shortest-path]
---

import { Cells, Choose, Flow, Nodes } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

You have places joined by roads, and each road has a cost, such as minutes, kilometres or money. What's the cheapest way from here to everywhere else?

**Dijkstra's algorithm** (say "DIKE-stra") answers that. Picture pouring water at the start: it spreads along every road at the same speed, and the moment it first reaches a place is that place's shortest distance.

<Flow
  play
  caption="The closest unfinished place can't get any closer, so its answer is final."
  loop="Until every place is finished"
  steps={[
    { title: "Pick the closest", note: "That isn't finished" },
    { title: "Mark it finished", note: "Its distance is final" },
    { title: "Check its roads", note: "Is this way cheaper for the neighbours?" },
  ]}
/>

## If You Only Remember Four Things

1. **If all roads cost the same, use [BFS](./graph-algorithms.md).** You don't need anything fancier.
2. **If they have different costs, use Dijkstra,** and always finish the closest place next.
3. **If a cost is negative, Dijkstra breaks,** so use Bellman-Ford.
4. **If there's a new twist,** try changing the *map* before you change the algorithm.

## 1. Dijkstra, Step by Step

<div className="lead">

Always finish the closest place next, and check whether going through it makes its neighbours cheaper to reach.

</div>

<Nodes
  caption="Costs: A-B 4, A-C 1, C-B 2, B-D 5, C-D 8. The direct road from A to B costs 4, but going through C costs only 3."
  arrows
  width={420}
  height={170}
  nodes={[
    { id: "A", x: 60, y: 85, on: true },
    { id: "B", x: 200, y: 30 },
    { id: "C", x: 200, y: 140 },
    { id: "D", x: 340, y: 85 },
  ]}
  edges={[["A", "B"], ["A", "C"], ["C", "B"], ["B", "D"], ["C", "D"]]}
/>

<Cells
  caption="Best known distance from A, in the order A, B, C, D. A highlighted box has just become final."
  rows={[
    { label: "Finish A", cells: ["0", "4", "1", "?"], on: [0] },
    { label: "Finish C", cells: ["0", "3", "1", "9"], on: [2] },
    { label: "Finish B", cells: ["0", "3", "1", "8"], on: [1] },
    { label: "Finish D", cells: ["0", "3", "1", "8"], on: [3] },
  ]}
/>

```python
import heapq

def dijkstra(roads, start):
    dist, came_from = {start: 0}, {}
    heap = [(0, start)]
    while heap:
        d, here = heapq.heappop(heap)  # the closest one waiting
        if d > dist[here]:
            continue  # an old entry, since beaten
        for nxt, cost in roads[here]:
            if d + cost < dist.get(nxt, float("inf")):
                dist[nxt] = d + cost
                came_from[nxt] = here
                heapq.heappush(heap, (dist[nxt], nxt))
    return dist, came_from

roads = {
    "A": [("B", 4), ("C", 1)],
    "C": [("B", 2), ("D", 8)],
    "B": [("D", 5)],
    "D": [],
}
dijkstra(roads, "A")[0]  # {'A': 0, 'B': 3, 'C': 1, 'D': 8}
```

**To get the route itself,** start at the end and follow `came_from` back to the start.

**Speed:** `O((V + E) log V)` with a heap, where `V` is places and `E` is roads.

## 2. Why Negative Costs Break It

<div className="lead">

Dijkstra marks the closest place as final, because any other way there starts out longer and can only grow. A negative road could make it shrink again.

</div>

**Adding the same amount to every road doesn't fix it,** because a route with more roads gets charged more often, so the winner can change.

## 3. Which One Do I Use?

<div className="lead">

Use BFS when every road costs the same, and Dijkstra when costs differ but none is negative. The others are for special cases.

</div>

<Choose
  caption="Start at the top and take the first line that fits."
  rows={[
    { when: "Every road costs the same", pick: "BFS", why: "O(V + E)" },
    { when: "Costs are zero or more, one target, and I can guess how far it is", pick: "A*", why: "Dijkstra that leans towards the target. Games and maps use it." },
    { when: "Costs are zero or more, no good guess", pick: "Dijkstra", why: "O((V + E) log V)" },
    { when: "Some costs are negative", pick: "Bellman-Ford", why: "O(V x E), and it spots impossible loops" },
    { when: "Every place to every other place", pick: "Floyd-Warshall", why: "O(V³). Three short loops." },
  ]}
/>

<details>
<summary>Bellman-Ford</summary>

Check every road, over and over. A shortest route uses at most `V - 1` roads, so `V - 1` rounds are enough. If something still improves after that, there's a loop that gets cheaper every time you go round it, so no shortest route exists.

```python
def bellman_ford(nodes, edges, start):  # edges are (from, to, cost)
    dist = {n: float("inf") for n in nodes}
    dist[start] = 0
    for _ in range(len(nodes) - 1):
        for a, b, cost in edges:
            dist[b] = min(dist[b], dist[a] + cost)
    if any(dist[a] + cost < dist[b] for a, b, cost in edges):
        raise ValueError("a loop gets cheaper forever")
    return dist

roads = [("A", "B", 4), ("A", "C", 5), ("C", "B", -3)]
bellman_ford("ABC", roads, "A")
# {'A': 0, 'B': 2, 'C': 5}
```

</details>

<details>
<summary>Floyd-Warshall</summary>

Ask of every pair: would stopping at `k` on the way be cheaper? This is [dynamic programming](./dynamic-programming.md), allowing one more stopping place each time.

```python
def all_pairs(dist):  # dist[i][j]: direct cost, or infinity
    n = len(dist)
    for k in range(n):
        for i in range(n):
            for j in range(n):
                dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])
    return dist

INF = float("inf")
all_pairs([[0, 4, 1], [INF, 0, INF], [INF, 2, 0]])[0]  # [0, 3, 1]
```

</details>

## 4. Bending It to New Problems

<div className="lead">

Exam and interview questions rarely say "shortest path". Look for a way to change the map so that Dijkstra or BFS still works.

</div>

<div className="stack">

| The twist | What to change |
|---|---|
| Entering a town costs a fee | Add the fee to every road that leads into it |
| Avoid bad roads as much as possible | Give bad roads cost 1 and good ones cost 0 |
| Fewest bad roads, then shortest | Compare pairs: (bad roads, distance) |
| The widest road: a lorry fits only through its narrowest point | Keep the *smallest* width on the way, and always finish the *widest* next |
| Many possible starting points | Add one fake start, joined to all of them at cost 0 |
| You may use one free ticket | Make two copies of the map: "still have it" and "used it" |

</div>

The last one is the most useful trick: **if the answer depends on something besides where you are, make that part of the place.**

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "Which place does Dijkstra finish next?", answer: "The unfinished one with the smallest known distance." },
    { ask: "Why is that distance final?", answer: "Any other way there goes through a place at least as far away, and costs can only add to it." },
    { ask: "When is BFS enough?", answer: "When every road costs the same." },
    { ask: "What do you use with negative costs?", answer: "Bellman-Ford. It also tells you if a loop gets cheaper forever." },
    { ask: "Why can't you add 10 to every road to get rid of negatives?", answer: "Routes with more roads get charged more, so a different route can win." },
  ]}
/>
