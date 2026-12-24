---
title: Data Structures
sidebar_label: Data Structures
description: The main ways to store data, explained with pictures and everyday comparisons, with when to use each and short Python examples.
tags: [data-structures, algorithms, coding-interviews, python, big-o]
---

import { Choose, Cells, Nodes } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

A **data structure** is a way of storing things so that what you do most often is quick. It's like storage at home: a shelf, a pile, a filing cabinet and a family tree all hold things, but each is good at something different.

## If You Only Remember Five Things

1. **List:** things in order. It's quick to get one by its position, but slow to search.
2. **Hash map:** look anything up by name, almost instantly. It's the most useful one in interviews.
3. **Stack:** last in, first out. **Queue:** first in, first out.
4. **Tree:** things with a parent and children, like folders.
5. **Graph:** things connected any way at all, like a map of roads.

On this page, `O(1)` means instant, `O(log n)` means very quick, and `O(n)` means it has to look through everything. See [Big-O](./big-o-coding-interviews.md).

## 1. Which One Do I Need?

<div className="lead">

Start from what you need to do most often, and pick the one that makes that quick.

</div>

<Choose
  caption="What do you need to do most?"
  rows={[
    { when: "Look something up by name, or count things", pick: "Hash map", why: "dict, Counter" },
    { when: "Have I seen this before?", pick: "Set" },
    { when: "Keep things in order", pick: "List" },
    { when: "Undo, or match brackets", pick: "Stack", why: "A list works" },
    { when: "Handle things in the order they arrived", pick: "Queue", why: "deque" },
    { when: "Always get the smallest or largest", pick: "Heap", why: "heapq" },
    { when: "Keep things sorted while adding more", pick: "Balanced search tree", why: "Or bisect on a small list" },
    { when: "Autocomplete", pick: "Trie" },
    { when: "Connections: friends, roads, dependencies", pick: "Graph" },
    { when: "Which group is this in?", pick: "Union-find" },
  ]}
/>

## 2. List (Array)

<div className="lead">

A list is a row of numbered boxes. The computer can jump straight to any box, but adding at the front is slow because everything has to move over.

</div>

<Cells
  caption="Adding at the end is instant. Adding at the front moves everything."
  rows={[
    { label: "Start", cells: [4, 8, 15] },
    { label: "Add 16 at the end: O(1)", cells: [4, 8, 15, 16], on: [3] },
    { label: "Add 1 at the front: O(n)", cells: [1, 4, 8, 15, 16], on: [0, 1, 2, 3, 4] },
  ]}
/>

<details>
<summary>The Code (Python)</summary>

```python
nums = [4, 8, 15]
nums.append(16)        # O(1) amortized
nums.insert(0, 1)      # O(n): shifts everything right
nums.pop()             # O(1)
nums.pop(0)            # O(n): use deque instead
print(nums[2])         # O(1) access
print(15 in nums)      # O(n) search
```

**Text is a list of letters you can't change**, so adding to it in a loop makes a new copy every time. Collect the pieces, then join them once:

```python
parts = []
for ch in "hello":
    parts.append(ch.upper())
result = "".join(parts)   # O(n) total
print(result[::-1])       # reverse via slicing: "OLLEH"
```

</details>

## 3. Hash Map and Set

<div className="lead">

A hash map is like a coat check. You hand over a ticket (the *key*) and get your coat (the *value*) straight away, without anyone searching the room.

</div>

<Nodes
  caption="A hash function turns the key into a slot number, so there is nothing to search."
  arrows
  width={440}
  height={70}
  nodes={[
    { id: "k", x: 55, y: 35, label: "\"apple\"" },
    { id: "h", x: 170, y: 35, label: "hash" },
    { id: "s", x: 275, y: 35, label: "slot 3", on: true },
    { id: "v", x: 385, y: 35, label: "$1.50" },
  ]}
  edges={[["k", "h"], ["h", "s"], ["s", "v"]]}
/>

A **set** is the same with only the tickets, so it just tells you whether something is there.

**Good habit:** whenever you're about to write a loop inside a loop, ask whether a hash map could remember something for you.

<details>
<summary>The Code (Python)</summary>

```python
from collections import defaultdict, Counter

seen = set()
for x in [3, 1, 3, 2]:
    if x in seen:           # O(1) average
        print("duplicate", x)
    seen.add(x)

groups = defaultdict(list)  # missing key starts as []
for w in ["eat", "tea", "tan"]:
    groups["".join(sorted(w))].append(w)

print(Counter("banana"))    # Counter({'a': 3, 'n': 2, 'b': 1})
```

Keys must be things that can't change, such as text, numbers and tuples. A list can't be a key.

</details>

<details>
<summary>What If Two Keys Land on the Same Slot?</summary>

That's a **collision**. The map either keeps a small list in that slot (**chaining**) or uses the next free one (**open addressing**, which Python does). When it gets too full, it moves everything to a bigger space. With very many collisions, lookups slow down to `O(n)`.

</details>

## 4. Stack and Queue

<div className="lead">

A stack is a pile of plates, where you take the one you put down last. A queue is a line at a shop, where whoever came first goes first.

</div>

<Cells
  caption="Added in the order A, B, C. The highlighted one comes out next."
  rows={[
    { label: "Stack: last in, first out", cells: ["A", "B", "C"], on: [2] },
    { label: "Queue: first in, first out", cells: ["A", "B", "C"], on: [0] },
  ]}
/>

| | Used for |
|---|---|
| **Stack** | Undo, the browser's back button, matching brackets |
| **Queue** | Print jobs, messages, exploring a map outward step by step |

<details>
<summary>The Code (Python)</summary>

**Stack:** check that brackets match.

```python
def is_balanced(s: str) -> bool:
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs and (not stack or stack.pop() != pairs[ch]):
            return False
    return not stack

print(is_balanced("{[()]}"))  # True
```

**Queue:** use `deque`, because taking from the front of a normal list is slow.

```python
from collections import deque

q = deque([1, 2, 3])
q.append(4)         # enqueue at right
first = q.popleft() # dequeue from left, O(1)
q.appendleft(0)     # deque also works as a stack or both
print(first, list(q))  # 1 [0, 2, 3, 4]
```

A **deque** ("deck") can add and remove at both ends.

</details>

## 5. Linked List

<div className="lead">

A linked list is a treasure hunt, where each item holds a clue to the next one. Adding in the middle is easy because you only change one clue, but to reach the 50th item you have to follow 49 of them.

</div>

<Nodes
  caption="Each item only knows the next one."
  arrows
  width={440}
  height={70}
  nodes={[
    { id: "1", x: 50, y: 35 },
    { id: "2", x: 150, y: 35 },
    { id: "3", x: 250, y: 35 },
    { id: "n", x: 365, y: 35, label: "nothing" },
  ]}
  edges={[["1", "2"], ["2", "3"], ["3", "n"]]}
/>

A **doubly linked** list also has a clue back to the previous item.

<details>
<summary>The Code (Python)</summary>

```python
class Node:
    def __init__(self, val, next=None):
        self.val = val
        self.next = next

head = Node(1, Node(2, Node(3)))
cur = head
while cur:               # traverse in O(n)
    print(cur.val)
    cur = cur.next
```

**Two walkers** find the middle in one go. One takes two steps while the other takes one:

```python
def middle(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
    return slow

print(middle(head).val)   # 2
```

If the list goes round in a circle, the fast one catches up with the slow one. That's how you find a loop without extra memory.

</details>

## 6. Tree

<div className="lead">

A tree is like folders: there's one item at the top (the *root*), and each item can have children below it.

</div>

The most famous kind is the **binary search tree**, where smaller things go left and bigger things go right. In a tidy tree, every step down skips about half of what's left:

<Nodes
  caption="Looking for 6: smaller than 8, go left. Bigger than 3, go right. Found it."
  width={400}
  height={190}
  nodes={[
    { id: "8", x: 200, y: 25, on: true },
    { id: "3", x: 110, y: 95, on: true },
    { id: "10", x: 290, y: 95 },
    { id: "1", x: 60, y: 165 },
    { id: "6", x: 160, y: 165, on: true },
    { id: "14", x: 340, y: 165 },
  ]}
  edges={[["8", "3"], ["8", "10"], ["3", "1"], ["3", "6"], ["10", "14"]]}
/>

**Watch out:** if you add things that are already in order, it becomes one long chain and loses its speed. A **balanced** tree rearranges itself to prevent that, and databases use this idea to find rows quickly.

<details>
<summary>The Code (Python)</summary>

```python
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right
```

```python
def bst_search(node, target):
    while node:
        if target == node.val:
            return node
        node = node.left if target < node.val else node.right
    return None
```

</details>

<details>
<summary>Visiting Every Item</summary>

<div className="stack">

| Order | Visit | Typical use |
| --- | --- | --- |
| Inorder | left, node, right | Sorted output of a BST |
| Preorder | node, left, right | Copying or serializing a tree |
| Postorder | left, right, node | Deleting, computing heights |
| Level order | row by row | Shortest depth, BFS |

</div>

```python
from collections import deque

def inorder(node):  # recursion: see recursion-fundamentals
    if node:
        yield from inorder(node.left)
        yield node.val
        yield from inorder(node.right)

def level_order(root):
    out, q = [], deque([root] if root else [])
    while q:
        node = q.popleft()
        out.append(node.val)
        for child in (node.left, node.right):
            if child:
                q.append(child)
    return out
```

These use [recursion](./recursion-fundamentals.md).

</details>

<details>
<summary>Four Tree Questions, One Shape</summary>

Most tree problems ask the left side, ask the right side, and join the two answers. The only hard part is what an empty spot should say:

```python
def total(node):
    if not node:
        return 0                 # nothing adds nothing
    return node.val + total(node.left) + total(node.right)

def height(node):
    if not node:
        return 0
    return 1 + max(height(node.left), height(node.right))

def contains(node, target):      # any tree, not just a sorted one
    if not node:
        return False
    return (node.val == target
            or contains(node.left, target)
            or contains(node.right, target))

def is_bst(node, low=float("-inf"), high=float("inf")):
    if not node:
        return True
    return (low < node.val < high
            and is_bst(node.left, low, node.val)
            and is_bst(node.right, node.val, high))
```

**The trap in the last one:** comparing each item with its parent isn't enough. A 9 deep on the left of an 8 can be fine next to its parent, and still be on the wrong side. So pass the limits down.

</details>

## 7. Heap

<div className="lead">

A heap always has the **smallest item on top**. The rest is only roughly in order, which is what makes it quick.

</div>

<Nodes
  caption="Every parent is smaller than its children, so the smallest is always at the top."
  width={400}
  height={190}
  nodes={[
    { id: "1", x: 200, y: 25, on: true },
    { id: "3", x: 110, y: 95 },
    { id: "5", x: 290, y: 95 },
    { id: "8", x: 60, y: 165 },
    { id: "9", x: 160, y: 165 },
  ]}
  edges={[["1", "3"], ["1", "5"], ["3", "8"], ["3", "9"]]}
/>

It works like a hospital waiting room, where the most urgent person is always next, whoever arrived first. That's why it's used to build a **priority queue**. Seeing the smallest is `O(1)`, and adding or removing is `O(log n)`.

<details>
<summary>The Code (Python)</summary>

```python
import heapq

h = []
for x in [5, 1, 8, 3]:
    heapq.heappush(h, x)
print(heapq.heappop(h))        # 1 (smallest)

nums = [5, 1, 8, 3, 9]
print(heapq.nlargest(2, nums)) # [9, 8]

heapq.heapify(nums)            # in place, O(n)
pq = []
heapq.heappush(pq, (2, "write"))   # (priority, task)
heapq.heappush(pq, (1, "plan"))
print(heapq.heappop(pq))       # (1, 'plan')
```

Python only has the smallest-first kind. For largest first, store the numbers as negatives.

</details>

## 8. Graph

<div className="lead">

A graph is like a map of cities and roads, where anything can connect to anything, even in circles. A tree is a graph with no loops, where everything is connected.

</div>

<Nodes
  caption="Points are called vertices or nodes. Lines are called edges."
  width={400}
  height={190}
  nodes={[
    { id: "A", x: 60, y: 95, on: true },
    { id: "B", x: 160, y: 30 },
    { id: "C", x: 160, y: 160 },
    { id: "D", x: 270, y: 95 },
    { id: "E", x: 350, y: 30 },
  ]}
  edges={[["A", "B"], ["A", "C"], ["B", "D"], ["C", "D"], ["D", "E"]]}
/>

### Two Ways to Explore From A

<div className="stack">

| | How it moves | Uses | Good for |
|---|---|---|---|
| **Breadth-first (BFS)** | Everything one step away, then two steps, like ripples in water | A queue | The path with the fewest steps |
| **Depth-first (DFS)** | One road to the end, then back to try the next | A stack or recursion | Loops, ordering and connectivity |

</div>

Always note where you've been, or you'll go around in circles.

<details>
<summary>The Code (Python)</summary>

**Store the connections.** Each point keeps a list of its neighbours.

```python
from collections import defaultdict

graph = defaultdict(list)
for u, v in [(1, 2), (1, 3), (2, 4)]:
    graph[u].append(v)
    graph[v].append(u)          # undirected
```

**Explore**

```python
from collections import deque

def bfs(graph, start):
    visited, q, order = {start}, deque([start]), []
    while q:
        node = q.popleft()
        order.append(node)
        for nxt in graph[node]:
            if nxt not in visited:
                visited.add(nxt)
                q.append(nxt)
    return order

def dfs(graph, node, visited=None):
    visited = visited if visited is not None else set()
    visited.add(node)
    for nxt in graph[node]:
        if nxt not in visited:
            dfs(graph, nxt, visited)
    return visited
```

</details>

<details>
<summary>List or Grid?</summary>

You can store a graph as a list of neighbours for each point (an **adjacency list**), or as a big grid of yes and no (an **adjacency matrix**). The list is right most of the time.

<div className="stack">

| | Adjacency list | Adjacency matrix |
| --- | --- | --- |
| Space | List: `O(V + E)` | Matrix: `O(V²)` |
| Check edge `u-v` | List: `O(deg(u))` | Matrix: `O(1)` |
| List neighbors | List: `O(deg(u))` | Matrix: `O(V)` |
| Best for | List: Sparse graphs (most cases) | Matrix: Dense graphs, fast edge checks |

</div>

`V` is the number of points, `E` the number of connections and `deg(u)` the number of neighbours of `u`.

</details>

**Go deeper:** [Graph Search and Spanning Trees](../algorithms/graph-algorithms.md), [Shortest Paths](../algorithms/shortest-paths.md), and [what happens inside a dictionary](../algorithms/balanced-trees-and-hashing.md).

## 9. Two Special Ones

<div className="lead">

You won't need these often, but each one makes a certain kind of problem easy.

</div>

### Trie

A trie is a tree that spells words, one letter per step. Words that start the same share a path, which is how autocomplete works.

<Nodes
  caption="car, cat and dog. Typing 'ca' leads to both car and cat. (Say it 'try'.)"
  width={400}
  height={250}
  nodes={[
    { id: "start", x: 200, y: 25 },
    { id: "c", x: 120, y: 90, on: true },
    { id: "d", x: 280, y: 90 },
    { id: "a", x: 120, y: 155, on: true },
    { id: "o", x: 280, y: 155 },
    { id: "r", x: 75, y: 222 },
    { id: "t", x: 165, y: 222 },
    { id: "g", x: 280, y: 222 },
  ]}
  edges={[["start", "c"], ["start", "d"], ["c", "a"], ["d", "o"], ["a", "r"], ["a", "t"], ["o", "g"]]}
/>

<details>
<summary>The Code (Python)</summary>

```python
class Trie:
    def __init__(self):
        self.root = {}

    def insert(self, word: str) -> None:
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["$"] = True            # end-of-word marker

    def starts_with(self, prefix: str) -> bool:
        node = self.root
        for ch in prefix:
            if ch not in node:
                return False
            node = node[ch]
        return True

t = Trie()
t.insert("cat")
print(t.starts_with("ca"))  # True
```

</details>

### Union-Find

Union-find keeps track of groups, like groups of friends who each have a leader. Two people are in the same group if they have the same leader, and to merge two groups, one leader starts following the other. It's almost instant.

<details>
<summary>The Code (Python)</summary>

```python
class UnionFind:
    def __init__(self, n: int):
        self.parent = list(range(n))
        self.size = [1] * n

    def find(self, x: int) -> int:
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]  # path compression
            x = self.parent[x]
        return x

    def union(self, a: int, b: int) -> bool:
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False  # already connected
        if self.size[ra] < self.size[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra
        self.size[ra] += self.size[rb]
        return True
```

</details>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    {
      ask: "What is a hash map best at?",
      answer: "Looking something up by its name, almost instantly.",
    },
    {
      ask: "Stack or queue: which one powers undo?",
      answer: "A stack, because the last thing you did is the first to be undone.",
    },
    {
      ask: "What does a heap promise?",
      answer: "The smallest item is on top. The rest is only roughly in order.",
    },
    {
      ask: "How is a graph different from a tree?",
      answer: "Anything can connect to anything, even in circles. A tree has no loops.",
    },
    {
      ask: "Breadth-first or depth-first: which finds the shortest path?",
      answer: "Breadth-first, when every step counts the same.",
    },
  ]}
/>

## All the Speeds

You don't need to memorize this table, only to know where it is.

<details>
<summary>Full Comparison Table</summary>

<div className="stack">

| Structure | Access | Search | Insert | Delete | Typical use |
| --- | --- | --- | --- | --- | --- |
| Array / `list` | Access: `O(1)` | Search: `O(n)` | Insert: `O(n)` (end: `O(1)` amortized) | Delete: `O(n)` (end: `O(1)`) | Ordered data, index lookup |
| Linked list | Access: `O(n)` | Search: `O(n)` | Insert: `O(1)` at a known node | Delete: `O(1)` at a known node | Cheap splicing, LRU caches |
| Stack | Access: `O(n)` | Search: `O(n)` | Insert: `O(1)` push | Delete: `O(1)` pop | Undo, parsing, DFS |
| Queue / deque | Access: `O(n)` | Search: `O(n)` | Insert: `O(1)` | Delete: `O(1)` | BFS, scheduling, sliding window |
| Hash map / set | Access: n/a | Search: `O(1)` avg | Insert: `O(1)` avg | Delete: `O(1)` avg | Counting, lookups, dedupe |
| BST (balanced) | Access: `O(log n)` | Search: `O(log n)` | Insert: `O(log n)` | Delete: `O(log n)` | Sorted data with updates |
| Heap | Access: `O(1)` min/max | Search: `O(n)` | Insert: `O(log n)` | Delete: `O(log n)` (top) | Top-K, priority scheduling |
| Trie | Access: n/a | Search: `O(L)` | Insert: `O(L)` | Delete: `O(L)` | Prefix search, autocomplete |
| Graph (adj. list) | Access: n/a | Search: `O(V + E)` | Insert: `O(1)` add edge | Delete: `O(deg)` | Networks, dependencies, maps |
| Union-find | Access: n/a | Search: ~`O(1)` | Insert: ~`O(1)` union | Delete: n/a | Connected components |

</div>

- `L` is the length of the word, `V` the number of points and `E` the number of connections.
- *Amortized* means averaged over many operations.
- A hash map can slow to `O(n)` if many keys collide, and so can a search tree that isn't balanced.

</details>

**Next:** [Sorting Algorithms](./sorting-algorithms.md) and [Two Pointers vs. Sliding Window](./two-pointers-sliding-window.md).

**Watch it explained** (freeCodeCamp.org):

- [Data Structures and Algorithms with Visualizations](https://www.youtube.com/watch?v=ybe6EGe_wjo): 2 hours 26 minutes, 2026. **Start here.**
- [Data Structures Easy to Advanced](https://www.youtube.com/watch?v=RBSGKlAvoiM): 8 hours, and explains how each one is built inside.
- [Binary Tree Algorithms](https://www.youtube.com/watch?v=fAAZixBzIAI): under 2 hours, one tree question after another, with drawings.
- [Algorithms and Data Structures](https://www.youtube.com/watch?v=8hly31xKli0) (5 hours) and [the same in Python](https://www.youtube.com/watch?v=pkYVOmU3MgA) (12 hours): slow and thorough, from the very beginning.
