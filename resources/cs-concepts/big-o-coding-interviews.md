---
title: Big-O and Coding Interviews
sidebar_label: Big-O & Interviews
description: Big-O in plain words with pictures, how to work it out from code, and a step-by-step way to solve coding interview problems.
tags: [algorithms, data-structures, coding-interviews, big-o, python, leetcode]
---

import { Flow, Bars, Choose, Growth } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"
import AlgoPlayer from "@site/src/components/AlgoPlayer"
import SiteLinks from "@site/src/components/SiteLinks"

**Big-O** answers one question: *if I give this code more data, how much slower does it get?* It isn't a stopwatch, because it only describes the shape of the slowdown.

Think of finding a name in a phone book. Reading every page is fine for 10 pages and hopeless for 10,000, but opening it in the middle and throwing away half each time barely slows down at all.

Have an interview soon? Go to [Solving an Interview Problem](#4-solving-an-interview-problem).

<Growth caption="Flat is great, steep is trouble. All of these look fine when there are only a few items." />

## If You Only Remember Five Things

1. **`n` is how much data you have.** Big-O says how the work grows as `n` grows.
2. **One loop is `O(n)`. A loop inside a loop is `O(n²)`.**
3. **Cutting the problem in half each time is `O(log n)`**, which is very fast.
4. **Only the biggest part counts.** `O(2n + 5)` is just `O(n)`.
5. **You can often trade memory for speed**, usually with a hash map.

## 1. The Common Ones

<div className="lead">

Read the table from top to bottom. Each row gets slow sooner than the one above it.

</div>

<Bars
  caption="Steps for 1,000 items. O(n²) would be 1,000,000 steps, a bar about 100 times longer than the longest one here."
  bars={[
    { label: "O(1)", value: 1, display: "1" },
    { label: "O(log n)", value: 10, display: "10" },
    { label: "O(n)", value: 1000, display: "1,000" },
    { label: "O(n log n)", value: 10000, display: "10,000" },
  ]}
/>

<div className="stack">

| Name | In plain words | Example |
| --- | --- | --- |
| `O(1)` constant | Same time, however much data | Get item 5 from a list |
| `O(log n)` logarithmic | Halve the problem each step | Binary search |
| `O(n)` linear | Look at everything once | Find the largest number |
| `O(n log n)` | A good sort | Merge sort |
| `O(n²)` quadratic | Compare everything with everything | Check every pair |
| `O(2ⁿ)` exponential | Doubles with each extra item | Every possible subset |
| `O(n!)` factorial | Every possible order | All arrangements of a list |

</div>

### What That Means in Time

With 10 items, everything is quick. The differences only show up as the list grows:

<div className="stack">

| | 1,000 items | 100,000 items | 1,000,000 items |
| --- | --- | --- | --- |
| `O(log n)` | Instant | Instant | Instant |
| `O(n)` | Instant | Instant | Instant |
| `O(n log n)` | Instant | Instant | Under a second |
| `O(n²)` | Instant | About 2 minutes | About 3 hours |

</div>

`O(2ⁿ)` doesn't even fit in the table, because it already takes about 130 days with only 50 items. These times assume 100 million simple steps a second, and real speeds vary.

## 2. How to Work It Out

<div className="lead">

Look at the loops first. Loops one after another add up, and a loop inside a loop multiplies.

</div>

<Choose
  caption="What do you see in the code?"
  rows={[
    { when: "One loop after another", pick: "Add, keep the biggest", why: "O(n) + O(n) is still O(n)" },
    { when: "A loop inside a loop", pick: "Multiply", why: "O(n) x O(n) is O(n²)" },
    { when: "Half is thrown away each time", pick: "O(log n)", why: "1,000 items take about 10 steps" },
    { when: "Two different lists, a and b", pick: "Use two letters", why: "O(a + b), not O(n)" },
    { when: "It calls itself", pick: "Number of calls x work in each", why: "See Recursion" },
  ]}
/>

Here is halving in action. It looks for a number in a sorted list, and throws away half of what's left at every step:

<AlgoPlayer algo="binarySearch" />

<details>
<summary>The Code for Each Case (Python)</summary>

**Loops one after another: `O(n)`**

```python
def example(nums):
    total = 0
    for x in nums:        # O(n)
        total += x
    for x in nums:        # O(n)
        print(x)
    return total          # O(n) + O(n) = O(2n) = O(n)
```

**A loop inside a loop: `O(n²)`**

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

**Halving: `O(log n)`**

See the binary search above. A loop that doubles its counter (`i *= 2`) is also `O(log n)`.

**Calling itself twice: `O(2ⁿ)`**

```python
def fib(n):  # naive: two calls per level
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)
# About 2ⁿ calls. Adding memoization makes it O(n) time, O(n) space.
```

</details>

## 3. Memory Counts Too

<div className="lead">

**Space complexity** is the same idea for memory. It says how much *extra* memory the code needs as the data grows.

</div>

<div className="stack">

| Your code uses | Memory |
| --- | --- |
| A few variables | `O(1)` |
| A new list, set or dictionary that grows with the input | `O(n)` |
| Recursion that goes 1,000 calls deep for 1,000 items | `O(n)`, because each unfinished call takes memory |

</div>

## 4. Solving an Interview Problem

<div className="lead">

Say your thinking out loud, because they're marking how you think and not only the final code.

</div>

<Flow
  play
  caption="The same steps every time, so you never freeze."
  steps={[
    { title: "Ask", note: "Size? Sorted? Empty? Duplicates?" },
    { title: "Example", note: "One normal, one odd" },
    { title: "Slow way", note: "Say it, with its Big-O" },
    { title: "Faster way", note: "What work is repeated?" },
    { title: "Code", note: "Once you both agree" },
    { title: "Test", note: "Trace it by hand, then give the Big-O" },
  ]}
/>

### Example: Two Sum

*Find two numbers in a list that add up to a target.*

- **Slow way, `O(n²)`:** check every pair.
- **Faster way, `O(n)`:** go through once and write down each number you've seen. For each new one, ask "have I already seen the number I need?" The price is `O(n)` memory.

<details>
<summary>Both Versions (Python)</summary>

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

</details>

## 5. Spotting the Pattern

<div className="lead">

Most problems are a known pattern in disguise, so learn the clues that give each one away.

</div>

<Choose
  caption="Stuck? Ask: would sorting help? Could a hash map save me a loop?"
  rows={[
    { when: "Seen this before? Counting? Duplicates?", pick: "Hash map or set" },
    { when: "Sorted list, find a pair", pick: "Two pointers, or binary search" },
    { when: "Longest or shortest run in a row", pick: "Sliding window" },
    { when: "Top 5, or the 3rd largest", pick: "Heap" },
    { when: "Every combination", pick: [{ name: "Backtracking", to: "/resources/algorithms/backtracking" }], why: "Recursion that tries, then undoes" },
    { when: "Shortest path, equal steps", pick: "Breadth-first search (BFS)" },
    { when: "Explore everything, or a tree", pick: "Depth-first search (DFS)" },
    { when: "Matching brackets, undo", pick: "Stack" },
    { when: "How many ways? Cheapest way?", pick: "Dynamic programming", why: "Save the answers to smaller versions" },
  ]}
/>

<details>
<summary>Less Common Patterns</summary>

| Clue | Pattern |
| --- | --- |
| Shortest path where steps have different costs | Dijkstra |
| Next larger or smaller item | Monotonic stack |
| Some things must come before others | Topological sort |
| "Smallest speed that still works" | Binary search on the answer |
| Loop or middle of a linked list | Fast and slow pointers |
| Autocomplete | Trie |

</details>

## Practice

<div className="lead">

Learn patterns instead of single problems. Try for 20 to 30 minutes, read the answer, then solve it again from scratch a few days later.

</div>

<SiteLinks
  sites={[
    { name: "NeetCode 150", icon: "neetcode", to: "https://neetcode.io/practice", note: "Grouped by pattern, with videos. The best place to start" },
    { name: "Blind 75", icon: "leetcode", to: "https://leetcode.com/discuss/general-discussion/460599/blind-75-leetcode-questions", note: "The short list, for when you have 2 to 4 weeks" },
    { name: "Grind 75", icon: "grind", to: "https://www.techinterviewhandbook.org/grind75/", note: "A newer list from the same person, which you can fit to the time you have" },
    { name: "LeetCode", icon: "leetcode", to: "https://leetcode.com/", note: "The site where you solve them" },
  ]}
/>

**Watch it explained** (freeCodeCamp.org): [all the patterns in 75 minutes](https://www.youtube.com/watch?v=Z_c4byLrNBU), then [10 common problems solved](https://www.youtube.com/watch?v=Peq4GCPNC5c), which is 2 hours. [Master Technical Interviews](https://www.youtube.com/watch?v=-LVmKNvflnY) is a longer one, at 5 hours 23 minutes. Its tips for the interview itself start at 5:02:50.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    {
      ask: "What does Big-O tell you?",
      answer: "How the work grows as you add more data. It isn't a stopwatch.",
    },
    {
      ask: "One loop, then a loop inside a loop. What's the Big-O?",
      answer: "O(n²), because only the biggest part counts.",
    },
    {
      ask: "Why is halving so fast?",
      answer: "Each step removes half of what's left, so a million items only need about 20 steps.",
    },
    {
      ask: "You're checking every pair and it's too slow. What do you try first?",
      answer: "A hash map that remembers what you've already seen.",
    },
  ]}
/>

## Extra Details

<details>
<summary>How Fast Does My Answer Need to Be?</summary>

| Items | Slowest that usually passes |
| --- | --- |
| Up to about 10 | `O(n!)` |
| Up to about 20 | `O(2ⁿ)` |
| Up to about 1,000 | `O(n²)` |
| Up to about 100,000 | `O(n log n)` |

</details>

<details>
<summary>Big-O of Well-known Algorithms</summary>

`V` is the number of points in a graph and `E` is the number of connections.

<div className="stack">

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

</div>

For lists, maps and trees, see [Data Structures](./data-structures.md).

</details>

<details>
<summary>Big-O of Recursion</summary>

<div className="stack">

| Recursion shape | Example | Time | Space (call stack) |
| --- | --- | --- | --- |
| One call, `n - 1` | Factorial, sum of a list | `O(n)` | `O(n)` |
| One call, `n / 2` | Recursive binary search | `O(log n)` | `O(log n)` |
| Two calls, `n - 1` | Naive Fibonacci | `O(2ⁿ)` | `O(n)` |
| Two calls, `n / 2`, plus `O(n)` merge | Merge sort | `O(n log n)` | `O(n)` extra (plus `O(log n)` stack) |
| Branch `n` ways, depth `n` | Permutations | `O(n * n!)` | `O(n)` |

</div>

Python stops at about 1,000 calls deep by default, so use a loop for long, simple repetition.

</details>

<details>
<summary>What "Amortized" Means</summary>

**The average cost over many operations, when one is occasionally slow.** It's like a bus pass: one big payment, then every ride is free, so each ride is cheap on average.

Adding to a Python list is usually instant. Now and then the list runs out of room and has to copy everything somewhere bigger. That happens so rarely that adding is `O(1)` amortized.

</details>
