---
title: Big-O and Coding Interviews
sidebar_label: Big-O & Interviews
description: Big-O notation explained with Python examples, complexity cheat tables, and a step-by-step approach to solving coding interview problems.
tags: [algorithms, data-structures, coding-interviews, big-o, python, leetcode]
---

**Big-O** describes how the work an algorithm does (its time) or the memory it needs (its space) **grows as the input size `n` grows**. It is not a stopwatch. It tells you the shape of the growth curve, so you can compare two solutions before you run either one.

Interviewers care about it because most problems have a slow brute-force answer and a faster, smarter one. Being able to say "this is `O(n²)`, and I can get it to `O(n)`" is the core skill.

## What Big-O Measures

- **Time complexity:** how the number of basic steps grows with `n`.
- **Space complexity:** how the extra memory grows with `n` (not counting the input itself, unless asked).
- **Worst case by default:** Big-O is an upper bound. Linear search is `O(n)` even though you might get lucky on the first element.
- **Drop constants:** `O(2n)` becomes `O(n)`. Constants depend on hardware and language, not on the algorithm's shape.
- **Drop lower terms:** `O(n² + n)` becomes `O(n²)`. For large `n`, the biggest term dominates.
- **Different inputs, different letters:** looping over two arrays of sizes `a` and `b` is `O(a + b)`, not `O(n)`.

```python
def example(nums):
    total = 0
    for x in nums:        # O(n)
        total += x
    for x in nums:        # O(n)
        print(x)
    return total          # O(n) + O(n) = O(2n) = O(n)
```

## Common Complexity Classes

Listed from fastest to slowest growth.

| Class | Name | Example | `n = 1,000` roughly |
| --- | --- | --- | --- |
| `O(1)` | Constant | Array index, hash map lookup | 1 |
| `O(log n)` | Logarithmic | Binary search | 10 |
| `O(n)` | Linear | Scan a list for the max | 1,000 |
| `O(n log n)` | Linearithmic | Merge sort, heap sort | 10,000 |
| `O(n²)` | Quadratic | Check every pair, bubble sort | 1,000,000 |
| `O(2ⁿ)` | Exponential | All subsets, naive Fibonacci | astronomically large |
| `O(n!)` | Factorial | All permutations | even larger |

Rule of thumb for interviews: with `n` up to about 10⁵ you need `O(n log n)` or better. With `n` up to about 20 an exponential `O(2ⁿ)` solution is fine. With `n` up to about 10 even `O(n!)` can pass.

## How to Analyze Code

### Simple and Sequential Loops

Add sequential blocks, then keep the biggest.

```python
def two_loops(nums):
    for x in nums:            # O(n)
        pass
    for _ in range(100):      # O(1), a fixed 100 steps
        pass
# Total: O(n + 1) = O(n)
```

### Nested Loops

Multiply loops that sit inside each other.

```python
def has_duplicate_brute(nums):
    n = len(nums)
    for i in range(n):                 # n times
        for j in range(i + 1, n):      # up to n times each
            if nums[i] == nums[j]:
                return True
    return False
# n(n-1)/2 comparisons -> O(n²), space O(1)
```

An inner loop over a different input is `O(a * b)`. An inner loop that does not depend on `n` is just a constant.

### Logarithmic Halving

If each step cuts the remaining work in half (or by any constant factor), the loop runs `log₂ n` times.

```python
def binary_search(nums, target):      # nums is sorted
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1              # throw away the left half
        else:
            hi = mid - 1              # throw away the right half
    return -1
# O(log n) time, O(1) space
```

A loop that **doubles** its counter (`i *= 2`) is also `O(log n)`.

### Recursion

Count **how many calls** are made and **how much work each call does**. See [Recursion Fundamentals](./recursion-fundamentals.md) for the call stack.

| Recursion shape | Example | Time | Space (call stack) |
| --- | --- | --- | --- |
| One call, `n - 1` | Factorial, sum of a list | `O(n)` | `O(n)` |
| One call, `n / 2` | Recursive binary search | `O(log n)` | `O(log n)` |
| Two calls, `n - 1` | Naive Fibonacci | `O(2ⁿ)` | `O(n)` |
| Two calls, `n / 2`, plus `O(n)` merge | Merge sort | `O(n log n)` | `O(n)` extra (plus `O(log n)` stack) |
| Branch `n` ways, depth `n` | Permutations | `O(n * n!)` | `O(n)` |

```python
def fib(n):                  # naive: two calls per level
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)
# About 2ⁿ calls. Adding memoization makes it O(n) time, O(n) space.
```

## Amortized Analysis

**Amortized** cost is the average cost per operation over a whole sequence, even if a single operation is occasionally expensive.

The classic case is appending to a Python list (a dynamic array):

- Most appends write into spare capacity: `O(1)`.
- When the array is full, it allocates a bigger block (about double, or roughly 1.125x in CPython) and copies everything: `O(n)`.
- Resizes happen rarely and the capacity grows geometrically, so the total copying over `n` appends is `O(n)`. The cost per append averages out to **`O(1)` amortized**.

```python
nums = []
for i in range(1_000_000):
    nums.append(i)       # O(1) amortized, occasional O(n) resize
```

Hash table inserts work the same way (occasional rehash, `O(1)` amortized).

## Space Complexity

Count the **extra** memory your algorithm allocates, as a function of `n`.

- **Variables only:** `O(1)`. Example: the running min in [Best Time to Buy and Sell Stock](./two-pointers-sliding-window.md).
- **A new list, set or dict that grows with the input:** `O(n)`.
- **A 2D grid of size `n x n`:** `O(n²)`.
- **The call stack counts.** Each recursive call adds a frame, so recursion depth `d` costs `O(d)` space, even if you declare no variables.

```python
def sum_list(nums, i=0):
    if i == len(nums):
        return 0
    return nums[i] + sum_list(nums, i + 1)
# Time O(n). Space O(n) from n stack frames.
# The loop version, `total = 0; for x in nums: total += x`, is O(1) space.
```

Python's default recursion limit is 1000 frames, which is another reason to prefer loops for deep linear recursion.

## Big-O Cheat Tables

### Data Structure Operations

| Structure | Access | Search | Insert | Delete | Notes |
| --- | --- | --- | --- | --- | --- |
| Array / Python list | `O(1)` | `O(n)` | `O(n)` (end: `O(1)` amortized) | `O(n)` (end: `O(1)`) | Shifting elements costs `O(n)` |
| Linked list | `O(n)` | `O(n)` | `O(1)` at a known node or head | `O(1)` at a known node or head | Finding the node first is `O(n)` |
| Stack / Queue (`deque`) | `O(n)` | `O(n)` | `O(1)` push/enqueue | `O(1)` pop/dequeue | Use `collections.deque`, not `list.pop(0)` |
| Hash map / set | n/a | `O(1)` average, `O(n)` worst | `O(1)` average | `O(1)` average | Worst case is many collisions |
| Binary search tree | n/a | `O(log n)` balanced, `O(n)` skewed | `O(log n)` balanced | `O(log n)` balanced | Balanced trees guarantee `O(log n)` |
| Binary heap | peek min: `O(1)` | `O(n)` | `O(log n)` | `O(log n)` for min | Building a heap from `n` items is `O(n)` |

See [Data Structures](./data-structures.md) for how each one works.

### Common Algorithms

| Algorithm | Time | Space |
| --- | --- | --- |
| Linear search | `O(n)` | `O(1)` |
| Binary search (sorted input) | `O(log n)` | `O(1)` |
| Sorting (merge, heap; Python `sorted`) | `O(n log n)` | `O(n)` for merge/Timsort, `O(1)` for heap |
| BFS / DFS on a graph | `O(V + E)` | `O(V)` |
| Dijkstra with a min-heap | `O((V + E) log V)` | `O(V)` |
| Two pointers / sliding window | `O(n)` | `O(1)` typically |
| Subsets (backtracking) | `O(n * 2ⁿ)` | `O(n)` stack |
| Permutations (backtracking) | `O(n * n!)` | `O(n)` stack |

`V` is the number of vertices (nodes) and `E` is the number of edges. For full sorting detail see [Sorting Algorithms](./sorting-algorithms.md).

## Solving a Coding Interview Problem

Follow the same steps every time. Talk out loud throughout, because the interviewer is grading your thinking, not just the final code.

1. **Clarify.** Restate the problem. Ask about input size, value ranges, duplicates, empty input, negative numbers, and whether the input is sorted.
2. **Examples.** Write one normal case and one or two edge cases (empty, single element, all equal). Walk through the expected output by hand.
3. **Brute force.** State the obvious solution and its complexity, even if it is slow. This proves you understand the problem and gives you a baseline.
4. **Optimize.** Ask what work is repeated. Can a hash map, sorting, two pointers or a better data structure remove it? State the new time and space.
5. **Code.** Write clean code with clear names. Do not start until you and the interviewer agree on the approach.
6. **Test.** Trace your code on your examples by hand, then on the edge cases. Fix bugs calmly.
7. **Analyze.** State final time and space complexity and explain why.

### Worked Example: Two Sum

Given `nums` and a `target`, return the indexes of the two numbers that add up to `target`.

```python
# Brute force: check every pair. Time O(n²), space O(1).
def two_sum_brute(nums, target):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]
    return []

# Optimized: remember what we have seen. Time O(n), space O(n).
def two_sum(nums, target):
    seen = {}                          # value -> index
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return []
```

This trades `O(n)` extra space for a drop from `O(n²)` to `O(n)` time. That time-for-space trade is the most common optimization in interviews.

## Recognizing the Pattern

Most problems are a known pattern in disguise. Look for the clue.

| Clue in the problem | Pattern to try |
| --- | --- |
| Sorted array, find a pair or target | Two pointers or binary search |
| Contiguous subarray or substring, longest/shortest/max | Sliding window (see [Two Pointers vs. Sliding Window](./two-pointers-sliding-window.md)) |
| Top `k`, `k`-th largest, running median | Heap (priority queue) |
| Need fast lookup, counting, duplicates, "have I seen this" | Hash map or set |
| All combinations, subsets, permutations, "generate all" | Backtracking (recursion) |
| Shortest path in an unweighted graph or grid | BFS |
| Explore every path, connected components, tree traversal | DFS |
| Weighted shortest path | Dijkstra |
| Overlapping subproblems, "number of ways", min/max cost | Dynamic programming |
| Matching brackets, nested structure, undo | Stack |
| Next greater or smaller element | Monotonic stack |
| Dependencies or ordering ("course schedule") | Topological sort |
| Search space with a yes/no check ("minimum speed that works") | Binary search on the answer |
| Linked list cycle or middle | Fast and slow pointers |
| Prefix, autocomplete, dictionary of words | Trie |

When stuck, ask: "Would sorting first help?" and "Can I store something in a hash map to avoid a second loop?"

## Practice Resources

### Problem Lists

- [Blind 75](https://leetcode.com/discuss/general-discussion/460599/blind-75-leetcode-questions): the original compact list of 75 essential questions. Good if you have 2 to 4 weeks.
- [NeetCode 150](https://neetcode.io/practice): an expanded list grouped by pattern, with video explanations. Good for a thorough pass.

### Platforms

- [LeetCode](https://leetcode.com/): the standard site. Filter by topic and difficulty, and use the "Explore" cards for guided learning.
- [NeetCode](https://neetcode.io/): free video walkthroughs for most classic problems, organized in a roadmap.

### Habits That Work

- Learn by pattern, not by memorizing individual problems.
- Attempt a problem for 20 to 30 minutes, then read the solution, then re-solve it from scratch a few days later.
- Always write the time and space complexity next to your solution.
- Practice talking out loud and writing code without autocomplete.
