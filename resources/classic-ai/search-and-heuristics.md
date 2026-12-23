---
id: search-and-heuristics
title: "Search: Finding a Way With A*"
sidebar_label: Search and A*
description: "How a program finds a series of moves to reach a goal: BFS, DFS, uniform cost, and A* with a good guess of the distance left."
tags: [ai, search, a-star, heuristics, algorithms]
---

import { Choose, Compare, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Lots of puzzles and planning problems have the same shape: you're somewhere, you can make certain moves, and you want to end up somewhere else. **Search** tries moves in a sensible order until it gets there.

Think of finding your way out of a maze. You could wander. Or you could keep a list of openings you've seen, and always try the most promising one next. That second way is **A\*** ("A star").

<Flow
  caption="Every search is this loop. Only 'pick one' differs."
  loop="Until the goal is picked"
  steps={[
    { title: "Pick one", note: "From the waiting list" },
    { title: "Is it the goal?", note: "If so, stop" },
    { title: "Try every move", note: "Add the new places to the list" },
  ]}
/>

## If You Only Remember Four Things

1. **Describe it with five parts:** the state, the start, the moves, their cost, and the goal test.
2. **A\* picks the smallest `f = g + h`:** cost so far, plus a guess of what's left.
3. **The guess must never be too high.** Then A\* always finds the cheapest answer.
4. **To invent a guess, pretend the rules are easier.**

## 1. Describe the Problem

Take the sliding tile puzzle:

| Part | Question | Here |
|---|---|---|
| **State** | What describes one moment? | Where each tile is |
| **Start** | Where do we begin? | The scrambled board |
| **Moves** | What can we do? | Slide a tile into the gap |
| **Cost** | What does a move cost? | 1 |
| **Goal** | Are we done? | All in order |

**Keep the state small.** Include everything that affects future moves, and nothing else.

## 2. Which One to Pick Next?

| Search | Picks | Finds the cheapest? | Memory |
|---|---|---|---|
| **BFS** | The oldest | Yes, if every move costs the same | Huge |
| **DFS** | The newest | No | Tiny |
| **Iterative deepening** | DFS to depth 1, then 2, then 3... | Yes, if every move costs the same | Tiny |
| **Uniform cost** | Smallest cost so far | Yes | Huge |
| **Greedy best-first** | Smallest guess of what's left | No | Can be huge |
| **A\*** | Smallest cost so far + guess | Yes, with a fair guess | Huge |

Uniform cost is [Dijkstra](../algorithms/shortest-paths.md) by another name. **Iterative deepening** sounds wasteful, but most places are at the deepest level anyway, so repeating the shallow ones costs little.

## 3. A* in Code

```python
import heapq

def a_star(start, goal, moves, guess):
    waiting = [(guess(start), 0, start, [start])]
    best = {start: 0}
    while waiting:
        _, so_far, here, path = heapq.heappop(waiting)
        if here == goal:                       # check when picked, not when added
            return so_far, path
        if so_far > best[here]:
            continue                           # we found a cheaper way since
        for nxt, cost in moves(here):
            total = so_far + cost
            if total < best.get(nxt, float("inf")):
                best[nxt] = total
                heapq.heappush(waiting, (total + guess(nxt), total, nxt, path + [nxt]))
    return None

walls = {(1, 0), (1, 1)}

def moves(square):
    x, y = square
    for nxt in [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]:
        if nxt not in walls and 0 <= nxt[0] < 3 and 0 <= nxt[1] < 3:
            yield nxt, 1

goal = (2, 0)
a_star((0, 0), goal, moves, lambda s: abs(s[0] - goal[0]) + abs(s[1] - goal[1]))[0]  # 6
```

**Check for the goal when you pick a state, not when you add it.** A cheaper way there may still be on the list.

## 4. The Guess (Heuristic)

A **heuristic** `h` is a quick guess of the cost still to go. On a map, the straight-line distance works well.

<Compare
  caption="How the guess changes A*."
  items={[
    { level: "ok", title: "Always 0", text: "Right, but slow", note: "The same as uniform cost" },
    { level: "good", title: "Close, never too high", text: "Right and fast", note: "The sweet spot" },
    { level: "bad", title: "Sometimes too high", text: "Fast, maybe wrong", note: "It can skip the best way" },
  ]}
/>

- **Admissible:** never more than the true cost. It's an optimist.
- **Consistent:** one move never lowers the guess by more than the move's cost. This is stricter, and it means the first time you pick a state, you already have the cheapest way there.

**Where do good guesses come from? Remove a rule.** For sliding tiles:

| Pretend... | The guess |
|---|---|
| A tile can jump anywhere | How many tiles are out of place |
| Tiles can slide over each other | Total distance of every tile from home |

The second is always at least as big and still never too high, so it's better. If you have two fair guesses, use the larger one each time.

## 5. Which One Should I Use?

<Choose
  caption="A quick guide."
  rows={[
    { when: "I have a decent guess", pick: "A*" },
    { when: "No idea how far the goal is", pick: "Uniform cost, or BFS if all moves cost the same" },
    { when: "Running out of memory", pick: "Iterative deepening", why: "IDA* is the version with a guess" },
    { when: "Any answer will do, quickly", pick: "Greedy best-first" },
    { when: "Someone is playing against me", pick: "Game tree search", why: "The next page" },
  ]}
/>

**Read next:** [Game Trees](./game-trees.md).

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "What five things describe a search problem?", answer: "State, start, moves, costs and goal test." },
    { ask: "What does A* pick next?", answer: "The state with the smallest cost so far plus the guess of what's left." },
    { ask: "What does admissible mean?", answer: "The guess is never higher than the true cost, so A* won't skip the best answer." },
    { ask: "How do you invent a heuristic?", answer: "Drop a rule to make the problem easier, and use that answer as the guess." },
    { ask: "Why not stop as soon as the goal is added to the list?", answer: "A cheaper way to it may still be waiting. Stop when it's picked." },
  ]}
/>
