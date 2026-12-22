---
title: Two Pointers vs. Sliding Window
sidebar_label: Two Pointers & Sliding Window
description: How the two pointers and sliding window patterns differ, when to use each, and a worked Best Time to Buy and Sell Stock solution in Python.
tags: [algorithms, data-structures, coding-interviews, python, leetcode]
---

**Two Pointers** is the broad pattern: two indexes, `L` and `R`, move through an array in any direction (often from opposite ends), and you only look at the elements *at* `L` and `R`. **Sliding Window** is a special kind of two pointers where both move in the **same direction**, and every element *inside* the range `[L...R]` matters, because you are tracking something about the whole range (a sum, a max profit, a substring length).

In short: every sliding window uses two pointers, but not every two-pointer solution is a sliding window.

```text
Two Pointers (Opposite Directions)      Sliding Window (Same Direction)
   [ 1 ,  2 ,  3 ,  4 ,  6 ]              [ 1 ,  3 ,  2 ,  6 ,  4 ]
     L                     R                L---- Window ----R
     --->               <---                --->            --->
```

## When to Use Which

| Clue in the problem | Pattern | Classic problems |
| --- | --- | --- |
| Sorted array, find a pair or triple that hits a target | Two pointers, opposite ends | Two Sum II, 3Sum, Container With Most Water |
| Compare the two ends of something | Two pointers, opposite ends | Valid Palindrome, Reverse String |
| "Longest", "shortest" or "max" over a **contiguous** subarray or substring | Sliding window | Longest Substring Without Repeating Characters, Minimum Size Subarray Sum |
| Buy low first, sell high later | Sliding window (or a running minimum) | Best Time to Buy and Sell Stock |
| Fast and slow pointers on a linked list | Two pointers, same direction | Linked List Cycle, Middle of the Linked List |

Both patterns turn a brute-force `O(n²)` check of every pair into a single `O(n)` pass with `O(1)` extra space.

## Worked Example: Best Time to Buy and Sell Stock

Given daily `prices`, pick one day to buy and a **later** day to sell to get the biggest profit (or `0` if no profit is possible).

```python
class Solution:
    def maxProfit(self, prices: list[int]) -> int:
        min_price = float('inf')
        max_profit = 0
        for price in prices:
            if price < min_price:
                min_price = price          # new cheapest day to buy
            elif price - min_price > max_profit:
                max_profit = price - min_price  # best sale so far
        return max_profit
```

**Why it is a sliding window:** `min_price` is the left edge (the buy day) and the loop is the right edge (the sell day). The right edge always moves forward; the left edge jumps forward only when a cheaper price shows up, because buying later at a lower price can only help.

| Day | Price | `min_price` | `max_profit` |
| --- | --- | --- | --- |
| 0 | 7 | 7 | 0 |
| 1 | 1 | 1 | 0 |
| 2 | 5 | 1 | 4 |
| 3 | 3 | 1 | 4 |
| 4 | 6 | 1 | 5 |
| 5 | 4 | 1 | 5 |

Result for `[7, 1, 5, 3, 6, 4]`: **5** (buy at 1, sell at 6). Time `O(n)`, space `O(1)`.

:::tip Related
See [Recursion Fundamentals](./recursion-fundamentals.md) for another core interview pattern.
:::
