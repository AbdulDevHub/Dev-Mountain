---
title: Two Pointers vs. Sliding Window
sidebar_label: Two Pointers & Sliding Window
description: Two common interview patterns in plain words, with step-by-step pictures, how to tell them apart, and a worked stock example in Python.
tags: [algorithms, data-structures, coding-interviews, python, leetcode]
---

import { Cells, Choose } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"
import AlgoPlayer from "@site/src/components/AlgoPlayer"

Both patterns replace "check every pair" with **one walk through the list**. A *pointer* is just a finger on a position.

- **Two pointers:** two fingers, often starting at opposite ends. You only care about the two items you're touching.
- **Sliding window:** two fingers moving the same way, like a frame sliding along. You care about **everything between them**.

## If You Only Remember Three Things

1. **Finding a pair in a sorted list?** Two pointers.
2. **Longest, shortest or best run of items in a row?** Sliding window.
3. **Both are `O(n)`** instead of `O(n²)`, because each finger only moves forward (or inward) once.

## 1. Two Pointers

<div className="lead">

If the sum is too big, move the right finger in. If it's too small, move the left finger in.

</div>

Here it finds two numbers that add up to a target. This only works because the list is sorted:

<AlgoPlayer algo="twoPointers" />

## 2. Sliding Window

<div className="lead">

Grow the window on the right. When something breaks the rule, shrink it from the left until it's fixed.

</div>

Here it finds the longest stretch of a word with no repeated letter:

<AlgoPlayer algo="slidingWindow" />

## 3. Which One Is It?

<div className="lead">

Ask what you care about: just two items, or everything between them?

</div>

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

<div className="lead">

Walk through once and remember the **cheapest price so far**. Each day, ask what you'd make if you sold today.

</div>

The task is to pick one day to buy and a later day to sell, for the most profit:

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
<summary>The Code (Python)</summary>

```python
class Solution:
    def maxProfit(self, prices: list[int]) -> int:
        min_price = float('inf')
        max_profit = 0
        for price in prices:
            if price < min_price:
                min_price = price  # new cheapest day to buy
            elif price - min_price > max_profit:
                max_profit = price - min_price  # best sale so far
        return max_profit
```

It takes `O(n)` time and `O(1)` extra memory. New to those? See [Big-O](./big-o-coding-interviews.md).

</details>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    {
      ask: "What's the difference between the two patterns?",
      answer: "With two pointers you only care about the two items you're touching. With a sliding window you care about everything between them.",
    },
    {
      ask: "Two pointers, and the sum is too big. Which finger moves?",
      answer: "The right one moves in, to get a smaller number.",
    },
    {
      ask: "\"Longest substring\" is in the question. Which pattern?",
      answer: "Sliding window, because a substring is a run of letters in a row.",
    },
    {
      ask: "What must be true of the list to find a pair with two pointers?",
      answer: "It must be sorted, or you wouldn't know which finger to move.",
    },
  ]}
/>
