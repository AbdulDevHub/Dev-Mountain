---
id: backtracking
title: "Backtracking: Try, Then Undo"
sidebar_label: Backtracking
description: "Find every combination, arrangement or path by trying a choice, going deeper and undoing it, with one Python template and four worked examples."
tags: [algorithms, backtracking, recursion, coding-interviews, python]
---

import { Choose, Flow, Nodes } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

**Backtracking** is how you'd solve a maze with a pencil. You pick a path and follow it. At a dead end you go back to the last corner, rub out that bit, and try the other way.

<Flow
  play
  caption="The same four steps, over and over, until every path has been tried."
  loop="Next choice"
  steps={[
    { title: "Choose", note: "Add one thing to your answer" },
    { title: "Explore", note: "Carry on from there" },
    { title: "Hit the end", note: "Save it, or give up on it" },
    { title: "Undo", note: "Take that one thing off again" },
  ]}
/>

It's [recursion](../cs-concepts/recursion-fundamentals.md) with an undo step, so read that page first if recursion feels shaky.

## If You Only Remember Four Things

1. **Choose, explore, undo.** Every backtracking answer has these three lines in this order.
2. **"Give me all the..." is the clue:** all subsets, all orders, all valid boards.
3. **Give up early.** Stopping a bad path at its first step saves everything below it.
4. **Save a copy of the answer,** because you're about to change the original.

## 1. See It Work

<div className="lead">

Picture every choice as a fork in a tree. Backtracking walks down one branch, comes back up, and walks down the next.

</div>

Here are all the subsets of `1, 2, 3`. Each circle is one answer, and going down a line adds one number:

<Nodes
  caption="Eight circles, so eight subsets. Going back up a line is the undo step."
  width={460}
  height={250}
  nodes={[
    { id: "e", x: 230, y: 30, label: "none", on: true },
    { id: "1", x: 100, y: 95, label: "1" },
    { id: "2", x: 270, y: 95, label: "2" },
    { id: "3", x: 390, y: 95, label: "3" },
    { id: "12", x: 50, y: 160, label: "1 2" },
    { id: "13", x: 160, y: 160, label: "1 3" },
    { id: "23", x: 270, y: 160, label: "2 3" },
    { id: "123", x: 50, y: 225, label: "1 2 3" },
  ]}
  edges={[["e", "1"], ["e", "2"], ["e", "3"], ["1", "12"], ["1", "13"], ["2", "23"], ["12", "123"]]}
/>

```python
def subsets(items):
    found, path = [], []

    def explore(start):
        found.append(path[:])         # save a copy
        for i in range(start, len(items)):
            path.append(items[i])     # choose
            explore(i + 1)            # explore
            path.pop()                # undo

    explore(0)
    return found

subsets([1, 2, 3])
# [[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]
```

- **`path`** is the answer you're building right now. There's only one, and it grows and shrinks.
- **`path[:]`** is a copy. Without it, every saved answer would be the same list, and it ends up empty.
- **`start`** stops you going backwards, so you don't get both `[1, 2]` and `[2, 1]`.

## 2. The Recipe

<div className="lead">

Answer four questions, and the code is always the same shape.

</div>

<div className="stack">

| Question | For subsets | For matching brackets |
| --- | --- | --- |
| **What's a choice?** | Which number to add next | `(` or `)` |
| **When is it finished?** | Every step is an answer | All pairs are closed |
| **When can I give up early?** | Never, they're all valid | More `)` than `(` |
| **What must I undo?** | The last number | The last bracket |

</div>

## 3. Giving Up Early

<div className="lead">

Check the rule before you go deeper, not at the end. This is called **pruning**, like cutting a dead branch off a tree.

</div>

Say you want every way to match up 3 pairs of brackets. You could make every mix of 6 brackets and check each one, or never write a wrong one in the first place:

```python
def brackets(pairs):
    found, path = [], []

    def explore(opened, closed):
        if closed == pairs:
            found.append("".join(path))
            return
        if opened < pairs:            # some left to open
            path.append("(")
            explore(opened + 1, closed)
            path.pop()
        if closed < opened:           # something to close
            path.append(")")
            explore(opened, closed + 1)
            path.pop()

    explore(0, 0)
    return found

brackets(3)
# ['((()))', '(()())', '(())()', '()(())', '()()()']
```

With 10 pairs there are 1,048,576 mixes, and only 16,796 are valid. The two `if` lines make sure you never finish a wrong one.

## 4. Which Kind Is It?

<div className="lead">

Ask whether order matters, and whether you can use something twice.

</div>

<Choose
  caption="Only one line changes between them."
  rows={[
    { when: "Any group, order doesn't matter", pick: "Subsets", why: "Carry on from i + 1" },
    { when: "A group where you can repeat things", pick: "Combinations with repeats", why: "Carry on from i, so the same one is allowed again" },
    { when: "Every order", pick: "Permutations", why: "Start from 0 each time, and skip what's already used" },
    { when: "A path through a grid", pick: "Mark, explore, unmark", why: "So you don't step on the same square twice" },
    { when: "Fill a board by rules", pick: "Try each value, check, undo", why: "Sudoku and N-Queens" },
  ]}
/>

<details>
<summary>Every Order (Permutations)</summary>

```python
def permutations(items):
    found, path, used = [], [], set()

    def explore():
        if len(path) == len(items):
            found.append(path[:])
            return
        for i, item in enumerate(items):
            if i in used:
                continue
            used.add(i)               # choose
            path.append(item)
            explore()                 # explore
            path.pop()                # undo both
            used.remove(i)

    explore()
    return found

permutations("abc")  # 6 orders, from a-b-c to c-b-a
```

In real code, use `itertools.permutations` and `itertools.combinations`. Write your own when you need to give up early.

</details>

<details>
<summary>Find a Word in a Grid (Word Search)</summary>

You may move up, down, left or right, and use each square once.

```python
def word_search(board, word):
    rows, cols = len(board), len(board[0])
    steps = [(1, 0), (-1, 0), (0, 1), (0, -1)]

    def explore(r, c, i):
        if i == len(word):
            return True
        inside = 0 <= r < rows and 0 <= c < cols
        if not inside or board[r][c] != word[i]:
            return False              # give up early
        board[r][c] = "*"             # mark it as used
        hit = any(explore(r + dr, c + dc, i + 1)
                  for dr, dc in steps)
        board[r][c] = word[i]         # put the letter back
        return hit

    return any(explore(r, c, 0)
               for r in range(rows) for c in range(cols))

board = [list("CAT"), list("XRS"), list("OED")]
word_search(board, "CARE")  # True
```

</details>

## 5. Is It Fast Enough?

<div className="lead">

It's slow by nature, because it lists everything. It's fine for about 20 items, or about 10 when order matters.

</div>

<Choose
  caption="Check that you really need every answer."
  rows={[
    { when: "List all of them", pick: "Backtracking", why: "There's no way round it" },
    { when: "Only how many, or the best one", pick: [{ name: "Dynamic programming", to: "/resources/algorithms/dynamic-programming" }], why: "If the same small problem keeps coming back" },
    { when: "The fewest steps through a grid", pick: [{ name: "BFS", to: "/resources/algorithms/graph-algorithms" }] },
  ]}
/>

## Common Mistakes

- **Forgetting to undo,** so one path's choices leak into the next.
- **Saving `path` instead of `path[:]`,** so all your answers come out the same.
- **Undoing only half.** If you changed a list *and* a set, put both back.
- **Checking the rule only at the end,** which gives the right answer far too slowly.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What are the three lines in every backtracking loop?", answer: "Choose, explore, undo." },
    { ask: "Why save path[:] and not path?", answer: "There's only one path, and it keeps changing. The copy keeps the answer as it is now." },
    { ask: "What is pruning?", answer: "Giving up on a path as soon as it can't work, so you skip everything below it." },
    { ask: "How do you stop [1, 2] and [2, 1] both appearing?", answer: "Pass a start position, and only choose from there onwards." },
  ]}
/>

**Watch it explained** (freeCodeCamp.org):

- [Algorithm Patterns for LeetCode Interviews](https://www.youtube.com/watch?v=Z_c4byLrNBU&t=3902s): 75 minutes for all the patterns, with backtracking from 1:05:02.
- [10 Common Coding Interview Problems](https://www.youtube.com/watch?v=Peq4GCPNC5c&t=1602s): the brackets problem starts at 26:42.
