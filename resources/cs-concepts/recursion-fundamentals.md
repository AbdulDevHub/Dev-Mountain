---
id: recursion-fundamentals
title: Recursion Fundamentals
sidebar_label: Recursion
tags: [algorithms, java, data-structures, recursion]
description: "Recursion in plain words with pictures: the two parts every solution needs, what the call stack does, and how to stop repeated work."
---

import { Flow, Nodes, Choose } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"
import AlgoPlayer from "@site/src/components/AlgoPlayer"

**Recursion** is when a function calls itself with a smaller version of the same problem, until the problem is so small the answer is obvious.

Picture standing in a long line and wanting to know your position. You ask the person ahead, they ask the person ahead of them, and so on, until the first person says "I'm number 1". Then the answer comes back, with each person adding one.

<Flow
  play
  caption="Questions go forward until someone knows the answer. Then the answers come back."
  steps={[
    { title: "You ask", note: "\"What number are you?\"" },
    { title: "They ask", note: "The same question" },
    { title: "First in line", note: "\"I'm 1\" (the stopping point)" },
    { title: "Answers return", note: "2, 3, 4... each adds one" },
  ]}
/>

## If You Only Remember Four Things

1. **Every recursion needs a base case**, the point where it stops.
2. **Every call must get closer to it.** Otherwise it never ends and crashes with a *stack overflow*.
3. **Trust the smaller call.** Assume that it works, and only write what *this* step adds.
4. **Good for things inside things**, such as folders and trees. For simple counting, use a loop.

## 1. The Two Parts

<div className="lead">

Every recursion has a **base case**, where it stops, and a **recursive step**, which calls itself with a smaller problem.

</div>

```java
int factorial(int n) {
    if (n <= 1) return 1;         // base case: stop here
    return n * factorial(n - 1);  // recursive step: smaller
}
```

*Factorial* means multiplying down to 1, so `factorial(4)` is 4 x 3 x 2 x 1 = 24.

## 2. What the Computer Does

<div className="lead">

Each call waits for the one it started. The waiting calls pile up until the base case, and then the answers come back one by one.

</div>

The computer keeps the waiting calls in a pile, called the **call stack**. It works like a pile of plates, so the last one added comes off first:

<AlgoPlayer algo="callStack" />

If the pile gets too tall, it runs out of memory, and that's a **stack overflow**.

## 3. Recursion or a Loop?

<div className="lead">

Use recursion when the data has smaller copies of itself inside. If a loop is just as clear, use the loop, because it's faster and can't overflow.

</div>

<Choose
  caption="What are you working with?"
  rows={[
    { when: "Folders, trees, nested data", pick: "Recursion", why: "The data already has smaller copies of itself inside" },
    { when: "Split in half, solve both, combine", pick: "Recursion", why: "Merge sort. Called divide and conquer." },
    { when: "Try every combination", pick: "Recursion", why: "Called backtracking" },
    { when: "Count, add up, repeat", pick: "Loop" },
  ]}
/>

## 4. Stop Doing the Same Work Twice

<div className="lead">

If the same call comes up again and again, write its answer down the first time and look it up after that. This is called **memoization**.

</div>

In the Fibonacci numbers, each one is the sum of the two before it. The obvious recursion works out the same numbers over and over:

<Nodes
  caption="Working out fib(4). The highlighted fib(2) is solved twice. For fib(40), this wastes hundreds of millions of calls."
  width={460}
  height={250}
  nodes={[
    { id: "a", x: 230, y: 25, label: "fib(4)" },
    { id: "b", x: 130, y: 90, label: "fib(3)" },
    { id: "c", x: 330, y: 90, label: "fib(2)", on: true },
    { id: "d", x: 80, y: 155, label: "fib(2)", on: true },
    { id: "e", x: 180, y: 155, label: "fib(1)" },
    { id: "f", x: 285, y: 155, label: "fib(1)" },
    { id: "g", x: 375, y: 155, label: "fib(0)" },
    { id: "h", x: 40, y: 220, label: "fib(1)" },
    { id: "i", x: 125, y: 220, label: "fib(0)" },
  ]}
  edges={[["a", "b"], ["a", "c"], ["b", "d"], ["b", "e"], ["c", "f"], ["c", "g"], ["d", "h"], ["d", "i"]]}
/>

Memoization turns that from `O(2ⁿ)` into `O(n)`. ([What does that mean?](./big-o-coding-interviews.md))

<details>
<summary>Before and After (Java)</summary>

**Slow**

```java
int fib(int n) {
    if (n <= 1) return n;
    return fib(n - 1) + fib(n - 2);  // O(2^n), lots of repeated work
}
```

**Fast**

```java
int fib(int n, Map<Integer, Integer> memo) {
    if (n <= 1) return n;
    if (memo.containsKey(n)) return memo.get(n);
    int result = fib(n - 1, memo) + fib(n - 2, memo);
    memo.put(n, result);
    return result;   // O(n) with memoization
}
```

</details>

## 5. Classic Examples

<div className="lead">

In each one, find the base case first, then see how the problem shrinks.

</div>

<details>
<summary>Text and Numbers</summary>

**Reverse a word:** move the first letter to the end, and reverse the rest.

```java
String reverse(String s) {
    if (s.isEmpty()) return s;                    // base case
    return reverse(s.substring(1)) + s.charAt(0);  // recursive step
}
```

**Is it a palindrome?** Check the two ends, then move inward.

```java
boolean isPalindrome(String s, int left, int right) {
    if (left >= right) return true;              // base case
    if (s.charAt(left) != s.charAt(right)) return false;
    return isPalindrome(s, left + 1, right - 1);  // recursive step
}
```

**Add 1 to n**

```java
int sum(int n) {
    if (n == 0) return 0;  // base case
    return n + sum(n - 1);  // recursive step
}
```

**Decimal to binary** (for numbers above 0)

```java
String toBinary(int n) {
    if (n == 0) return "";            // base case
    return toBinary(n / 2) + (n % 2);  // recursive step
}
```

</details>

<details>
<summary>Divide and Conquer</summary>

**Binary search:** look in the middle, then search one half.

```java
int binarySearch(int[] arr, int target, int lo, int hi) {
    if (lo > hi) return -1;              // base case: not found
    int mid = lo + (hi - lo) / 2;
    if (arr[mid] == target) return mid;  // base case: found
    if (arr[mid] < target) return binarySearch(arr, target, mid + 1, hi);
    return binarySearch(arr, target, lo, mid - 1);
}
```

**Merge sort:** sort each half, then merge them. `merge` is the helper that joins two sorted halves.

```java
void mergeSort(int[] arr, int left, int right) {
    if (left >= right) return;    // base case
    int mid = left + (right - left) / 2;
    mergeSort(arr, left, mid);
    mergeSort(arr, mid + 1, right);
    merge(arr, left, mid, right);  // combine step
}
```

</details>

<details>
<summary>Linked Lists</summary>

**Reverse a list:** reverse everything after me, then point my neighbour back at me.

```java
Node reverse(Node head) {
    if (head == null || head.next == null) return head; // base case
    Node newHead = reverse(head.next);
    head.next.next = head;
    head.next = null;
    return newHead;
}
```

**Merge two sorted lists:** take the smaller front item, then merge what's left.

```java
Node merge(Node a, Node b) {
    if (a == null) return b;  // base case
    if (b == null) return a;   // base case
    if (a.val <= b.val) {
        a.next = merge(a.next, b);
        return a;
    } else {
        b.next = merge(a, b.next);
        return b;
    }
}
```

</details>

<details>
<summary>Trees and Graphs</summary>

**Insert into a binary search tree:** go left if smaller, right if not.

```java
Node insert(Node root, int value) {
    if (root == null) return new Node(value);  // base case
    if (value < root.val) root.left = insert(root.left, value);
    else root.right = insert(root.right, value);
    return root;
}
```

**Print the leaves** (nodes with nothing below them)

```java
void printLeaves(Node node) {
    if (node == null) return;
    if (node.left == null && node.right == null) {  // a leaf
        System.out.println(node.val);
        return;
    }
    printLeaves(node.left);
    printLeaves(node.right);
}
```

**Depth-first search:** keep a list of visited nodes, because a graph can lead you in circles.

```java
void dfs(Node node, Set<Node> visited) {
    if (node == null || visited.contains(node)) return;  // base case
    visited.add(node);
    System.out.println(node.val);
    for (Node neighbor : node.neighbors) {
        dfs(neighbor, visited);
    }
}
```

</details>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    {
      ask: "What two things does every recursion need?",
      answer: "A base case where it stops, and a step that gets closer to it.",
    },
    {
      ask: "What causes a stack overflow?",
      answer: "Too many calls waiting at once, often because the base case is missing or never reached.",
    },
    {
      ask: "What does memoization do?",
      answer: "Saves each answer the first time, so the same work isn't done again.",
    },
    {
      ask: "When is a loop the better choice?",
      answer: "For simple counting or repeating. It's faster and can't overflow the stack.",
    },
  ]}
/>

## Extra Details

<details>
<summary>Tail Calls</summary>

A **tail call** is when the recursive call is the very last thing a function does. Some languages can then reuse the same spot on the pile instead of adding to it, so it never overflows.

```java
// NOT tail-recursive: it multiplies *after* the call returns
int factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}

// Tail-recursive: the recursive call is the last thing that happens
int factorialTail(int n, int accumulator) {
    if (n <= 1) return accumulator;
    return factorialTail(n - 1, n * accumulator);
}
```

**Java and Python don't do this**, so for very deep recursion, use a loop.

</details>

<details>
<summary>Terms You May Run Into</summary>

<div className="stack">

| Term | Meaning |
|---|---|
| **Stack frame** | One waiting call on the pile, with its own variables |
| **LIFO** | Last in, first out, like a pile of plates |
| **Dynamic programming** | Solving a big problem by saving answers to smaller ones. Memoization is one way to do it. See [Dynamic Programming](../algorithms/dynamic-programming.md). |

</div>

</details>
