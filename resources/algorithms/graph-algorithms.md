---
id: graph-algorithms
title: "Graph Algorithms: Searching and Connecting"
sidebar_label: Graph Search and Spanning Trees
description: "Explore a graph with BFS and DFS, put tasks in order, and join everything up as cheaply as possible with Kruskal and Prim."
tags: [algorithms, graphs, bfs, dfs, minimum-spanning-tree]
---

import { Choose, Compare, Nodes } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

A **graph** is dots joined by lines: towns and roads, people and friendships, tasks that wait for other tasks. The dots are **nodes** and the lines are **edges**.

This page is about exploring a graph and joining it up. For the basics of storing one, see [Data Structures](../cs-concepts/data-structures.md).

## If You Only Remember Five Things

1. **BFS spreads out in rings,** like a ripple. It finds the route with the fewest steps.
2. **DFS follows one path to the end,** then backs up. Good for loops, ordering and "is it connected?".
3. **Always mark where you've been,** or you'll go round in circles.
4. **Tasks that depend on each other?** Topological sort puts them in a working order.
5. **Join everything as cheaply as possible?** Take the cheapest edge that doesn't make a loop.

## 1. BFS and DFS

They're the same loop. Only the waiting list differs.

<Compare
  caption="Both visit every node and edge once, so both are O(nodes + edges)."
  items={[
    { level: "ok", title: "BFS: breadth first", text: "A queue:\nfirst in, first out", note: "Everything 1 step away, then 2, then 3" },
    { level: "ok", title: "DFS: depth first", text: "A stack, or recursion:\nlast in, first out", note: "As deep as you can, then back up" },
  ]}
/>

<Nodes
  caption="From A, BFS visits A, B, C, D, E, F. DFS visits A, B, D, E, then C, F."
  width={420}
  height={210}
  nodes={[
    { id: "A", x: 210, y: 25, on: true },
    { id: "B", x: 120, y: 100 },
    { id: "C", x: 300, y: 100 },
    { id: "D", x: 70, y: 180 },
    { id: "E", x: 170, y: 180 },
    { id: "F", x: 300, y: 180 },
  ]}
  edges={[["A", "B"], ["A", "C"], ["B", "D"], ["B", "E"], ["C", "F"]]}
/>

```python
from collections import deque

def fewest_steps(graph, start):
    steps = {start: 0}                 # also marks where we've been
    queue = deque([start])
    while queue:
        here = queue.popleft()
        for nxt in graph[here]:
            if nxt not in steps:
                steps[nxt] = steps[here] + 1
                queue.append(nxt)
    return steps

graph = {"A": ["B", "C"], "B": ["D", "E"], "C": ["F"], "D": [], "E": [], "F": []}
fewest_steps(graph, "A")  # {'A': 0, 'B': 1, 'C': 1, 'D': 2, 'E': 2, 'F': 2}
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

While exploring, give every node one of three states: **new**, **in progress**, **done**.

If you run into a node that's still **in progress**, you've come back to your own path. That's a loop. Running into a **done** node is fine.

This is for one-way edges. If edges go both ways, any visited node other than the one you just came from means there's a loop.

## 3. Topological Sort: What Goes First?

Socks before shoes. Course A before course B. **Topological sort** lists tasks so that everything comes after what it needs. Package managers and build tools do this.

```python
def work_order(needs):                 # task -> the tasks it waits for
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
        order.append(task)             # everything it needs is already in
    for task in needs:
        visit(task)
    return order

work_order({"shoes": ["socks", "trousers"], "belt": ["trousers"]})
# ['socks', 'trousers', 'shoes', 'belt']
```

**It only works if there are no loops.** If A waits for B and B waits for A, no order exists.

## 4. Joining Everything Up Cheaply

You want to connect every town with cable, using as little as possible. The answer is a **minimum spanning tree (MST)**: it reaches everyone, has no loops, and its total is the lowest there is. With `n` towns it always has `n - 1` cables.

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

| | Kruskal | Prim |
|---|---|---|
| **Idea** | Take the cheapest cable anywhere, unless it makes a loop | Grow one network, always adding the cheapest cable that reaches someone new |
| **Needs** | Sorted edges and a disjoint set | A [heap](../cs-concepts/data-structures.md) |
| **Speed** | `O(E log E)` | `O(E log V)` |
| **Good when** | There aren't many edges | There are lots of edges |

(`E` is the number of edges, `V` the number of nodes.)

```python
def kruskal(nodes, edges):             # edges are (length, a, b)
    leader = {n: n for n in nodes}
    def find(n):
        while leader[n] != n:
            leader[n] = leader[leader[n]]     # shortcut for next time
            n = leader[n]
        return n

    tree = []
    for length, a, b in sorted(edges):
        ra, rb = find(a), find(b)
        if ra != rb:                   # not joined yet, so no loop
            leader[ra] = rb
            tree.append((length, a, b))
    return tree

kruskal("ABCD", [(1, "A", "B"), (2, "B", "C"), (3, "A", "C"), (4, "C", "D"), (6, "B", "D")])
# [(1, 'A', 'B'), (2, 'B', 'C'), (4, 'C', 'D')]
```

**Why being greedy is safe here:** split the towns into any two groups. Some cable has to cross between them, and the cheapest crossing one is always a good pick.

### The Helper: Disjoint Sets

`leader` and `find` above are a **disjoint set** (also called *union-find*). It answers one question almost instantly: *are these two in the same group?*

Think of clubs that merge. Each club has a leader. To compare two people, ask each one who their leader is. When clubs merge, one leader starts pointing at the other.

**Careful:** a minimum spanning tree is not a map of shortest routes. It keeps the *total* low, so the trip between two particular towns may be long.

## Quick Check

Answer from memory first, then look.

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
<summary>Terms you may run into</summary>

| Term | Meaning |
|---|---|
| **Directed / undirected** | Edges are one-way / two-way |
| **DAG** | A directed graph with no loops. The kind you can topologically sort. |
| **Connected component** | A group of nodes that can all reach each other |
| **Strongly connected** | The same for one-way edges: everyone can reach everyone, both ways |
| **Back edge** | An edge to a node still in progress. It proves there's a loop. |
| **Cut** | Any split of the nodes into two groups |

</details>
