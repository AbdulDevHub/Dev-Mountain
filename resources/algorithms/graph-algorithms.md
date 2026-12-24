---
id: graph-algorithms
title: "Graph Algorithms: Searching and Connecting"
sidebar_label: Graph Search and Spanning Trees
description: "Explore a graph with BFS and DFS, put tasks in order, and join everything up as cheaply as possible with Kruskal and Prim."
tags: [algorithms, graphs, bfs, dfs, minimum-spanning-tree]
---

import { Choose, Nodes } from "@site/src/components/Diagrams"
import { SearchFilm } from "@site/src/components/CodeFilms"
import QuickCheck from "@site/src/components/QuickCheck"

A **graph** is dots joined by lines: towns and roads, people and friendships, tasks that wait for other tasks. The dots are **nodes** and the lines are **edges**.

This page is about exploring a graph and joining it up. For the basics of storing one, see [Data Structures](../cs-concepts/data-structures.md).

## If You Only Remember Five Things

1. **BFS spreads out in rings,** like a ripple. It finds the route with the fewest steps.
2. **DFS follows one path to the end,** then backs up. It's good for loops, ordering and "is it connected?".
3. **Always mark where you've been,** or you'll go round in circles.
4. **Tasks that depend on each other?** Topological sort puts them in a working order.
5. **Join everything as cheaply as possible?** Take the cheapest edge that doesn't make a loop.

## 1. BFS and DFS

<div className="lead">

They're the same loop with a different waiting list. BFS takes the **oldest** place waiting, and DFS takes the **newest**.

</div>

<SearchFilm />

<div className="stack">

| | Waiting list | Order |
|---|---|---|
| **BFS** (breadth first) | A queue: first in, first out | Everything 1 step away, then 2, then 3 |
| **DFS** (depth first) | A stack or recursion: last in, first out | As deep as you can, then back up |

</div>

Both visit every node and edge once, so both are `O(nodes + edges)`. Here is BFS, counting the steps to every place:

```python
from collections import deque

def fewest_steps(graph, start):
    steps = {start: 0}  # also marks where we've been
    queue = deque([start])
    while queue:
        here = queue.popleft()
        for nxt in graph[here]:
            if nxt not in steps:
                steps[nxt] = steps[here] + 1
                queue.append(nxt)
    return steps

graph = {"A": ["B", "C"], "B": ["D", "E"], "C": ["F"],
         "D": [], "E": [], "F": []}
fewest_steps(graph, "A")
# {'A': 0, 'B': 1, 'C': 1, 'D': 2, 'E': 2, 'F': 2}
```

<Choose
  caption="Which search?"
  rows={[
    { when: "Fewest steps from here to there", pick: "BFS" },
    { when: "Can I get there at all?", pick: "Either" },
    { when: "Is there a loop?", pick: "DFS" },
    { when: "What order should I do these in?", pick: "DFS (topological sort)" },
    { when: "The roads have different lengths", pick: "Dijkstra", why: "See Shortest Paths" },
  ]}
/>

## 2. Finding a Loop

<div className="lead">

If you run into a node that's still **in progress**, you've come back to your own path, and that's a loop.

</div>

While exploring with DFS, give every node one of three states: **new**, **in progress** or **done**. Running into a **done** node is fine, because that path is already finished.

This is for one-way edges. If edges go both ways, there's a loop when you reach any visited node other than the one you just came from.

### Counting Groups and Islands

One search only reaches what's connected to the start. To count separate groups, start a new search from every node you haven't seen yet. Each new start is one more group.

A map of land and water works the same way. Each piece of land is a node, joined to the land above, below, left and right:

```python
def count_islands(grid):
    seen = set()

    def explore(row, col):
        inside = 0 <= row < len(grid) and 0 <= col < len(grid[0])
        if not inside or grid[row][col] == "~" or (row, col) in seen:
            return 0
        seen.add((row, col))
        return 1 + sum(explore(row + r, col + c)
                       for r, c in [(1, 0), (-1, 0), (0, 1), (0, -1)])

    sizes = [explore(r, c) for r in range(len(grid))
             for c in range(len(grid[0]))]
    return [size for size in sizes if size]

count_islands(["LL~~",
               "~L~L",
               "~~~L"])   # [3, 2]: two islands
```

You get the size of each island, so the biggest and the smallest are easy too. On a very large map, use a stack instead, because Python stops at about 1,000 calls deep.

## 3. Topological Sort: What Goes First?

<div className="lead">

**Topological sort** lists tasks so that everything comes after what it needs, like socks before shoes.

</div>

Package managers and build tools do this to decide what to install or build first.

```python
def work_order(needs):      # task -> the tasks it waits for
    order, state = [], {}
    def visit(task):
        if state.get(task) == "done":
            return
        if state.get(task) == "in progress":
            raise ValueError(f"loop at {task}")
        state[task] = "in progress"
        for earlier in needs.get(task, []):
            visit(earlier)
        state[task] = "done"
        order.append(task)  # everything it needs is already in
    for task in needs:
        visit(task)
    return order

needs = {"shoes": ["socks", "trousers"], "belt": ["trousers"]}
work_order(needs)
# ['socks', 'trousers', 'shoes', 'belt']
```

**It only works if there are no loops.** If A waits for B and B waits for A, no order exists.

## 4. Joining Everything Up Cheaply

<div className="lead">

Keep taking the cheapest cable that doesn't make a loop, until every town is connected.

</div>

The result is called a **minimum spanning tree (MST)**. It reaches everyone, has no loops, and its total is the lowest there is. With `n` towns it always has `n - 1` cables.

<Nodes
  caption="Lengths: A-B 1, B-C 2, A-C 3, C-D 4, B-D 6. The tree keeps A-B, B-C and C-D, for a total of 7. A-C would only close a loop."
  width={420}
  height={170}
  nodes={[
    { id: "A", x: 60, y: 85 },
    { id: "B", x: 190, y: 30 },
    { id: "C", x: 190, y: 140 },
    { id: "D", x: 330, y: 85 },
  ]}
  edges={[["A", "B"], ["B", "C"], ["C", "D"]]}
/>

<div className="stack">

| | Kruskal | Prim |
|---|---|---|
| **Idea** | Kruskal: Take the cheapest cable anywhere, unless it makes a loop | Prim: Grow one network, always adding the cheapest cable that reaches someone new |
| **Needs** | Kruskal: Sorted edges and a disjoint set | Prim: A [heap](../cs-concepts/data-structures.md) |
| **Speed** | Kruskal: `O(E log E)` | Prim: `O(E log V)` |
| **Good when** | Kruskal: There aren't many edges | Prim: There are lots of edges |

</div>

`E` is the number of edges and `V` the number of nodes. Here is Kruskal:

```python
def kruskal(nodes, edges):          # edges are (length, a, b)
    leader = {n: n for n in nodes}
    def find(n):
        while leader[n] != n:
            leader[n] = leader[leader[n]]  # shortcut
            n = leader[n]
        return n

    tree = []
    for length, a, b in sorted(edges):
        ra, rb = find(a), find(b)
        if ra != rb:                # not joined yet, so no loop
            leader[ra] = rb
            tree.append((length, a, b))
    return tree

cables = [(1, "A", "B"), (2, "B", "C"), (3, "A", "C"),
          (4, "C", "D"), (6, "B", "D")]
kruskal("ABCD", cables)
# [(1, 'A', 'B'), (2, 'B', 'C'), (4, 'C', 'D')]
```

**Why being greedy is safe here:** split the towns into any two groups. Some cable has to cross between them, and the cheapest one that crosses is always a good pick.

### The Helper: Disjoint Sets

`leader` and `find` above are a **disjoint set** (also called *union-find*). It answers one question almost instantly: *are these two in the same group?*

Think of clubs that merge, where each club has a leader. To compare two people, you ask each one who their leader is. When two clubs merge, one leader starts pointing at the other.

**Careful:** a minimum spanning tree is not a map of shortest routes. It keeps the *total* low, so the trip between two particular towns may be long.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "Which search finds the fewest steps, and why?", answer: "BFS. It visits everything one step away, then two, so the first time it reaches a place is the shortest way there." },
    { ask: "How do you spot a loop with DFS?", answer: "You run into a node that is still in progress, meaning it's on your current path." },
    { ask: "What does a topological sort give you?", answer: "An order where every task comes after the tasks it depends on. It only exists if there are no loops." },
    { ask: "How does Kruskal build a minimum spanning tree?", answer: "Go through the edges from cheapest to dearest, and keep each one that doesn't make a loop." },
    { ask: "What does a disjoint set tell you?", answer: "Whether two things are already in the same group." },
  ]}
/>

## Extra Details

<details>
<summary>Terms You May Run Into</summary>

| Term | Meaning |
|---|---|
| **Directed / undirected** | Edges are one-way / two-way |
| **DAG** | A directed graph with no loops. The kind you can topologically sort. |
| **Connected component** | A group of nodes that can all reach each other |
| **Strongly connected** | The same for one-way edges: everyone can reach everyone, both ways |
| **Back edge** | An edge to a node still in progress. It proves there's a loop. |
| **Cut** | Any split of the nodes into two groups |

</details>

**Watch it explained:** [Graph Algorithms for Technical Interviews](https://www.youtube.com/watch?v=tWVWeAqZ0WU) (freeCodeCamp.org, 2 hours 12 minutes). The islands are at 1:39:36.
