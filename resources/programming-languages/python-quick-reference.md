---
id: python-quick-reference
title: Python Quick Reference
sidebar_label: Python Quick Reference
description: "A Python refresher: lists, dictionaries, strings, functions and classes in plain words, plus a toolkit for LeetCode problems."
tags: [python, cheatsheet, reference, leetcode, data-structures]
---

import { Cells, Choose, Compare, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Python reads almost like English, and indentation does the job that `{ }` does in other languages. This page covers the parts that slip away when you haven't used it for a while.

Practising for interviews? Go straight to the [LeetCode Toolkit](#7-leetcode-toolkit).

## If You Only Remember Six Things

1. **Indentation is the structure.** The spaces at the start of a line show what belongs together, so there are no brackets or semicolons.
2. **Counting starts at 0, and the end is left out**, so `nums[1:3]` gives you items 1 and 2.
3. **`.sort()` changes the list itself and gives back nothing**, while `sorted()` leaves it alone and gives you a new one.
4. **`d.get(key, 0)`** looks something up in a dictionary and gives you 0 instead of crashing when it's missing.
5. **Use a set or dictionary to check "have I seen this?"**, because a list has to look through every item to answer.
6. **`f"Hi {name}"`** puts a value inside text, as long as you remember the `f` in front.

## 1. Which Container?

<div className="lead">

Python has four everyday ways to hold a group of things. Use a list unless you have a reason not to.

</div>

<Choose
  caption="Pick by what you need."
  rows={[
    { when: "Things in order, and it will change", pick: "List", why: "[1, 2, 3]" },
    { when: "Look something up by name", pick: "Dictionary", why: "{\"ada\": 36}" },
    { when: "No repeats, or \"have I seen this?\"", pick: "Set", why: "{1, 2, 3}" },
    { when: "A fixed group that never changes", pick: "Tuple", why: "(3, 4)" },
  ]}
/>

### Lists

<div className="stack">

| You want to | Write |
| --- | --- |
| Add to the end | `nums.append(9)` |
| Add at a position | `nums.insert(0, 7)` |
| Remove a value | `nums.remove(1)` |
| Remove by position | `del nums[0]` |
| Take off the last one | `last = nums.pop()` |
| Take off the first one | `first = nums.pop(0)`, which is slow on long lists |
| Count the items | `len(nums)` |
| Check whether it's in there | `4 in nums` |
| Find its position | `nums.index(4)`, which crashes if it isn't there |

</div>

**Slicing** takes a piece of a list. You write `[start:end]`:

<Cells
  caption="The start is included, and the end is left out. Negative numbers count from the end."
  rows={[
    { label: "Position", cells: [0, 1, 2, 3, 4] },
    { label: "nums", cells: [3, 1, 4, 1, 5] },
    { label: "nums[1:3]", cells: [3, 1, 4, 1, 5], on: [1, 2], dim: [0, 3, 4] },
    { label: "nums[:2]", cells: [3, 1, 4, 1, 5], on: [0, 1], dim: [2, 3, 4] },
    { label: "nums[-2:]", cells: [3, 1, 4, 1, 5], on: [3, 4], dim: [0, 1, 2] },
    { label: "nums[-1]", cells: [3, 1, 4, 1, 5], on: [4], dim: [0, 1, 2, 3] },
  ]}
/>

### Change It, or Get a New One?

This is behind a lot of Python bugs. Some tools change your list and give back `None`, and others leave it alone and give you a new list:

| Changes the list | Gives you a new one |
| --- | --- |
| `nums.sort()` | `sorted(nums)` |
| `nums.reverse()` | `nums[::-1]` |
| `nums.append(9)` | `nums + [9]` |

So `nums = nums.sort()` throws your list away and leaves you with `None`.

**Writing `b = a` doesn't copy anything.** It gives the same list a second name:

<Compare
  caption="Both start with a = [1, 2, 3]."
  items={[
    { level: "bad", title: "Two names, one list", text: "b = a\nb.append(4)\n\na  # [1, 2, 3, 4]" },
    { level: "good", title: "A real copy", text: "b = a.copy()\nb.append(4)\n\na  # [1, 2, 3]" },
  ]}
/>

A copy of a grid still shares its rows, so copy those too: `[row[:] for row in grid]`.

### Dictionaries

<div className="stack">

| You want to | Write |
| --- | --- |
| Make one | `ages = {"ada": 36, "ben": 25}` |
| Add or change | `ages["cy"] = 41` |
| Look up | `ages["ada"]`, which crashes if it's missing |
| Look up safely | `ages.get("zoe")` gives `None`, and `ages.get("zoe", 0)` gives 0 |
| Remove it and get its value | `ages.pop("ben")`, or `ages.pop("ben", None)` if it may be gone already |
| Check for a name | `"ada" in ages`, which looks at the names and not the values |

</div>

```python
for name, age in ages.items():
    print(name, age)
```

### Sets

With `a = {1, 2, 3}` and `b = {2, 3, 4}`:

| You want | Write | You get |
| --- | --- | --- |
| In either | `a \| b` | `{1, 2, 3, 4}` |
| In both | `a & b` | `{2, 3}` |
| Only in `a` | `a - b` | `{1}` |
| In one but not both | `a ^ b` | `{1, 4}` |

- **Add and remove** with `a.add(5)` and `a.discard(9)`. There's also `a.remove(9)`, but it crashes when the item is missing.
- **An empty set is `set()`**, because `{}` makes an empty dictionary.

### Tuples

```python
point = (3, 4)
x, y = point              # unpack: x is 3, y is 4
first, *rest = (1, 2, 3)  # first is 1, rest is [2, 3]
one = (5,)                # a single item needs the comma
```

## 2. Text

<div className="lead">

Text can't be changed in place. Every tool here gives you a **new** string and leaves the old one as it was.

</div>

With `s = "Hello World"`:

<div className="stack">

| You want to | Write | You get |
| --- | --- | --- |
| Take a piece | `s[0:5]` | `"Hello"` |
| Reverse it | `s[::-1]` | `"dlroW olleH"` |
| Make it lowercase | `s.lower()` | `"hello world"` |
| Swap a word | `s.replace("World", "There")` | `"Hello There"` |
| Find a word | `s.find("World")` | `6`, or `-1` if it isn't there |
| Check the start | `s.startswith("Hello")` | `True` |
| Check it's only letters | `"abc".isalpha()` | `True` |
| Trim the spaces around it | `"  hi  ".strip()` | `"hi"` |
| Split at spaces | `s.split()` | `["Hello", "World"]` |
| Split at commas | `"a,b,c".split(",")` | `["a", "b", "c"]` |
| Join a list together | `", ".join(["a", "b"])` | `"a, b"` |

</div>

### Putting Values Into Text

Put an `f` in front of the quotes and the value in curly brackets. After a colon, you can say how it should look:

<div className="stack">

| You want | Write | You get |
| --- | --- | --- |
| A value | `f"Hi {name}"` | `Hi Ada` |
| One decimal place | `f"{91.567:.1f}"` | `91.6` |
| A percentage | `f"{0.256:.1%}"` | `25.6%` |
| Commas in a big number | `f"{1234567:,}"` | `1,234,567` |
| The name too, for debugging | `f"{name=}"` | `name='Ada'` |

</div>

<details>
<summary>Text Over Several Lines, and Comments</summary>

```python
# One line of comment. Python has no style for several lines.

message = """Line one.
Line two."""

def greet(name):
    """Say hello. This is a docstring: help(greet) shows it."""
    return f"Hello, {name}"
```

</details>

## 3. Changing Types

<div className="lead">

Use the name of the type you want, like a function: `int("42")` turns text into a number.

</div>

<div className="stack">

| Write | You get |
| --- | --- |
| `int("42")` | `42` |
| `int(float("3.5"))` | `3`, while `int("3.5")` is an error |
| `str(42)` | `"42"` |
| `list("abc")` | `["a", "b", "c"]` |
| `set([1, 1, 2])` | `{1, 2}` |

</div>

**Some values count as false** in an `if`: `False`, `None`, `0`, `0.0`, and anything empty, such as `""`, `[]`, `{}`, `()` or `set()`. Almost everything else counts as true, so `if nums:` means "if the list isn't empty".

## 4. Loops in One Line

<div className="lead">

A **comprehension** builds a new list from another one in a single line, such as `[x * x for x in nums if x > 1]`.

</div>

<Flow
  caption="Python does the steps in this order, even though the result is written first."
  steps={[
    { title: "Take Each One", value: "for x in nums", note: "1, 2, 3" },
    { title: "Keep It, or Not", value: "if x > 1", note: "2, 3" },
    { title: "Make the Result", value: "x * x", note: "4, 9" },
  ]}
/>

```python
[x * x for x in range(5)]             # [0, 1, 4, 9, 16]
[x for x in range(10) if x % 2 == 0]  # [0, 2, 4, 6, 8]
{x: x * x for x in range(3)}          # {0: 0, 1: 1, 2: 4}
{len(w) for w in ["a", "bb", "cc"]}   # {1, 2}

# Flatten a grid: read the two loops from left to right
grid = [[1, 2], [3, 4]]
[x for row in grid for x in row]      # [1, 2, 3, 4]
```

### Helpers for Loops

`enumerate` gives you the position along with the item, and `zip` walks through two lists together:

```python
for i, word in enumerate(["a", "b"]):
    print(i, word)           # 0 a, then 1 b

for name, age in zip(["Ada", "Ben"], [36, 25]):
    print(name, age)         # stops at the shorter list
```

## 5. Functions

<div className="lead">

Give an input a default value to make it optional, and name the inputs when you call the function if that makes it clearer.

</div>

```python
def greet(name, greeting="Hi"):
    return f"{greeting} {name}"

greet("Ada")                  # "Hi Ada"
greet("Ada", greeting="Hey")  # "Hey Ada"
```

**Never use a list as a default value.** Python makes it once, and every call shares it:

<Compare
  caption="Adding x to a list that you may leave out."
  items={[
    { level: "bad", title: "A classic trap", text: "def add(x, items=[]):\n    items.append(x)\n    return items", note: "Old items are still there next time" },
    { level: "good", title: "The fix", text: "def add(x, items=None):\n    if items is None:\n        items = []\n    items.append(x)\n    return items", note: "A fresh list when none is given" },
  ]}
/>

### Lambda: A Tiny Function With No Name

`lambda x: x * 2` means "take x, and give back x times 2". You'll mostly use one to say **what to sort by**. With `words = ["banana", "kiwi", "fig"]`:

<div className="stack">

| Sort by | Write |
| --- | --- |
| A to Z | `sorted(words)` |
| Z to A | `sorted(words, reverse=True)` |
| Shortest first | `sorted(words, key=len)` |
| Last letter | `sorted(words, key=lambda w: w[-1])` |
| Longest first, then A to Z | `sorted(words, key=lambda w: (-len(w), w))` |

</div>

`max` and `min` take a `key` too, so `max(words, key=len)` gives `"banana"`.

<details>
<summary>map, filter and reduce</summary>

A comprehension is usually easier to read, but you'll see these three in other people's code.

```python
from functools import reduce

nums = [1, 2, 3]
list(map(lambda x: x * 2, nums))         # [2, 4, 6]
list(filter(lambda x: x % 2 == 0, nums)) # [2]
reduce(lambda total, x: total + x, nums) # 6
```

</details>

## 6. Classes

<div className="lead">

A **class** is a blueprint, and an **object** is a thing built from it. One `Dog` class can make as many dogs as you like, each with its own name.

</div>

```python
class Dog:
    def __init__(self, name):  # runs when you make a new Dog
        self.name = name       # self is "this particular dog"

    def speak(self):
        return f"{self.name} barks"

    def __repr__(self):        # what print() shows
        return f"Dog({self.name})"

rex = Dog("Rex")
rex.speak()                    # "Rex barks"
print(rex)                     # Dog(Rex)
```

### Building on Another Class

A `Puppy` is a kind of `Dog`. It gets everything a dog has, and only writes down what's different:

```python
class Puppy(Dog):
    def __init__(self, name, age):
        super().__init__(name)  # let Dog do its part first
        self.age = age

    def speak(self):            # replaces Dog's version
        return f"{self.name} yips"

bo = Puppy("Bo", 1)
bo.speak()                      # "Bo yips"
isinstance(bo, Dog)             # True
```

### More About Classes

<details>
<summary>Shared by All, or One Each?</summary>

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
<summary>Three Kinds of Method</summary>

| Kind | First input | Use it for |
|---|---|---|
| Normal | `self` | Working with one object |
| `@classmethod` | `cls` | Other ways to build the object |
| `@staticmethod` | Nothing | A related helper |

```python
class Item:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    def discount(self, percent):  # needs one item
        self.price -= self.price * percent

    @classmethod
    def from_text(cls, text):     # another way to build an Item
        name, price = text.split(",")
        return cls(name, float(price))

    @staticmethod
    def is_valid_price(price):    # just belongs here
        return price >= 0

Item.from_text("Phone,500").price  # 500.0
Item.is_valid_price(-5)            # False
```

</details>

<details>
<summary>@property: A Check That Looks Like a Plain Value</summary>

```python
class Product:
    def __init__(self, price):
        self.price = price     # already goes through the check

    @property
    def price(self):
        return self._price

    @price.setter
    def price(self, value):
        if value < 0:
            raise ValueError("Price can't be negative")
        self._price = value

phone = Product(100)
phone.price = 50               # no brackets, but the check runs
```

</details>

<details>
<summary>Decorators: Wrapping a Function</summary>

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
<summary>Methods With Double Underscores</summary>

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

<div className="lead">

Many problems get easier once you pick the right container. These come with Python, so you only have to import them.

</div>

<Choose
  caption="When you see this, reach for that."
  rows={[
    { when: "Count how many of each", pick: "Counter" },
    { when: "Group things together", pick: "defaultdict(list)" },
    { when: "Take from the front quickly", pick: "deque" },
    { when: "Keep getting the smallest", pick: "heapq" },
    { when: "Have I seen this before?", pick: "set or dict", why: "No import needed" },
  ]}
/>

**Counter** counts everything in one go:

```python
from collections import Counter

c = Counter("mississippi")
c.most_common(2)   # [("i", 4), ("s", 4)]
c["z"]             # 0, not an error
```

**defaultdict** starts every new key with an empty list, so you can add to it right away:

```python
from collections import defaultdict

groups = defaultdict(list)
for w in ["eat", "tea", "bat"]:
    groups["".join(sorted(w))].append(w)

groups["aet"]      # ["eat", "tea"]
```

**deque** is quick at both ends, while a list is only quick at the back:

```python
from collections import deque

q = deque([1, 2, 3])
q.append(4)        # add at the back
q.popleft()        # 1, taken from the front
```

**heapq** keeps the smallest item at the front of a normal list:

```python
import heapq

heap = [5, 1, 4]
heapq.heapify(heap)      # the smallest is now heap[0]
heapq.heappush(heap, 0)
heapq.heappop(heap)      # 0
```

### Linked Lists and Trees

LeetCode writes the class for you, so you mostly read `.val` and `.next`, or `.left` and `.right` in a tree. To walk through a linked list, keep going until you reach `None`:

```python
def to_list(node):
    result = []
    while node:
        result.append(node.val)
        node = node.next
    return result
```

### More Tricks

<details>
<summary>The Node Classes, to Test on Your Own Computer</summary>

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

to_list(ListNode(1, ListNode(2)))    # [1, 2]
```

</details>

<details>
<summary>Sorting by Comparing Two Items: cmp_to_key</summary>

Sometimes `key=` isn't enough, because the order depends on both items together. The classic example is arranging numbers so that they join into the biggest one possible.

```python
from functools import cmp_to_key

def compare(a, b):
    if a + b > b + a:
        return -1       # a goes first
    if a + b < b + a:
        return 1        # b goes first
    return 0

nums = ["3", "30", "34", "5", "9"]
"".join(sorted(nums, key=cmp_to_key(compare)))   # "9534330"
```

</details>

<details>
<summary>Small Tricks</summary>

```python
import random

random.randint(1, 100)          # both ends included
random.choice([1, 2, 3])        # for a set, use list(my_set)
random.shuffle(nums)            # changes the list, gives None

pairs = [("a", 1), ("b", 2)]
letters, numbers = zip(*pairs)  # unzip: ("a", "b") and (1, 2)

Counter("aab") - Counter("ab")  # Counter({"a": 1})

a, b = 1, 2
a, b = b, a                     # swap

True ^ False                    # True when exactly one is true
min(nums[:2])                   # smallest of the first two
```

**Watch the direction when you slice.** `nums[3:0]` is empty, because the start comes after the end.

</details>

<details>
<summary>assert: A Quick Sanity Check</summary>

```python
price = 10
assert price >= 0, "price can't be negative"  # true, so go on
```

When the check is false, `assert` stops the program with your message. Use it to catch your own mistakes and not to check what users type, because running Python with `-O` removes every assert.

</details>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What does nums[1:3] give you?", answer: "The items at positions 1 and 2, because the end is left out." },
    { ask: "What's wrong with nums = nums.sort()?", answer: "sort() changes the list and gives back None, so you lose your list. Use nums.sort() on its own, or nums = sorted(nums)." },
    { ask: "You write b = a, then b.append(4). What happens to a?", answer: "It gets the 4 too, because a and b are two names for the same list. Use b = a.copy() to get a separate one." },
    { ask: "How do you look up a key that might not be there?", answer: "Use d.get(key), which gives None when it's missing, or d.get(key, 0) to choose your own fallback." },
    { ask: "You check \"is it in here?\" thousands of times. List or set?", answer: "A set, because it finds the answer right away, while a list has to look through its items one by one." },
    { ask: "What is self?", answer: "The particular object the method was called on, such as this one dog and not dogs in general." },
  ]}
/>

**Next:** read [uv](./uv-python.md) to install Python and packages, and [Data Structures](../cs-concepts/data-structures.md) to learn when to use each container. For a full course on classes, look for freeCodeCamp's object-oriented Python course.
