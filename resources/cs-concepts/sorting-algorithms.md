---
title: Sorting Algorithms
sidebar_label: Sorting Algorithms
description: How the classic sorting algorithms work in plain words, with step-by-step pictures, a guide to which one to use, and Python code.
tags: [algorithms, sorting, coding-interviews, big-o, python]
---

import { Cells, Choose, Bars, Compare } from "@site/src/components/Diagrams"

Sorting puts things in order, which makes them quicker to search. In real work you call the built-in sort. In interviews, you need to know **how the main ones work and why some are faster**.

## If You Only Remember Five Things

1. **In real code, use the built-in sort.** `sorted()` in Python.
2. **Simple sorts are `O(n²)`:** bubble, selection, insertion. Fine for tiny lists.
3. **Good sorts are `O(n log n)`:** merge, quick, heap. They split the problem up.
4. **Merge is steady but needs extra memory. Quick is usually faster but has a rare bad case.**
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

### Merge Sort

**Split, split, split, then zip back together.** Joining two sorted piles is easy: keep taking the smaller front card.

<Cells
  caption="Highlighted blocks are already in order inside. They get bigger until it's all one block."
  rows={[
    { label: "Start", cells: [5, 2, 9, 1] },
    { label: "Split into single items", cells: [5, "", 2, "", 9, "", 1], dim: [1, 3, 5] },
    { label: "Merge into pairs", cells: [2, 5, "", 1, 9], on: [0, 1, 3, 4], dim: [2] },
    { label: "Merge the pairs", cells: [1, 2, 5, 9], on: [0, 1, 2, 3] },
  ]}
/>

<details>
<summary>The code (Python)</summary>

```python
def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    left = merge_sort(a[:mid])
    right = merge_sort(a[mid:])

    merged = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:   # <= keeps equal items in original order
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1
    merged.extend(left[i:])
    merged.extend(right[j:])
    return merged
```

</details>

### Quick Sort

**Pick one item, the pivot. Smaller things go left, bigger things go right. Repeat on each side.** After one round, the pivot is in its final place.

<Cells
  caption="The highlighted item is the pivot."
  rows={[
    { label: "Pick 5 as the pivot", cells: [9, 2, 5, 1, 7], on: [2] },
    { label: "Smaller left, bigger right", cells: [2, 1, 5, 9, 7], on: [2] },
    { label: "Do the same on each side", cells: [1, 2, 5, 7, 9], on: [0, 1, 2, 3, 4] },
  ]}
/>

**The bad case:** if the pivot is always the smallest or largest, nothing gets split and it slows to `O(n²)`. Picking the pivot at random makes that very unlikely.

<details>
<summary>The code (Python)</summary>

```python
import random

def quick_sort(a, lo=0, hi=None):
    if hi is None:
        hi = len(a) - 1
    if lo >= hi:
        return a
    p = random.randint(lo, hi)
    a[p], a[hi] = a[hi], a[p]     # move random pivot to the end
    pivot = a[hi]
    i = lo                        # next slot for an item smaller than pivot
    for j in range(lo, hi):
        if a[j] < pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[hi] = a[hi], a[i]     # pivot lands in its final spot
    quick_sort(a, lo, i - 1)
    quick_sort(a, i + 1, hi)
    return a
```

It also slows down when many values are equal. Real libraries handle that specially.

</details>

## 2. The Simple Ones

### Insertion Sort

**How you sort a hand of cards.** Take the next card and slide it left to where it fits. Great when the list is short or nearly sorted.

<Cells
  caption="The left side is always sorted. The highlighted card has just been slid into place."
  rows={[
    { label: "Start", cells: [5, 2, 9, 1] },
    { label: "Slide 2 in", cells: [2, 5, 9, 1], on: [0] },
    { label: "9 is already fine", cells: [2, 5, 9, 1], on: [2] },
    { label: "Slide 1 in", cells: [1, 2, 5, 9], on: [0] },
  ]}
/>

<details>
<summary>The code (Python)</summary>

```python
def insertion_sort(a):
    for i in range(1, len(a)):
        key = a[i]
        j = i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]      # shift larger item right
            j -= 1
        a[j + 1] = key
    return a
```

</details>

### Bubble Sort

**Swap neighbours that are in the wrong order. Keep going until nothing needs swapping.** The biggest item "bubbles" to the end each round. Good for learning, not for using.

<details>
<summary>The code (Python)</summary>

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

**Find the smallest, put it first. Find the next smallest, put it second.** It always checks everything, even when the list is already sorted.

<details>
<summary>The code (Python)</summary>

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

### Heap Sort

**Keep the items in a [heap](./data-structures.md), which always knows its largest. Take the largest, put it at the end, repeat.** Always `O(n log n)`, with no extra memory.

<details>
<summary>The code (Python)</summary>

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

    for i in range(n // 2 - 1, -1, -1):   # build max-heap in O(n)
        sift_down(i, n)
    for end in range(n - 1, 0, -1):       # move max to the end
        a[0], a[end] = a[end], a[0]
        sift_down(0, end)
    return a
```

</details>

### Counting Sort

**Tally how many of each value there are, then write them out.** Like sorting exam papers into piles by score. Only for whole numbers in a small range.

<details>
<summary>The code (Python)</summary>

```python
def counting_sort(a):
    if not a:
        return []
    lo, hi = min(a), max(a)
    count = [0] * (hi - lo + 1)
    for x in a:
        count[x - lo] += 1
    for i in range(1, len(count)):        # prefix sums: end position of each value
        count[i] += count[i - 1]
    out = [0] * len(a)
    for x in reversed(a):                 # reversed keeps equal items in order
        count[x - lo] -= 1
        out[count[x - lo]] = x
    return out
```

</details>

### Radix Sort

**Sort by the last digit, then the one before it, and so on.** Works because each pass keeps ties in order. For whole numbers that aren't negative.

<details>
<summary>The code (Python)</summary>

```python
def radix_sort(a):
    if not a:
        return a
    exp = 1
    biggest = max(a)
    while biggest // exp > 0:
        buckets = [[] for _ in range(10)]
        for x in a:
            buckets[(x // exp) % 10].append(x)   # append keeps order: stable
        a = [x for bucket in buckets for x in bucket]
        exp *= 10
    return a
```

</details>

## 4. Which One Do I Use?

<Choose
  caption="In an interview, merge and quick sort are the two you're most likely to be asked to write."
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

You have a list of people in alphabetical order, and you sort it by age. Ana and Bo are both 25.

<Compare
  caption="It matters when you sort twice, such as clicking two column headings in a spreadsheet."
  items={[
    { title: "Stable", text: "Ana 25\nBo  25\nLee 30\nSam 30", note: "People the same age stay alphabetical", level: "good" },
    { title: "Not stable", text: "Bo  25\nAna 25\nSam 30\nLee 30", note: "Ages are right, but the names got shuffled", level: "warn" },
  ]}
/>

## Extra Details

<details>
<summary>Full comparison table</summary>

`n` is the number of items, `k` is the range of values and `d` is the number of digits. *In-place* means it needs no second list.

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

Any sort that works by comparing items needs at least `O(n log n)` in the worst case. Counting and radix sort get around this by not comparing.

</details>

<details>
<summary>What built-in sorts use</summary>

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
