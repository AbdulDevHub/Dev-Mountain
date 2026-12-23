---
id: c-pointers
title: C & Pointers
sidebar_label: C & Pointers
description: "Pointers in plain words: boxes and addresses, a step-by-step player, malloc and free, strings, and the classic bugs."
tags: [c, pointers, memory, systems-programming]
---

import { Choose, Compare, Flow, Cells } from "@site/src/components/Diagrams"
import AlgoPlayer from "@site/src/components/AlgoPlayer"
import QuickCheck from "@site/src/components/QuickCheck"

Memory is a long street of boxes, and every box has an address. A normal variable holds a value. **A pointer holds an address,** like a piece of paper that says "look in box 100".

## If You Only Remember Six Things

1. **`&x`** means "the address of x".
2. **`*p`** means "the box p points to".
3. **C lets you walk past the end of an array.** It won't stop you, and it may not crash.
4. **Every `malloc` needs exactly one `free`.**
5. **Never use memory after you free it,** or after the function that owned it has ended.
6. **An array passed to a function forgets its length.** Pass the length too.

## 1. Watch a Pointer Move

Press **Next**. The solid green box is being changed. The faint green one is the box `p` points to.

<AlgoPlayer algo="pointers" />

**With a star you change what it points to. Without one, you change where it points.**

`*` has two jobs, which is the main source of confusion:

| Where | Meaning |
|---|---|
| `int *p;` when you create it | "p is a pointer to an int" |
| `*p = 5;` anywhere else | "go to that box" |

## 2. Why Bother With Pointers?

C copies what you pass to a function. To let a function change *your* variable, tell it where the variable lives.

<Compare
  caption="Handing someone a photocopy, or telling them where the original is."
  items={[
    { level: "bad", title: "Changes a copy", text: "void add(int n) {\n  n++;\n}\n\nadd(x);", note: "x stays the same" },
    { level: "good", title: "Changes the original", text: "void add(int *n) {\n  (*n)++;\n}\n\nadd(&x);", note: "x goes up by one" },
  ]}
/>

It also saves copying something large. For a **struct** (a group of values), `->` reaches inside through a pointer:

```c
typedef struct { int x, y; } Point;

void move(Point *p, int dx) {
  p->x += dx;       // short for (*p).x += dx;
}

Point pt = {1, 2};
move(&pt, 5);       // pt.x is now 6
```

## 3. Pointers and Arrays

An array's name usually acts as the address of its first item. Adding 1 moves by **one item**, not one byte.

<Cells
  caption="With 4-byte ints, each step moves the address by 4."
  rows={[
    { label: "Address", cells: [100, 104, 108, 112] },
    { label: "arr", cells: [10, 20, 30, 40], on: [2] },
    { label: "Pointer", cells: ["p", "p+1", "p+2", "p+3"], on: [2] },
  ]}
/>

```c
int arr[4] = {10, 20, 30, 40};
int *p = arr;       // same as &arr[0]

*(p + 2);           // 30
p[2];               // 30, exactly the same thing
arr[2];             // 30
```

**The length trap:** `sizeof` works on the real array, but not inside a function, where it's only a pointer.

```c
size_t count = sizeof(arr) / sizeof(arr[0]);   // 4, right here only

void print_all(const int *items, size_t n);    // so always pass n
```

## 4. Borrowing Memory

<Flow
  caption="Like a library book: borrow, use, return once, then forget about it."
  steps={[
    { value: "malloc", title: "Borrow" },
    { title: "Check for NULL", note: "It can fail" },
    { title: "Use it" },
    { value: "free", title: "Return it", note: "Exactly once" },
    { value: "p = NULL", title: "Forget it" },
  ]}
/>

```c
int *nums = malloc(n * sizeof *nums);
if (nums == NULL) return 1;     // no memory left

// ... use nums ...

free(nums);
nums = NULL;                    // using it now crashes clearly, not silently
```

### Stack or Heap?

| | Stack | Heap |
|---|---|---|
| **What** | Normal variables in a function | What you get from `malloc` |
| **Lives until** | The function ends | You call `free` |
| **Size** | Small | Large |
| **Think of** | A desk, cleared when you leave | A storage unit you rent |

<Compare
  caption="Don't hand out the address of something that's about to disappear."
  items={[
    { level: "bad", title: "Gone when it returns", text: "int *make(void) {\n  int n = 5;\n  return &n;\n}" },
    { level: "good", title: "Lives until you free it", text: "int *make(void) {\n  int *n = malloc(sizeof *n);\n  if (n) *n = 5;\n  return n;\n}" },
  ]}
/>

<details>
<summary>calloc, realloc and other details</summary>

- `malloc` gives you whatever was there before. **`calloc`** gives you zeros.
- `free(NULL)` is safe and does nothing.
- **`realloc`** changes the size, and may move everything. If it fails, the old block is still yours, so don't overwrite your only pointer to it:

```c
int *bigger = realloc(nums, new_count * sizeof *nums);
if (bigger == NULL) {
  // nums is still valid. Free it or carry on with it.
} else {
  nums = bigger;
}
```

</details>

## 5. Text Is Just an Array of Characters

C has no text type. A string is characters followed by a hidden **`\0`** that marks the end.

<Cells
  caption={"\"hello\" is 5 letters, but needs 6 boxes."}
  rows={[{ label: "\"hello\"", cells: ["h", "e", "l", "l", "o", "\\0"], on: [5] }]}
/>

```c
char *fixed = "hello";     // read only: changing it is a bug
char mine[] = "hello";     // your own copy: change it freely

strcmp(a, b) == 0;         // are they equal? (a == b only compares addresses)
strlen(mine);              // 5, found by walking to the \0
snprintf(buf, sizeof buf, "%s", mine);   // the safe way to copy into an array
```

Avoid `strcpy`, which never checks for room. `strncpy` does, but can leave off the `\0`.

## 6. What Went Wrong?

<Choose
  caption="C often doesn't crash where the mistake is, so match the symptom."
  rows={[
    { when: "Crashes right away (segmentation fault)", pick: "NULL or never set", why: "int *p; holds garbage until you set it" },
    { when: "Values change by themselves", pick: "Writing past the end of an array" },
    { when: "Works, then randomly breaks", pick: "Using memory after free" },
    { when: "Crashes inside free", pick: "Freed twice, or not from malloc" },
    { when: "Memory use keeps growing", pick: "A missing free (a leak)" },
  ]}
/>

**Let tools find it for you:**

```bash
gcc -Wall -Wextra -g -fsanitize=address prog.c -o prog && ./prog   # points at the exact line
valgrind --leak-check=full ./prog                                  # finds leaks (build without -fsanitize)
gdb ./prog                                                         # run, then bt to see where it crashed
```

Doing something C doesn't define is called **undefined behavior**. Anything may happen, including seeming to work.

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "What's the difference between p = &y and *p = 8?", answer: "The first makes p point somewhere else. The second changes the box p points to." },
    { ask: "Why can't a function find the length of an array you pass it?", answer: "It only receives a pointer to the first item, so pass the length too." },
    { ask: "How many boxes does \"cat\" need?", answer: "4: three letters and the \\0 at the end." },
    { ask: "What does malloc give you when there's no memory?", answer: "NULL. Always check." },
    { ask: "Why set a pointer to NULL after free?", answer: "So using it by mistake crashes clearly, instead of quietly damaging something else." },
  ]}
/>

## Extra Details

<details>
<summary>Pointers to pointers</summary>

To let a function change an `int`, you pass its address. To let it change a **pointer**, you pass the pointer's address, which is `int **`.

```c
int make_number(int **out) {
  *out = malloc(sizeof **out);
  if (*out == NULL) return 1;
  **out = 42;
  return 0;
}

int *p = NULL;
make_number(&p);     // p now points at 42. Free it later.
```

</details>

<details>
<summary>const: which part can't change?</summary>

Read it from right to left.

| Written | Change the value? | Point elsewhere? |
|---|---|---|
| `const int *p` | No | Yes |
| `int * const p` | Yes | No |
| `const int * const p` | No | No |

Use `const` for anything a function only reads. It's a promise to whoever calls it.

</details>

<details>
<summary>Reading scary declarations</summary>

Start at the name. Go right, then left, and work outwards from the brackets.

| Written | In words |
|---|---|
| `int *a[10]` | An array of 10 pointers |
| `int (*a)[10]` | One pointer to an array of 10 |
| `int (*f)(int, int)` | A pointer to a function that takes two ints and gives back an int |

</details>

<details>
<summary>Linked lists</summary>

Each item holds a value and the address of the next one.

```c
typedef struct Node {
  int value;
  struct Node *next;    // "struct Node" here: the short name doesn't exist yet
} Node;
```

</details>

<details>
<summary>Pointers to functions</summary>

A function has an address too, so you can pass one to another function.

```c
int add(int a, int b) { return a + b; }

int (*op)(int, int) = add;
op(2, 3);               // 5
```

The classic use is telling `qsort` how to compare:

```c
int compare(const void *a, const void *b) {
  int x = *(const int *)a, y = *(const int *)b;
  return (x > y) - (x < y);     // x - y can overflow
}

qsort(arr, 4, sizeof arr[0], compare);
```

</details>

<details>
<summary>void *: a pointer to anything</summary>

It holds an address but doesn't know what's there, so convert it before you look.

```c
int n = 7;
void *any = &n;
int back = *(int *)any;   // 7
```

`malloc` gives you one of these, and C converts it for you. C++ doesn't.

</details>

<details>
<summary>Grids: one block, or many rows</summary>

```c
int grid[3][4];     // one solid block of 12 ints
int *rows[3];       // 3 pointers, and each row can have a different length
```

The solid block is faster and simpler. For one whose size you only know while running, borrow a single block and work out the position yourself: `cells[row * width + col]`. Then one `free` is enough.

</details>

<details>
<summary>More ways to cause undefined behavior</summary>

- Moving a pointer beyond an array. **One past the end** is allowed, but reading from it isn't.
- Comparing pointers from two different arrays with `<` or `>`.
- Subtracting pointers from different arrays. Within one array it's fine, and gives the number of items between them.

</details>
