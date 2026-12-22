---
title: Sorting Algorithms
sidebar_label: Sorting Algorithms
description: Compare bubble, selection, insertion, merge, quick, heap, counting and radix sort with complexity tables, Python code, and guidance on when to use each.
tags: [algorithms, sorting, coding-interviews, big-o, python]
---

Sorting puts items in order so later work (searching, merging, finding duplicates) gets cheaper. In interviews you rarely write a sort from scratch, but you are expected to know the classic algorithms, their complexity, and the trade-offs. For the notation used below, see [Big-O and Coding Interviews](./big-o-coding-interviews.md).

## Comparison Table

`n` is the number of items, `k` is the value range, and `d` is the number of digits.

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

- Bubble and insertion hit `O(n)` best case on already-sorted input (bubble needs the early-exit flag shown below).
- Quick sort's `O(log n)` space is the recursion stack. Its worst case happens with bad pivots, which a random pivot makes very unlikely.
- Any comparison sort (everything except counting and radix) needs at least `O(n log n)` comparisons in the worst case.

## The Algorithms

All examples sort ascending and return the list. Try them on `[5, 2, 9, 1, 5, 6]`, which gives `[1, 2, 5, 5, 6, 9]`.

### Bubble Sort

Repeatedly walk the list and swap neighbours that are out of order. After each pass the largest remaining item "bubbles" to the end. Stop early if a pass makes no swaps.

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

### Selection Sort

Find the smallest item in the unsorted part and swap it into the next slot of the sorted part. It does at most `n - 1` swaps, but always `O(n²)` comparisons.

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

### Insertion Sort

Grow a sorted prefix. Take the next item and slide it left past every larger item until it fits, like sorting a hand of cards. Very fast on small or nearly sorted input.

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

### Merge Sort

Divide and conquer: split the list in half, sort each half recursively, then merge the two sorted halves. Always `O(n log n)`, and stable. It uses `O(n)` extra space for the merged lists. See [Recursion Fundamentals](./recursion-fundamentals.md) for the call pattern.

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

Note this version returns a **new** list rather than sorting in place.

### Quick Sort

Pick a pivot, partition the list so smaller items sit left of it and larger items right, then recursively sort each side. Fast in practice and in-place. A random pivot avoids the `O(n²)` worst case on sorted input.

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

This simple (Lomuto) partition slows down when there are many equal values. Production sorts use 3-way or dual-pivot partitioning to handle that.

### Heap Sort

Turn the list into a max-heap, then repeatedly swap the root (the largest item) to the end and restore the heap on the shrinking front part. In-place with a guaranteed `O(n log n)`, but not stable and less cache-friendly than quick sort.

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

### Counting Sort

Not comparison based. Count how many times each value appears, turn the counts into end positions (prefix sums), then place items. Works for integers in a small range `k`. Walking the input backwards keeps it stable.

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

### Radix Sort

Sort non-negative integers one digit at a time, from the least significant digit to the most, using a stable sort for each pass. Time is `O(d(n + k))` where `k = 10` for decimal digits.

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

## When to Use Which

| Situation | Pick |
| --- | --- |
| Just need a sorted result | Built-in `sorted()` / `list.sort()` |
| Tiny list, or nearly sorted data | Insertion sort |
| Need guaranteed `O(n log n)` and stability | Merge sort |
| Want fast average speed, in-place, no stability needed | Quick sort |
| Need `O(n log n)` worst case with `O(1)` extra space | Heap sort |
| Integers in a small known range | Counting sort |
| Fixed-length integers or strings, huge `n` | Radix sort |
| Sorting linked lists | Merge sort (no random access needed) |
| Teaching or explaining only | Bubble and selection sort |

In an interview, say which you would use and why, then offer to write it if asked. Merge sort and quick sort are the two most commonly requested.

## What Built-In Sorts Use

| Language | Algorithm | Notes |
| --- | --- | --- |
| Python (`sorted`, `list.sort`) | **Timsort** | Merge and insertion hybrid. Stable. `O(n)` on already-sorted data. |
| JavaScript (V8, `Array.prototype.sort`) | **Timsort** | Stable since V8 7.0 (2018) and required stable by the ES2019 spec. |
| Java `Arrays.sort` on primitives (`int[]`) | **Dual-pivot quicksort** | Not stable, which does not matter for primitives. |
| Java `Arrays.sort` / `Collections.sort` on objects | **Timsort** | Stable, which matters for objects. |

Note: JavaScript's default `sort()` compares items as strings, so `[10, 9, 1].sort()` gives `[1, 10, 9]`. Pass a comparator: `nums.sort((a, b) => a - b)`.

## Stability Explained

A sort is **stable** if items with equal keys keep their original relative order.

```python
people = [("Sam", 30), ("Ana", 25), ("Lee", 30), ("Bo", 25)]

# Sort by age only. Python's sort is stable.
print(sorted(people, key=lambda p: p[1]))
# [('Ana', 25), ('Bo', 25), ('Sam', 30), ('Lee', 30)]
```

Ana came before Bo in the input, and Sam before Lee, so a stable sort keeps those pairs in that order. An unstable sort could return `Bo` before `Ana`.

Why it matters:

- **Multi-key sorts:** sort by name first, then by age with a stable sort, and people of the same age stay alphabetical.
- **Spreadsheet-style UIs:** clicking a second column header should not scramble the first sort.
- **Radix sort** depends on each digit pass being stable.

## Visualizers

- [VisuAlgo](https://visualgo.net/en/sorting): step-by-step animations with pseudocode and a custom input box.
- [Toptal Sorting Animations](https://www.toptal.com/developers/sorting-algorithms): side-by-side races on random, nearly sorted, reversed and few-unique data.

:::tip Related
Binary search needs sorted input, and the [Two Pointers](./two-pointers-sliding-window.md) technique often starts with a sort. See [Data Structures](./data-structures.md) for heaps, which power heap sort.
:::
