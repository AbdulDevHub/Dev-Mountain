---
id: python-quick-reference
title: Python Quick Reference
sidebar_label: Python Quick Reference
description: "A Python refresher: lists, dictionaries, strings, functions and classes in plain words, plus a toolkit for LeetCode problems."
tags: [python, cheatsheet, reference, leetcode, data-structures]
---

import { Choose, Cells, Compare } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Python reads almost like English, and indentation does the job that `{ }` does in other languages. This page covers the parts that slip away when you haven't used it for a while.

## If You Only Remember Six Things

1. **Indentation is the structure.** The spaces at the start of a line show what belongs together, so there are no brackets or semicolons.
2. **Counting starts at 0, and the end is left out**, so `nums[1:3]` gives you items 1 and 2.
3. **`.sort()` changes the list itself and gives back nothing**, while `sorted()` leaves it alone and gives you a new one.
4. **`d.get(key, 0)`** looks something up in a dictionary and gives you 0 instead of crashing when it's missing.
5. **Use a set or dictionary to check "have I seen this?"**, because a list has to look through every item to answer.
6. **`f"Hi {name}"`** puts a value inside text, as long as you remember the `f` in front.

## 1. Which Container?

<Choose
  caption="The four ways to hold a group of things."
  rows={[
    { when: "Things in order, and it will change", pick: "List", why: "[1, 2, 3]" },
    { when: "Look something up by name", pick: "Dictionary", why: "{\"ada\": 36}" },
    { when: "No repeats, or \"have I seen this?\"", pick: "Set", why: "{1, 2, 3}" },
    { when: "A fixed group that never changes", pick: "Tuple", why: "(3, 4)" },
  ]}
/>

### Lists

```python
nums = [3, 1, 4]

nums.append(9)       # add to the end        -> [3, 1, 4, 9]
nums.insert(0, 7)    # add at position 0     -> [7, 3, 1, 4, 9]
nums.remove(1)       # remove the VALUE 1    -> [7, 3, 4, 9]
nums.pop()           # take off the last one -> gives 9
nums.pop(0)          # take off the first    -> gives 7 (slow on long lists)
# del nums[0] removes by position too, without giving it back

len(nums)            # 2
4 in nums            # True
nums.index(4)        # 1, or an error if it isn't there
```

**Slicing** takes a piece of a list. You write `[start:end]`, and the item at the end position is left out.

<Cells
  caption="The start is included, and the end is left out. Negative numbers count from the end."
  rows={[
    { label: "Position", cells: [0, 1, 2, 3, 4] },
    { label: "nums", cells: [3, 1, 4, 1, 5] },
    { label: "nums[1:3]", cells: [3, 1, 4, 1, 5], on: [1, 2], dim: [0, 3, 4] },
    { label: "nums[-2:]", cells: [3, 1, 4, 1, 5], on: [3, 4], dim: [0, 1, 2] },
  ]}
/>

```python
nums = [3, 1, 4, 1, 5]

nums[:2]        # [3, 1]           the first two
nums[-1]        # 5                the last one
nums[::-1]      # [5, 1, 4, 1, 3]  a reversed copy

sorted(nums)    # a NEW sorted list. nums hasn't changed.
nums.sort()     # sorts nums itself, gives back None
nums.reverse()  # reverses nums itself, gives back None
```

### Dictionaries

```python
ages = {"ada": 36, "ben": 25}

ages["cy"] = 41            # add or change
ages["ada"]                # 36, or an error if it's missing
ages.get("zoe")            # None, no error
ages.get("zoe", 0)         # 0, your own fallback
ages.pop("ben")            # remove it and get 25 back
ages.pop("ben", None)      # no error if it's already gone
"ada" in ages              # True (checks the names, not the values)

for name, age in ages.items():
    print(name, age)
```

### Sets

```python
a = {1, 2, 3}
b = {2, 3, 4}

a | b           # {1, 2, 3, 4}  in either
a & b           # {2, 3}        in both
a - b           # {1}           only in a
a ^ b           # {1, 4}        in one but not both

a.add(5)
a.discard(9)    # no error if it's missing. a.remove(9) would crash.
empty = set()   # {} makes an empty dictionary, not a set
```

### Tuples

```python
point = (3, 4)
x, y = point             # unpack: x is 3, y is 4
first, *rest = (1, 2, 3) # first is 1, rest is [2, 3]
one = (5,)               # a single item needs the comma
```

## 2. Text

```python
s = "Hello World"

s[0:5]                       # "Hello"
s[::-1]                      # "dlroW olleH"
s.lower()                    # "hello world"
"  hi  ".strip()             # "hi"
s.split()                    # ["Hello", "World"]
"a,b,c".split(",")           # ["a", "b", "c"]
", ".join(["a", "b"])        # "a, b"
s.replace("World", "There")  # "Hello There"
s.find("World")              # 6, or -1 if it isn't there
s.startswith("Hello")        # True
"abc".isalpha()              # True: only letters, and not empty
```

Text can't be changed in place, so every one of these gives you a **new** string and leaves the old one as it was.

### Putting Values Into Text

```python
name, score = "Ada", 91.567

f"Hi {name}"            # "Hi Ada"
f"{score:.1f}"          # "91.6"       one decimal place
f"{0.256:.1%}"          # "25.6%"
f"{1234567:,}"          # "1,234,567"
f"{name=}"              # "name='Ada'" handy for debugging
```

<details>
<summary>Text over several lines, and comments</summary>

```python
# One line of comment. Python has no comment style for several lines.

message = """Line one.
Line two."""

def greet(name):
    """Say hello. This is a docstring: help(greet) shows it."""
    return f"Hello, {name}"
```

</details>

## 3. Changing Types

```python
int("42")          # 42
int(float("3.5"))  # 3   (int("3.5") is an error)
str(42)            # "42"
list("abc")        # ["a", "b", "c"]
set([1, 1, 2])     # {1, 2}
bool("")           # False
```

**Some values count as false** in an `if`: `False`, `None`, `0`, `0.0`, and anything empty, such as `""`, `[]`, `{}`, `()` or `set()`. Almost everything else counts as true, so `if nums:` means "if the list isn't empty".

## 4. Loops in One Line

A **comprehension** builds a list from another list in a single line. Read it as "give me *this*, for each *that*, if *something*".

```python
[x * x for x in range(5)]                 # [0, 1, 4, 9, 16]
[x for x in range(10) if x % 2 == 0]      # [0, 2, 4, 6, 8]
{x: x * x for x in range(3)}              # {0: 0, 1: 1, 2: 4}
{len(w) for w in ["a", "bb", "cc"]}       # {1, 2}

grid = [[1, 2], [3, 4]]
[x for row in grid for x in row]          # [1, 2, 3, 4]  flatten a grid
```

### Helpers for Loops

```python
for i, word in enumerate(["a", "b"]):       # the position and the item
    print(i, word)

for name, age in zip(["Ada", "Ben"], [36, 25]):  # two lists side by side
    print(name, age)                             # stops at the shorter one
```

## 5. Functions

```python
def greet(name, greeting="Hi"):    # greeting is optional
    return f"{greeting} {name}"

greet("Ada")                       # "Hi Ada"
greet("Ada", greeting="Hey")       # "Hey Ada"
```

<Compare
  caption="A default list is made once and shared by every call."
  items={[
    { level: "bad", title: "A classic trap", text: "def add(x, items=[]):\n    items.append(x)\n    return items", note: "Old items are still there next time" },
    { level: "good", title: "The fix", text: "def add(x, items=None):\n    if items is None:\n        items = []\n    items.append(x)\n    return items", note: "A fresh list when none is given" },
  ]}
/>

### Lambda: A Tiny Function With No Name

`lambda x: x * 2` means "take x, and give back x times 2". You'll mostly use one to tell another function **how to compare things**, such as what to sort by:

```python
words = ["banana", "kiwi", "fig"]

sorted(words, key=len)                       # ["fig", "kiwi", "banana"]
sorted(words, key=lambda w: w[-1])           # by last letter
sorted(words, key=lambda w: (-len(w), w))    # longest first, then A to Z
max(words, key=len)                          # "banana"
sorted(words, reverse=True)                  # Z to A
```

<details>
<summary>map, filter and reduce</summary>

A comprehension is usually easier to read, but you'll see these three in other people's code.

```python
from functools import reduce

list(map(lambda x: x * 2, [1, 2, 3]))         # [2, 4, 6]
list(filter(lambda x: x % 2 == 0, [1, 2, 3])) # [2]
reduce(lambda total, x: total + x, [1, 2, 3]) # 6
```

</details>

## 6. Classes

A **class** is a blueprint, and an **object** is a thing built from it. One `Dog` class can make as many dogs as you like, each with its own name.

```python
class Dog:
    def __init__(self, name):      # runs when you make a new Dog
        self.name = name           # self is "this particular dog"

    def speak(self):
        return f"{self.name} barks"

    def __repr__(self):            # what print() shows
        return f"Dog({self.name})"

rex = Dog("Rex")
rex.speak()                        # "Rex barks"
print(rex)                         # Dog(Rex)
```

### Building on Another Class

```python
class Puppy(Dog):                  # a Puppy is a kind of Dog
    def __init__(self, name, age):
        super().__init__(name)     # let Dog do its part first
        self.age = age

    def speak(self):               # replace Dog's version
        return f"{self.name} yips"

Puppy("Bo", 1).speak()             # "Bo yips"
isinstance(Puppy("Bo", 1), Dog)    # True
```

<details>
<summary>Shared by all, or one each?</summary>

```python
class Ticket:
    sold = 0                 # shared by every ticket

    def __init__(self):
        Ticket.sold += 1     # change it through the class name
        self.used = False    # each ticket has its own

Ticket()
Ticket()
Ticket.sold                  # 2
```

**Watch out for `my_ticket.sold = 5`.** It leaves the shared number alone and makes a new one that belongs to that ticket only.

</details>

<details>
<summary>Three kinds of method</summary>

```python
class Item:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    def discount(self, percent):         # needs one item
        self.price -= self.price * percent

    @classmethod
    def from_text(cls, text):            # another way to build an Item
        name, price = text.split(",")
        return cls(name, float(price))

    @staticmethod
    def is_valid_price(price):           # just belongs here
        return price >= 0

Item.from_text("Phone,500").price        # 500.0
Item.is_valid_price(-5)                  # False
```

| Kind | First input | Use it for |
|---|---|---|
| Normal | `self` | Working with one object |
| `@classmethod` | `cls` | Other ways to build the object |
| `@staticmethod` | Nothing | A related helper |

</details>

<details>
<summary>@property: a check that looks like a plain value</summary>

```python
class Product:
    def __init__(self, price):
        self.price = price             # this already goes through the check

    @property
    def price(self):
        return self._price

    @price.setter
    def price(self, value):
        if value < 0:
            raise ValueError("Price can't be negative")
        self._price = value

phone = Product(100)
phone.price = 50                       # no brackets, but the check runs
```

</details>

<details>
<summary>Decorators: wrapping a function</summary>

The `@` line above a function wraps it in another function, so you can add something before or after it runs.

```python
def shout(func):
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs).upper()
    return wrapper

@shout
def hello(name):
    return f"hello, {name}"

hello("ada")       # "HELLO, ADA"
```

Writing `@shout` is short for `hello = shout(hello)`.

</details>

<details>
<summary>Methods with double underscores</summary>

You write these methods, but Python is the one that calls them, at the moments shown here:

| Method | Runs when you write |
|---|---|
| `__init__` | `Dog("Rex")` |
| `__repr__` | `print(rex)`, or look at it in a list |
| `__str__` | `print(rex)`, if you want a friendlier version |
| `__eq__` | `a == b` |
| `__lt__` | `a < b`, and `sorted()` |
| `__len__` | `len(a)` |
| `__hash__` | Putting it in a set or using it as a dictionary key |

To see everything stored on an object, look at `rex.__dict__`, which here gives `{"name": "Rex"}`.

</details>

## 7. LeetCode Toolkit

<Choose
  caption="When you see this, reach for that."
  rows={[
    { when: "Count how many of each", pick: "Counter" },
    { when: "Group things together", pick: "defaultdict(list)" },
    { when: "Take from the front quickly", pick: "deque" },
    { when: "Keep getting the smallest", pick: "heapq" },
    { when: "Have I seen this before?", pick: "set or dict" },
  ]}
/>

```python
from collections import Counter, defaultdict, deque
import heapq

c = Counter("mississippi")
c.most_common(2)              # [("i", 4), ("s", 4)]
c["z"]                        # 0, not an error

groups = defaultdict(list)    # a missing key starts as []
for w in ["eat", "tea", "bat"]:
    groups["".join(sorted(w))].append(w)
# {"aet": ["eat", "tea"], "abt": ["bat"]}

q = deque([1, 2, 3])
q.append(4)                   # add at the back
q.popleft()                   # 1, taken from the front, fast

heap = [5, 1, 4]
heapq.heapify(heap)           # smallest is now at heap[0]
heapq.heappush(heap, 0)
heapq.heappop(heap)           # 0
```

**Linked lists and trees** come with a class like one of these already written, so you mostly just read `.val`, `.next`, `.left` and `.right`.

```python
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def to_list(node):
    result = []
    while node:               # stops at None, the end
        result.append(node.val)
        node = node.next
    return result

to_list(ListNode(1, ListNode(2)))    # [1, 2]
```

<details>
<summary>Sorting by comparing two items: cmp_to_key</summary>

Sometimes `key=` isn't enough, because the order depends on both items together. The classic example is arranging numbers so that they join into the biggest one possible.

```python
from functools import cmp_to_key

def compare(a, b):
    if a + b > b + a:
        return -1       # a goes first
    if a + b < b + a:
        return 1        # b goes first
    return 0

"".join(sorted(["3", "30", "34", "5", "9"], key=cmp_to_key(compare)))   # "9534330"
```

</details>

<details>
<summary>More small tricks</summary>

```python
import random

random.randint(1, 100)              # both ends included
random.choice([1, 2, 3])            # needs a list, so use list(my_set)
random.shuffle(nums)                # changes the list, gives back None

pairs = [("a", 1), ("b", 2)]
letters, numbers = zip(*pairs)      # unzip: ("a", "b") and (1, 2)

Counter("aab") - Counter("ab")      # Counter({"a": 1})

a, b = 1, 2
a, b = b, a                         # swap

True ^ False                        # True when exactly one is true
min(nums[:2])                       # smallest of the first two
```

**Watch the direction when you slice.** `nums[3:0]` is empty, because the start comes after the end.

</details>

<details>
<summary>assert: a quick sanity check</summary>

```python
price = 10
assert price >= 0, "price can't be negative"    # does nothing when it's true
```

When the check is false, `assert` stops the program with your message. Use it to catch your own mistakes and not to check what users type, because running Python with `-O` removes every assert.

</details>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What does nums[1:3] give you?", answer: "The items at positions 1 and 2, because the end is left out." },
    { ask: "What's wrong with nums = nums.sort()?", answer: "sort() changes the list and gives back None, so you lose your list. Use nums.sort() on its own, or nums = sorted(nums)." },
    { ask: "How do you look up a key that might not be there?", answer: "Use d.get(key), which gives None when it's missing, or d.get(key, 0) to choose your own fallback." },
    { ask: "You check \"is it in here?\" thousands of times. List or set?", answer: "A set, because it finds the answer right away, while a list has to look through its items one by one." },
    { ask: "What is self?", answer: "The particular object the method was called on, such as this one dog and not dogs in general." },
  ]}
/>

**Next:** read [uv](./uv-python.md) to install Python and packages, and [Data Structures](../cs-concepts/data-structures.md) to learn when to use each container. For a full course on classes, look for freeCodeCamp's object-oriented Python course.
