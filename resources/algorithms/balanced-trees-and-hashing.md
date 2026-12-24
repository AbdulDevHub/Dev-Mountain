---
id: balanced-trees-and-hashing
title: "How Dictionaries Work: Balanced Trees and Hashing"
sidebar_label: Balanced Trees and Hashing
description: "What happens inside a dictionary: hash tables, AVL trees, why growing a list is cheap, and why sorting can't beat n log n."
tags: [algorithms, data-structures, hashing, avl-tree, amortized-analysis]
---

import { Bars, Choose, Compare, Nodes } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

A **dictionary** stores things under a key and finds them again fast, such as a phone number under a name. There are two main ways to build one: a **hash table** and a **balanced tree**.

This page looks inside. For how to use them, see [Data Structures](../cs-concepts/data-structures.md).

## If You Only Remember Five Things

1. **A hash table turns the key into a slot number.** It takes about one step, but keeps things in no order.
2. **A balanced tree takes `O(log n)` for everything,** and it's always sorted.
3. **Collisions are normal.** Two keys landing in the same slot is expected, and isn't a bug.
4. **Rotations** keep a tree short.
5. **Amortized** means the average over many operations: one slow step, paid for by many quick ones.

<Choose
  caption="Which one?"
  rows={[
    { when: "Just look things up", pick: "Hash table", why: "dict in Python, Map in JavaScript, HashMap in Java" },
    { when: "In order, a range, or the closest key", pick: "Balanced tree", why: "TreeMap in Java, std::map in C++" },
    { when: "Only the biggest or smallest", pick: "Heap" },
  ]}
/>

## 1. Hash Tables

<div className="lead">

A **hash function** turns the key into a slot number. To find something, work out the number again and go straight there.

</div>

Picture a cloakroom with 8 hooks, where your name decides which hook your coat goes on. Sooner or later two coats get the same hook, which is called a **collision**:

<Compare
  caption="Two ways to deal with it."
  items={[
    { level: "ok", title: "Chaining", text: "Each slot holds\na small list", note: "Simple, and copes well when quite full." },
    { level: "ok", title: "Open addressing", text: "Slot taken?\nTry the next one", note: "Quick in memory. Keep it well under full." },
  ]}
/>

The **load factor** is the number of items divided by the number of slots. As it grows, searching takes longer, so when it passes a limit (Java uses 0.75), the table roughly doubles and everything moves.

```python
class HashTable:
    def __init__(self):
        self.slots = [[] for _ in range(4)]
        self.count = 0

    def _slot(self, key):
        return self.slots[hash(key) % len(self.slots)]

    def put(self, key, value):
        slot = self._slot(key)
        for i, (k, _) in enumerate(slot):
            if k == key:
                slot[i] = (key, value)
                return
        slot.append((key, value))
        self.count += 1
        if self.count > 0.75 * len(self.slots):
            old = [pair for s in self.slots for pair in s]
            size = 2 * len(self.slots)
            self.slots = [[] for _ in range(size)]
            for k, v in old:
                self._slot(k).append((k, v))

    def get(self, key):
        for k, v in self._slot(key):
            if k == key:
                return v
        return None

table = HashTable()
for n in range(10):
    table.put(n, n * n)
table.get(7), len(table.slots)  # (49, 16)
```

**Worst case:** if every key lands in one slot, it's just a slow list, `O(n)`. Attackers have used this on purpose, so many languages mix a random number into the hash of a text, and change it each time the program starts.

**With open addressing, don't just empty a slot when deleting.** A search would stop at the gap too early. Leave a marker that says "deleted, keep looking".

## 2. Balanced Trees

<div className="lead">

A balanced tree keeps smaller keys on the left and bigger ones on the right. When one side gets too tall, it **rotates** to stay short.

</div>

Without rotating, a **binary search tree** can go wrong. If you add 1, 2, 3, 4, 5 in order, it turns into a long stick that's no better than a list.

An **AVL tree** fixes that with one rule: **at every node, the two sides differ in height by at most 1.** When adding something breaks the rule, it rotates:

<Nodes
  caption="Left: 1, 2, 3 added in order make a stick. Right: one rotation lifts the middle one. Smaller is still on the left."
  width={460}
  height={190}
  nodes={[
    { id: "a1", x: 50, y: 30, label: "1" },
    { id: "a2", x: 100, y: 95, label: "2", on: true },
    { id: "a3", x: 150, y: 160, label: "3" },
    { id: "b2", x: 340, y: 50, label: "2", on: true },
    { id: "b1", x: 280, y: 130, label: "1" },
    { id: "b3", x: 400, y: 130, label: "3" },
  ]}
  edges={[["a1", "a2"], ["a2", "a3"], ["b2", "b1"], ["b2", "b3"]]}
/>

| Shape | Fix |
|---|---|
| Straight line leaning right | One rotation left |
| Straight line leaning left | One rotation right |
| A zigzag | Straighten it with one rotation, then rotate the other way |

A million keys fit in a tree about 20 to 28 levels deep.

<details>
<summary>AVL Insertion in Code</summary>

```python
class Node:
    def __init__(self, key):
        self.key, self.left, self.right, self.height = key, None, None, 1

def height(n): return n.height if n else 0
def refresh(n): n.height = 1 + max(height(n.left), height(n.right))

def rotate_left(n):
    up = n.right
    n.right, up.left = up.left, n
    refresh(n); refresh(up)
    return up

def rotate_right(n):
    up = n.left
    n.left, up.right = up.right, n
    refresh(n); refresh(up)
    return up

def insert(n, key):
    if n is None:
        return Node(key)
    if key < n.key:
        n.left = insert(n.left, key)
    else:
        n.right = insert(n.right, key)
    refresh(n)
    lean = height(n.left) - height(n.right)
    if lean > 1:                          # too tall on the left
        if height(n.left.left) < height(n.left.right):
            n.left = rotate_left(n.left)  # a zigzag: straighten first
        return rotate_right(n)
    if lean < -1:
        if height(n.right.right) < height(n.right.left):
            n.right = rotate_right(n.right)
        return rotate_left(n)
    return n

root = None
for key in range(1, 8):
    root = insert(root, key)
root.key, root.height  # (4, 3)
```

</details>

**Others you'll meet:** a **red-black tree** is a bit less strict and does fewer rotations, so libraries like it. **B+ trees** are very wide, for disks: see [Transactions and Indexes](../system-design/transactions-and-indexes.md).

**Augmenting** means storing something extra in each node, such as the size of its subtree. Then you can ask "what's the 100th smallest?" in `O(log n)`.

## 3. Why Growing a List Is Cheap

<div className="lead">

When a list is full, it **doubles** its space. That makes the slow copies so rare that adding costs about 3 steps on average.

</div>

A list with room for 4 is full. To add a 5th item, it moves to a bigger space and copies everything, which is slow. Even so, `append` is called `O(1)`:

<Bars
  caption="Work for each append, starting with room for 1 and doubling when full. The tall ones get rarer."
  bars={[
    { label: "1st", value: 1, display: "1" },
    { label: "2nd", value: 2, display: "2 (copies 1)" },
    { label: "3rd", value: 3, display: "3 (copies 2)" },
    { label: "4th", value: 1, display: "1" },
    { label: "5th", value: 5, display: "5 (copies 4)" },
    { label: "6th", value: 1, display: "1" },
    { label: "7th", value: 1, display: "1" },
    { label: "8th", value: 1, display: "1" },
  ]}
/>

Adding `n` things costs less than `3n` in total. Think of each item paying 3 coins when it arrives: one for itself now, and two saved up for moving day.

**Doubling is the key.** If the list grew by 10 slots each time, copying would take over and cost `O(n²)` in total.

## 4. Sorting Can't Beat n log n

<div className="lead">

If all you can do is compare two items, then in the worst case you need about `n log n` comparisons, however clever you are.

</div>

Each comparison gives a yes or a no, and `k` yes/no answers can tell apart at most `2^k` things. There are `n!` possible orders, so you need at least `log2(n!)` questions, which is about `n log n`.

Merge sort already reaches that, so nobody will ever find a much better comparison sort. **Counting sort** gets round it by not comparing, because it uses the numbers as positions. See [Sorting](../cs-concepts/sorting-algorithms.md).

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "How does a hash table find something so fast?", answer: "It turns the key into a slot number and goes straight there." },
    { ask: "What's a collision, and what are the two fixes?", answer: "Two keys get the same slot. Keep a small list there, or try the next slots." },
    { ask: "When is a balanced tree better than a hash table?", answer: "When you need things in order, a range, or the nearest key." },
    { ask: "What's the AVL rule?", answer: "At every node, the heights of the two sides differ by at most 1." },
    { ask: "Why is append O(1) amortized?", answer: "Doubling makes the slow copies so rare that the average stays at about 3 steps." },
  ]}
/>
