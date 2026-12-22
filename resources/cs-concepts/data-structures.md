---
title: Data Structures
sidebar_label: Data Structures
description: A practical guide to core data structures with Big-O costs, when to use each, and short Python snippets built on the standard library.
tags: [data-structures, algorithms, coding-interviews, python, big-o]
---

A **data structure** is a way of organizing data so that the operations you care about (look up, add, remove, order) are cheap. There is no best structure, only the best fit for the operations your problem repeats most. Costs below use Big-O; see [Big-O for Coding Interviews](./big-o-coding-interviews.md) for the notation.

## Summary Table

| Structure | Access | Search | Insert | Delete | Typical use |
| --- | --- | --- | --- | --- | --- |
| Array / `list` | `O(1)` | `O(n)` | `O(n)` (end: `O(1)` amortized) | `O(n)` (end: `O(1)`) | Ordered data, index lookup |
| Linked list | `O(n)` | `O(n)` | `O(1)` at a known node | `O(1)` at a known node | Cheap splicing, LRU caches |
| Stack | `O(n)` | `O(n)` | `O(1)` push | `O(1)` pop | Undo, parsing, DFS |
| Queue / deque | `O(n)` | `O(n)` | `O(1)` | `O(1)` | BFS, scheduling, sliding window |
| Hash map / set | n/a | `O(1)` avg | `O(1)` avg | `O(1)` avg | Counting, lookups, dedupe |
| BST (balanced) | `O(log n)` | `O(log n)` | `O(log n)` | `O(log n)` | Sorted data with updates |
| Heap | `O(1)` min/max | `O(n)` | `O(log n)` | `O(log n)` (top) | Top-K, priority scheduling |
| Trie | n/a | `O(L)` | `O(L)` | `O(L)` | Prefix search, autocomplete |
| Graph (adj. list) | n/a | `O(V + E)` | `O(1)` add edge | `O(deg)` | Networks, dependencies, maps |
| Union-find | n/a | ~`O(1)` | ~`O(1)` union | n/a | Connected components |

Notes: hash map worst case is `O(n)` when everything collides. An unbalanced BST degrades to `O(n)`. `L` is the key length, `V` and `E` are vertices and edges. "Amortized" means averaged over many operations.

## Arrays and Dynamic Arrays

An **array** stores items in one contiguous block, so `a[i]` is a single address calculation. A **dynamic array** (Python `list`) grows by allocating a bigger block and copying when full, which makes appends `O(1)` amortized.

- Use for: ordered data, random access by index, stacks, anything you loop over.
- Avoid for: frequent inserts or deletes at the front or middle (`O(n)` shifting).

```python
nums = [4, 8, 15]
nums.append(16)        # O(1) amortized
nums.insert(0, 1)      # O(n): shifts everything right
nums.pop()             # O(1)
nums.pop(0)            # O(n): use deque instead
print(nums[2])         # O(1) access
print(15 in nums)      # O(n) search
```

## Strings

A string is an array of characters. In Python it is **immutable**, so every "change" builds a new string.

- Use for: text, parsing, pattern problems (often paired with a hash map or [two pointers](./two-pointers-sliding-window.md)).
- Gotcha: `s += c` in a loop is `O(n²)` overall. Collect pieces in a list and `"".join()` once.

```python
parts = []
for ch in "hello":
    parts.append(ch.upper())
result = "".join(parts)   # O(n) total
print(result[::-1])       # reverse via slicing: "OLLEH"
```

## Linked Lists

A linked list is a chain of **nodes**, each holding a value and a pointer to the next node. No shifting on insert, but no index access either.

### Singly Linked

Each node points forward only. Insert or delete at the head is `O(1)`; reaching the k-th node is `O(k)`.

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

### Doubly Linked

Each node also keeps a `prev` pointer, so you can delete a node you already hold in `O(1)` and walk both ways. It costs extra memory per node and is the core of LRU caches (paired with a hash map).

- Use for: frequent splicing, LRU cache, undo history.
- Fast and slow pointers solve cycle and middle-node problems in `O(n)` time and `O(1)` space.

## Stacks

A **stack** is last in, first out (LIFO). A Python `list` works: `append` pushes and `pop` pops, both `O(1)`.

- Use for: undo, matching brackets, expression evaluation, iterative DFS, monotonic stack problems.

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

## Queues and Deques

A **queue** is first in, first out (FIFO). A **deque** (double-ended queue) supports `O(1)` add and remove at both ends. Never use `list.pop(0)` as a queue, it is `O(n)`.

- Use for: BFS, task scheduling, sliding window maximum (deque as a monotonic queue).

```python
from collections import deque

q = deque([1, 2, 3])
q.append(4)         # enqueue at right
first = q.popleft() # dequeue from left, O(1)
q.appendleft(0)     # deque also works as a stack or both
print(first, list(q))  # 1 [0, 2, 3, 4]
```

## Hash Maps and Sets

A **hash map** (Python `dict`) turns a key into an array index with a **hash function**, giving `O(1)` average lookup, insert and delete. A **set** is a hash map with keys only.

- Use for: counting, caching, "have I seen this?", grouping, two-sum style lookups.
- Keys must be hashable (immutable): ints, strings, tuples, not lists.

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

### Collisions

Two keys can hash to the same slot. Two common fixes:

- **Chaining**: each slot holds a small list of entries.
- **Open addressing**: probe for the next free slot (CPython's `dict` does this).

With many collisions, lookups degrade toward `O(n)`.

### Load Factor

Load factor = entries / slots. As it rises, collisions rise. Implementations **resize** (usually double and rehash) once it passes a threshold, which keeps operations `O(1)` amortized.

## Trees

A **tree** is a connected structure of nodes with one root and no cycles. Each node has children.

### Binary Tree

Each node has at most two children (`left`, `right`).

```python
class TreeNode:
    def __init__(self, val, left=None, right=None):
        self.val, self.left, self.right = val, left, right
```

### Binary Search Tree (BST)

A binary tree where every left descendant is smaller and every right descendant is larger than the node. Search, insert and delete walk one path, so they cost `O(h)` where `h` is the height: `O(log n)` when balanced, `O(n)` if it degenerates into a chain.

```python
def bst_search(node, target):
    while node:
        if target == node.val:
            return node
        node = node.left if target < node.val else node.right
    return None
```

### Balanced Trees

AVL and red-black trees rotate nodes on insert and delete to keep height `O(log n)`. Python has no built-in one; in practice you use them through language libraries or databases (B-trees for indexes). For interviews, know that "balanced" guarantees `O(log n)`.

### Traversals

| Order | Visit | Typical use |
| --- | --- | --- |
| Inorder | left, node, right | Sorted output of a BST |
| Preorder | node, left, right | Copying or serializing a tree |
| Postorder | left, right, node | Deleting, computing heights |
| Level order | row by row | Shortest depth, BFS |

```python
from collections import deque

def inorder(node):                      # recursion: see recursion-fundamentals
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

Tree traversals lean on recursion; see [Recursion Fundamentals](./recursion-fundamentals.md). All traversals are `O(n)` time. Recursive ones use `O(h)` stack space.

## Heaps and Priority Queues

A **heap** is a complete binary tree stored in an array where each parent is smaller than its children (**min-heap**). The smallest item is always at index 0. A **priority queue** is the abstract idea (always serve the highest priority); a heap is how you build it.

- Use for: top-K, merging sorted lists, scheduling, Dijkstra's shortest path.
- Cost: peek `O(1)`, push and pop `O(log n)`, `heapify` a list in `O(n)`.
- Python's `heapq` is min-heap only. For a max-heap, push negated values.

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

## Tries

A **trie** (prefix tree) stores strings one character per edge, so words sharing a prefix share a path. Operations cost `O(L)` for a word of length `L`, independent of how many words are stored.

- Use for: autocomplete, prefix search, spell check, word-search puzzles.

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

## Graphs

A **graph** is vertices connected by edges (directed or undirected, weighted or not). Trees are graphs with no cycles.

### Adjacency List vs Matrix

| | Adjacency list | Adjacency matrix |
| --- | --- | --- |
| Space | `O(V + E)` | `O(V²)` |
| Check edge `u-v` | `O(deg(u))` | `O(1)` |
| List neighbors | `O(deg(u))` | `O(V)` |
| Best for | Sparse graphs (most cases) | Dense graphs, fast edge checks |

```python
from collections import defaultdict

graph = defaultdict(list)
for u, v in [(1, 2), (1, 3), (2, 4)]:
    graph[u].append(v)
    graph[v].append(u)          # undirected
```

### BFS and DFS

Both visit every vertex and edge once: `O(V + E)`. Always track `visited` to avoid infinite loops on cycles.

- **BFS** (queue): explores level by level, finds the shortest path in an unweighted graph.
- **DFS** (stack or recursion): goes deep first, good for cycles, components and paths.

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

## Union-Find

**Union-find** (disjoint set union) tracks which items belong to the same group. `find` returns a group's representative; `union` merges two groups. With **path compression** and **union by size**, each operation is nearly `O(1)` (inverse Ackermann, effectively constant).

- Use for: connected components, cycle detection in undirected graphs, Kruskal's minimum spanning tree.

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
            return False                # already connected
        if self.size[ra] < self.size[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra
        self.size[ra] += self.size[rb]
        return True
```

## Which One Do I Use?

| You need to... | Reach for |
| --- | --- |
| Look up or count by key fast | Hash map (`dict`, `Counter`) |
| Check "seen before?" | Set |
| Keep items ordered, index into them | Array (`list`) |
| Undo, match brackets, DFS | Stack (`list`) |
| BFS, process in arrival order | Queue (`deque`) |
| Add and remove at both ends | Deque |
| Always get the smallest or largest | Heap (`heapq`) |
| Keep sorted data with fast inserts | Balanced BST (or `sorted` + `bisect` for small data) |
| Search words by prefix | Trie |
| Model connections or dependencies | Graph (adjacency list) |
| Group items and merge groups | Union-find |
| Splice nodes in `O(1)` | Linked list |

Once the structure is chosen, sorting and scanning patterns come next: see [Sorting Algorithms](./sorting-algorithms.md) and [Two Pointers vs. Sliding Window](./two-pointers-sliding-window.md).

:::tip Related
Learn how to compare these costs in [Big-O for Coding Interviews](./big-o-coding-interviews.md), and practice tree and graph traversal with [Recursion Fundamentals](./recursion-fundamentals.md).
:::
