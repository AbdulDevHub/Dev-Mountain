---
title: Sorting Algorithms
sidebar_label: Sorting Algorithms
description: How the classic sorting algorithms work in plain words, with step-by-step pictures, a guide to which one to use, and Python code.
tags: [algorithms, sorting, coding-interviews, big-o, python]
---

import { Cells, Choose, Bars, Compare } from "@site/src/components/Diagrams"
import SortPlayer from "@site/src/components/SortPlayer"
import QuickCheck from "@site/src/components/QuickCheck"

Sorting puts things in order, which makes them quicker to search. In real work you call the built-in sort, but in interviews you need to know **how the main ones work and why some are faster**.

## If You Only Remember Five Things

1. **In real code, use the built-in sort.** `sorted()` in Python.
2. **Simple sorts are `O(n²)`:** bubble, selection and insertion, which are fine for tiny lists.
3. **Good sorts are `O(n log n)`:** merge, quick and heap.
4. **Merge sort is steady but needs extra memory.** Quick sort is usually faster, but it has a rare bad case.
5. **Stable** means items that tie keep their original order.

<Bars
  caption="Rough steps to sort 100 items. With 1,000 items, the gap grows from 14 times to 100 times."
  bars={[
    { label: "Good sorts", value: 700, display: "about 700" },
    { label: "Simple sorts", value: 10000, display: "about 10,000" },
  ]}
/>

New to `O(n²)`? See [Big-O](./big-o-coding-interviews.md).

## 1. The Two to Know Well

<div className="lead">

Learn merge sort and quick sort first, because they're the two you're most likely to be asked to write in an interview.

</div>

### Merge Sort

**Split the list down to single items, then zip them back together in order.** Joining two sorted piles is easy, because you only have to keep taking the smaller front card.

<Cells
  caption="Highlighted blocks are already in order inside. They get bigger until it's all one block."
  rows={[
    { label: "Start", cells: [5, 2, 9, 1] },
    { label: "Split into single items", cells: [5, "", 2, "", 9, "", 1], dim: [1, 3, 5] },
    { label: "Merge into pairs", cells: [2, 5, "", 1, 9], on: [0, 1, 3, 4], dim: [2] },
    { label: "Merge the pairs", cells: [1, 2, 5, 9], on: [0, 1, 2, 3] },
  ]}
/>

Now watch it happen. To go at your own pace, click a button and use the left and right arrow keys.

<SortPlayer sort="merge" />

### Quick Sort

**Pick one item, called the pivot, and move smaller things to its left and bigger things to its right.** The pivot is now in its final place, so you repeat on each side.

<SortPlayer sort="quick" />

**The bad case:** if the pivot is always the smallest or largest item, nothing gets split and it slows to `O(n²)`. The player always takes the last item to keep things simple, but real code picks at random, which makes the bad case very unlikely.

<details>
<summary>The Version with a Random Pivot (Python)</summary>

```python
import random

def quick_sort(a, lo=0, hi=None):
    if hi is None:
        hi = len(a) - 1
    if lo >= hi:
        return a
    p = random.randint(lo, hi)
    a[p], a[hi] = a[hi], a[p]  # move random pivot to the end
    pivot = a[hi]
    i = lo                     # next slot for an item smaller than pivot
    for j in range(lo, hi):
        if a[j] < pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[hi] = a[hi], a[i]  # pivot lands in its final spot
    quick_sort(a, lo, i - 1)
    quick_sort(a, i + 1, hi)
    return a
```

It also slows down when many values are equal. Real libraries handle that specially.

</details>

## 2. The Simple Ones

<div className="lead">

These are easy to write but slow on long lists. Insertion sort is the only one worth using, on short or nearly sorted lists.

</div>

### Insertion Sort

**This is how you sort a hand of cards.** You take the next card and slide it left to where it fits.

<SortPlayer sort="insertion" />

### Bubble Sort

**Swap neighbours that are in the wrong order, and keep going until nothing needs swapping.** The biggest item "bubbles" to the end each round. It's good for learning, but not for using.

<details>
<summary>The Code (Python)</summary>

```python
def bubble_sort(a):
    n = len(a)
    for i in range(n - 1):
        swapped = False
        for j in range(n - 1 - i):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        if not swapped:          # already sorted
            break
    return a
```

</details>

### Selection Sort

**Find the smallest and put it first, then find the next smallest and put it second.** It always checks everything, even when the list is already sorted.

<details>
<summary>The Code (Python)</summary>

```python
def selection_sort(a):
    n = len(a)
    for i in range(n - 1):
        smallest = i
        for j in range(i + 1, n):
            if a[j] < a[smallest]:
                smallest = j
        a[i], a[smallest] = a[smallest], a[i]
    return a
```

</details>

## 3. The Special Ones

<div className="lead">

Heap sort is never slow and needs no extra memory. Counting and radix sort don't compare items at all, but they only work on whole numbers.

</div>

### Heap Sort

**Keep the items in a [heap](./data-structures.md), which always knows its largest one.** Take the largest, put it at the end, and repeat. It's always `O(n log n)`.

<details>
<summary>The Code (Python)</summary>

```python
def heap_sort(a):
    n = len(a)

    def sift_down(i, size):
        while True:
            largest = i
            left, right = 2 * i + 1, 2 * i + 2
            if left < size and a[left] > a[largest]:
                largest = left
            if right < size and a[right] > a[largest]:
                largest = right
            if largest == i:
                return
            a[i], a[largest] = a[largest], a[i]
            i = largest

    for i in range(n // 2 - 1, -1, -1):  # build max-heap in O(n)
        sift_down(i, n)
    for end in range(n - 1, 0, -1):      # move max to the end
        a[0], a[end] = a[end], a[0]
        sift_down(0, end)
    return a
```

</details>

### Counting Sort

**Count how many there are of each value, then write them out in order.** It's like sorting exam papers into piles by score, so the numbers must be in a small range.

<details>
<summary>The Code (Python)</summary>

```python
def counting_sort(a):
    if not a:
        return []
    lo, hi = min(a), max(a)
    count = [0] * (hi - lo + 1)
    for x in a:
        count[x - lo] += 1
    for i in range(1, len(count)):  # prefix sums: end position of each value
        count[i] += count[i - 1]
    out = [0] * len(a)
    for x in reversed(a):           # reversed keeps equal items in order
        count[x - lo] -= 1
        out[count[x - lo]] = x
    return out
```

</details>

### Radix Sort

**Sort by the last digit, then the one before it, and so on.** It works because each pass keeps ties in order. The numbers can't be negative.

<details>
<summary>The Code (Python)</summary>

```python
def radix_sort(a):
    if not a:
        return a
    exp = 1
    biggest = max(a)
    while biggest // exp > 0:
        buckets = [[] for _ in range(10)]
        for x in a:
            buckets[(x // exp) % 10].append(x)  # append keeps order: stable
        a = [x for bucket in buckets for x in bucket]
        exp *= 10
    return a
```

</details>

## 4. Which One Do I Use?

<div className="lead">

In real code, use the built-in sort. The others are for interviews or unusual data.

</div>

<Choose
  caption="What do you have?"
  rows={[
    { when: "Real code", pick: "The built-in sort" },
    { when: "A tiny or nearly sorted list", pick: "Insertion sort" },
    { when: "Must never be slow, ties must keep their order", pick: "Merge sort", why: "Also best for linked lists" },
    { when: "Fast on average, little extra memory", pick: "Quick sort" },
    { when: "Must never be slow, no spare memory", pick: "Heap sort" },
    { when: "Whole numbers in a small range", pick: "Counting sort", why: "Or radix sort for longer numbers" },
  ]}
/>

## 5. What "Stable" Means

<div className="lead">

A **stable** sort keeps items that tie in the order they started in.

</div>

Say you have a list of people in alphabetical order, and you sort it by age. Ana and Bo are both 25:

<Compare
  caption="It matters when you sort twice, such as clicking two column headings in a spreadsheet."
  items={[
    { title: "Stable", text: "Ana 25\nBo  25\nLee 30\nSam 30", note: "People the same age stay alphabetical", level: "good" },
    { title: "Not stable", text: "Bo  25\nAna 25\nSam 30\nLee 30", note: "Ages are right, but the names got shuffled", level: "warn" },
  ]}
/>

## Quick Check

Try to answer each one from memory before you look, because that's what makes it stick.

<QuickCheck
  questions={[
    {
      ask: "How does merge sort work, in one sentence?",
      answer: "Split the list down to single items, then keep joining sorted pieces by taking the smaller front item.",
    },
    {
      ask: "After one round of quick sort, what do you know about the pivot?",
      answer: "It's in its final place. Everything smaller is on its left and everything bigger is on its right.",
    },
    {
      ask: "When is quick sort slow, and how do you avoid it?",
      answer: "When the pivot is always the smallest or largest item, because nothing gets split. Picking the pivot at random makes that very unlikely.",
    },
    {
      ask: "Your list is nearly sorted already. Which simple sort is a good choice?",
      answer: "Insertion sort. Each item only has to slide a little way, so it's close to O(n).",
    },
    {
      ask: "What does a stable sort promise?",
      answer: "Items that tie keep the order they started in.",
    },
  ]}
/>

## Extra Details

<details>
<summary>Full Comparison Table</summary>

`n` is the number of items, `k` is the range of values and `d` is the number of digits. *In-place* means it needs no second list.

<div className="stack">

| Algorithm | Best | Average | Worst | Space | Stable? | In-place? |
| --- | --- | --- | --- | --- | --- | --- |
| Bubble | `O(n)` | `O(n²)` | `O(n²)` | `O(1)` | Yes | Yes |
| Selection | `O(n²)` | `O(n²)` | `O(n²)` | `O(1)` | No | Yes |
| Insertion | `O(n)` | `O(n²)` | `O(n²)` | `O(1)` | Yes | Yes |
| Merge | `O(n log n)` | `O(n log n)` | `O(n log n)` | `O(n)` | Yes | No |
| Quick | `O(n log n)` | `O(n log n)` | `O(n²)` | `O(log n)` | No | Yes |
| Heap | `O(n log n)` | `O(n log n)` | `O(n log n)` | `O(1)` | No | Yes |
| Counting | `O(n + k)` | `O(n + k)` | `O(n + k)` | `O(n + k)` | Yes | No |
| Radix (LSD) | `O(d(n + k))` | `O(d(n + k))` | `O(d(n + k))` | `O(n + k)` | Yes | No |

</div>

Any sort that works by comparing items needs at least `O(n log n)` in the worst case. Counting and radix sort get around this by not comparing.

</details>

<details>
<summary>What Built-in Sorts Use</summary>

**Timsort** is a mix of merge and insertion sort. It's stable, and very fast on data that's already partly sorted.

| Language | Uses |
| --- | --- |
| Python | Timsort |
| JavaScript (Chrome, Node) | Timsort |
| Java, objects | Timsort |
| Java, plain numbers | A quick sort with two pivots |

**JavaScript trap:** `sort()` compares as text, so `[10, 9, 1].sort()` gives `[1, 10, 9]`. Use `nums.sort((a, b) => a - b)`.

</details>

**Watch them run:** [VisuAlgo](https://visualgo.net/en/sorting) and [Toptal Sorting Animations](https://www.toptal.com/developers/sorting-algorithms).
