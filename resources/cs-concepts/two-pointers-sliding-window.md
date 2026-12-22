---
title: Two Pointers vs. Sliding Window
sidebar_label: Two Pointers & Sliding Window
description: Two common interview patterns in plain words, with step-by-step pictures, how to tell them apart, and a worked stock example in Python.
tags: [algorithms, data-structures, coding-interviews, python, leetcode]
---

import { Cells, Choose } from "@site/src/components/Diagrams"

Both patterns replace "check every pair" with **one walk through the list**. A *pointer* is just a finger on a position.

- **Two pointers:** two fingers, often starting at opposite ends. You only care about the two items you're touching.
- **Sliding window:** two fingers moving the same way, like a frame sliding along. You care about **everything between them**.

## If You Only Remember Three Things

1. **Finding a pair in a sorted list?** Two pointers.
2. **Longest, shortest or best run of items in a row?** Sliding window.
3. **Both are `O(n)`** instead of `O(n²)`, because each finger only moves forward (or inward) once.

## 1. Two Pointers

*Find two numbers that add up to 8.* The list must be sorted.

<Cells
  caption="Too big? Move the right finger in. Too small? Move the left finger in."
  rows={[
    { label: "1 + 11 = 12. Too big", cells: [1, 2, 4, 6, 11], on: [0, 4] },
    { label: "1 + 6 = 7. Too small", cells: [1, 2, 4, 6, 11], on: [0, 3], dim: [4] },
    { label: "2 + 6 = 8. Found it", cells: [1, 2, 4, 6, 11], on: [1, 3], dim: [0, 4] },
  ]}
/>

<details>
<summary>The code (Python)</summary>

```python
def find_pair(nums, target):      # nums must be sorted
    left, right = 0, len(nums) - 1
    while left < right:
        total = nums[left] + nums[right]
        if total == target:
            return [left, right]
        if total < target:
            left += 1             # need something bigger
        else:
            right -= 1            # need something smaller
    return []

print(find_pair([1, 2, 4, 6, 11], 8))  # [1, 3]
```

</details>

## 2. Sliding Window

*Find the longest stretch of `abcab` with no repeated letter.*

<Cells
  caption="Grow on the right. When something breaks the rule, shrink from the left until it's fixed."
  rows={[
    { label: "Grow. Length 1", cells: ["a", "b", "c", "a", "b"], on: [0] },
    { label: "Grow. Length 3, the best so far", cells: ["a", "b", "c", "a", "b"], on: [0, 1, 2] },
    { label: "A second a! Drop the first one", cells: ["a", "b", "c", "a", "b"], on: [1, 2, 3], dim: [0] },
    { label: "A second b! Drop the first one", cells: ["a", "b", "c", "a", "b"], on: [2, 3, 4], dim: [0, 1] },
  ]}
/>

<details>
<summary>The code (Python)</summary>

```python
def longest_unique(text):
    inside = set()                # letters in the window
    left = best = 0
    for right, letter in enumerate(text):
        while letter in inside:   # rule broken: shrink from the left
            inside.remove(text[left])
            left += 1
        inside.add(letter)
        best = max(best, right - left + 1)
    return best

print(longest_unique("abcab"))  # 3
```

</details>

## 3. Which One Is It?

<Choose
  caption="The words 'in a row', 'subarray' or 'substring' almost always mean sliding window."
  rows={[
    { when: "Sorted list, find a pair or triple", pick: "Two pointers", why: "Two Sum II, 3Sum" },
    { when: "Compare the two ends", pick: "Two pointers", why: "Valid Palindrome, Reverse String" },
    { when: "Longest or shortest run in a row", pick: "Sliding window", why: "Longest Substring Without Repeating Characters" },
    { when: "Buy low, sell later", pick: "Sliding window", why: "Best Time to Buy and Sell Stock" },
    { when: "Loop or middle of a linked list", pick: "Fast and slow pointers", why: "One finger moves twice as fast" },
  ]}
/>

## 4. Example: Best Time to Buy and Sell Stock

*Pick one day to buy and a later day to sell for the most profit.* Walk through once, remembering the **cheapest price so far**. Each day, ask "what if I sold today?"

<Cells
  caption="Highlighted: the best buy and sell days so far."
  rows={[
    { label: "Cheapest is 7", cells: [7, 1, 5, 3, 6, 4], on: [0] },
    { label: "Cheaper: 1", cells: [7, 1, 5, 3, 6, 4], on: [1], dim: [0] },
    { label: "Sell at 5: profit 4", cells: [7, 1, 5, 3, 6, 4], on: [1, 2], dim: [0] },
    { label: "Sell at 6: profit 5. The best", cells: [7, 1, 5, 3, 6, 4], on: [1, 4], dim: [0] },
  ]}
/>

<details>
<summary>The code (Python)</summary>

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

It takes `O(n)` time and `O(1)` extra memory. New to those? See [Big-O](./big-o-coding-interviews.md).

</details>
