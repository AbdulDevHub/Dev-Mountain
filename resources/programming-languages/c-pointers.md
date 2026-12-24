---
id: c-pointers
title: C & Pointers
sidebar_label: C & Pointers
description: "Pointers in plain words: boxes and addresses, a moving picture, malloc and free, strings, and the classic bugs."
tags: [c, pointers, memory, systems-programming]
---

import { Choose, Compare, Flow, Cells } from "@site/src/components/Diagrams"
import AlgoPlayer from "@site/src/components/AlgoPlayer"
import QuickCheck from "@site/src/components/QuickCheck"

Memory is a long street of boxes, and every box has an address. A normal variable holds a value, while **a pointer holds an address**, like a piece of paper that says "look in box 100".

Program crashing or acting strangely? Go to [What Went Wrong?](#6-what-went-wrong).

## If You Only Remember Six Things

1. **`&x`** means "the address of x".
2. **`*p`** means "the box p points to".
3. **C lets you walk past the end of an array.** It won't stop you, and the program may not even crash.
4. **Every `malloc` needs exactly one `free`.**
5. **Never use memory after you free it,** or after the function that owned it has ended.
6. **An array passed to a function forgets its length,** so pass the length too.

## 1. Watch a Pointer Move

<div className="lead">

With a star, you change what the pointer points to. Without one, you change where it points.

</div>

The solid green box is the one being changed, and the faint green one is the box `p` points to.

<AlgoPlayer algo="pointers" />

The star has two jobs, which is where most of the confusion comes from:

| Where | Meaning |
|---|---|
| `int *p;` when you create it | "p is a pointer to an int" |
| `*p = 5;` anywhere else | "go to that box" |

## 2. Why Bother With Pointers?

<div className="lead">

C copies what you pass to a function. To let a function change *your* variable, tell it where the variable lives.

</div>

<Compare
  caption="Handing someone a photocopy, or telling them where the original is."
  items={[
    { level: "bad", title: "Changes a copy", text: "void add(int n) {\n  n++;\n}\n\nadd(x);", note: "x stays the same" },
    { level: "good", title: "Changes the original", text: "void add(int *n) {\n  (*n)++;\n}\n\nadd(&x);", note: "x goes up by one" },
  ]}
/>

Passing the address also saves copying something large, such as a big **struct** (a group of values under one name). To reach inside one through a pointer, use `->`:

```c
typedef struct { int x, y; } Point;

void move(Point *p, int dx) {
  p->x += dx;       // short for (*p).x += dx;
}

Point pt = {1, 2};
move(&pt, 5);       // pt.x is now 6
```

## 3. Pointers and Arrays

<div className="lead">

An array's name usually acts as the address of its first item. Adding 1 moves by **one item**, not one byte.

</div>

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

**The length trap:** `sizeof` can count the items where you made the array, but not inside a function, because the function only gets a pointer. That's why functions also ask for the length:

```c
size_t count = sizeof(arr) / sizeof(arr[0]);   // 4

void print_all(const int *items, size_t n);
print_all(arr, count);
```

## 4. Borrowing Memory

<div className="lead">

Use `malloc` to borrow memory that outlives the function, and `free` to give it back exactly once.

</div>

<Flow
  play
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
nums = NULL;
```

Setting it to `NULL` means that using it by mistake crashes right there, instead of quietly damaging something else.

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
<summary>calloc, realloc and Other Details</summary>

- `malloc` gives you whatever was there before. **`calloc`** gives you zeros.
- `free(NULL)` is safe and does nothing.
- **`realloc`** changes the size, and may move everything to a new place. If it fails, the old block is still yours, so don't overwrite your only pointer to it:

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

<div className="lead">

C has no text type. A string is characters followed by a hidden **`\0`** that marks the end.

</div>

<Cells
  caption={"\"hello\" is 5 letters, but needs 6 boxes."}
  rows={[{ label: "\"hello\"", cells: ["h", "e", "l", "l", "o", "\\0"], on: [5] }]}
/>

```c
const char *fixed = "hello";  // read only
char mine[] = "hello";        // your own copy: change it freely
```

<div className="stack">

| You want to | Write | Watch out |
|---|---|---|
| Compare two strings | `strcmp(a, b) == 0` | `a == b` only compares addresses |
| Know the length | `strlen(mine)` | It gives `5`, without counting the `\0` |
| Copy into an array | `snprintf(buf, sizeof buf, "%s", mine)` | `strcpy` never checks for room |

</div>

`strncpy` looks like a safe choice too, but it can leave off the `\0`.

## 6. What Went Wrong?

<div className="lead">

C often doesn't crash where the mistake is, so start from what you see.

</div>

<Choose
  caption="Match the symptom."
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
# Points at the exact line where memory was misused
gcc -Wall -Wextra -g -fsanitize=address prog.c -o prog && ./prog

# Finds leaks. Build without -fsanitize for this one
valgrind --leak-check=full ./prog

# Type run, then bt to see where it crashed
gdb ./prog
```

Doing something C doesn't define is called **undefined behavior**. Anything may happen, and that includes seeming to work.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What's the difference between p = &y and *p = 8?", answer: "The first makes p point somewhere else. The second changes the box p points to." },
    { ask: "Why can't a function find the length of an array you pass it?", answer: "It only receives a pointer to the first item, so pass the length too." },
    { ask: "How many boxes does \"cat\" need?", answer: "4: three letters and the \\0 at the end." },
    { ask: "What does malloc give you when there's no memory?", answer: "NULL, so always check before you use it." },
    { ask: "Why set a pointer to NULL after free?", answer: "So using it by mistake crashes clearly, instead of quietly damaging something else." },
  ]}
/>

## Extra Details

<details>
<summary>Pointers to Pointers</summary>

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
<summary>const: Which Part Can't Change?</summary>

Read it from right to left.

| Written | Change the value? | Point elsewhere? |
|---|---|---|
| `const int *p` | No | Yes |
| `int * const p` | Yes | No |
| `const int * const p` | No | No |

Use `const` for anything a function only reads. It's a promise to whoever calls it.

</details>

<details>
<summary>Reading Scary Declarations</summary>

Start at the name. Go right, then left, and work outwards from the brackets.

| Written | In words |
|---|---|
| `int *a[10]` | An array of 10 pointers |
| `int (*a)[10]` | One pointer to an array of 10 |
| `int (*f)(int, int)` | A pointer to a function that takes two ints and gives back an int |

</details>

<details>
<summary>Linked Lists</summary>

Each item holds a value and the address of the next one.

```c
typedef struct Node {
  int value;
  struct Node *next;    // the short name doesn't exist yet
} Node;
```

</details>

<details>
<summary>Pointers to Functions</summary>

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
<summary>void *: A Pointer to Anything</summary>

It holds an address but doesn't know what's there, so convert it before you look.

```c
int n = 7;
void *any = &n;
int back = *(int *)any;   // 7
```

`malloc` gives you one of these, and C converts it for you. C++ doesn't.

</details>

<details>
<summary>Grids: One Block, or Many Rows</summary>

```c
int grid[3][4];  // one solid block of 12 ints
int *rows[3];    // 3 pointers, so rows can differ in length
```

The solid block is faster and simpler. For one whose size you only know while running, borrow a single block and work out the position yourself: `cells[row * width + col]`. Then one `free` is enough.

</details>

<details>
<summary>More Ways to Cause Undefined Behavior</summary>

- Moving a pointer beyond an array. **One past the end** is allowed, but reading from it isn't.
- Comparing pointers from two different arrays with `<` or `>`.
- Subtracting pointers from different arrays. Within one array it's fine, and gives the number of items between them.

</details>
