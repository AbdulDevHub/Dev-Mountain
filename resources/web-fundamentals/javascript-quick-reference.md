---
id: javascript-quick-reference
title: JavaScript Quick Reference
sidebar_label: JS Quick Reference
description: "A JavaScript refresher in plain words: list methods, objects, waiting for things, and the traps that catch everyone."
tags: [javascript, js, frontend, cheatsheet, reference]
---

import { Choose, Compare, Flow } from "@site/src/components/Diagrams"
import { ArrayFilm } from "@site/src/components/CodeFilms"
import QuickCheck from "@site/src/components/QuickCheck"

JavaScript makes pages do things. This page is for the parts that slip away after a break, starting with the one you'll use most: working through lists.

Got a result that makes no sense? Look in [Traps That Catch Everyone](#7-traps-that-catch-everyone).

## If You Only Remember Six Things

1. **Use `const`**, and switch to `let` only if you need to set it again. Never use `var`.
2. **Use `===`**, never `==`, because `==` converts things before it compares them.
3. **`map` changes each item, `filter` keeps some, `find` gets one.**
4. **`sort()` changes your list, and sorts numbers as text**, so write `sort((a, b) => a - b)`.
5. **`?.` stops crashes on missing things,** and `??` gives a fallback.
6. **`await` waits for slow things,** such as a download.

## 1. Working Through a List

<div className="lead">

These methods read your list and leave it as it was.

</div>

<ArrayFilm />

<div className="stack">

| You want to | Use | Gives back |
|---|---|---|
| Change every item | `map` | A new list, same length |
| Keep some items | `filter` | A new list |
| Get the first match | `find` | One item, or `undefined` |
| Know where it is | `findIndex` | A position, or `-1` |
| Ask "do any?" or "do all?" | `some`, `every` | `true` or `false` |
| Check for a value | `includes` | `true` or `false` |
| Roll it into one value | `reduce` | Anything |
| Just do something with each | `forEach` | Nothing |

</div>

Most of these can also hand your function the position, and a plain loop lets you stop early with `break`:

```js
const nums = [1, 2, 3, 4, 5];

nums.forEach((n, i) => console.log(i, n));   // position, item

for (const n of nums) {
  if (n > 3) break;
  console.log(n);                            // 1, 2, 3
}
```

### Does It Change My List?

<Compare
  caption="React needs a new list to notice a change, so use the ones on the right."
  items={[
    { level: "warn", title: "Changes the original", text: "push, pop\nshift, unshift\nsort, reverse\nsplice" },
    { level: "good", title: "Gives you a new one", text: "[...list, item]\nslice, concat\ntoSorted, toReversed\ntoSpliced, with" },
  ]}
/>

```js
const list = ["a", "b", "c", "d"];

// These leave list alone
list.at(-1);               // "d", the last one
list.slice(1, 3);          // ["b", "c"], the end is left out
[...list, "e"];            // ["a", "b", "c", "d", "e"]
list.with(0, "z");         // ["z", "b", "c", "d"]

// splice changes it
list.splice(1, 2);         // cuts out 2: list is ["a", "d"]
list.splice(1, 0, "new");  // puts one in: ["a", "new", "d"]
```

The `toSorted` group arrived in 2023, so very old browsers don't have it. There, `[...list].sort()` does the same job.

<details>
<summary>More List Tricks</summary>

```js
[1, 2, 3, 4].findLastIndex((n) => n < 3);  // 1
[1, [2, 3], [4, [5]]].flat();            // [1, 2, 3, 4, [5]]
[1, [2, 3], [4, [5]]].flat(2);           // [1, 2, 3, 4, 5]
[1, 2, 3].flatMap((n) => [n, n * 2]);    // [1, 2, 2, 4, 3, 6]
["a", "b"].join(", ");                   // "a, b"
Array.isArray([]);                       // true
Array.from({ length: 3 }, (_, i) => i);  // [0, 1, 2]
[...new Set([1, 1, 2])];                 // [1, 2]   remove repeats

// look things up by id
const people = [{ id: 7, name: "Ada" }];
Object.fromEntries(people.map((p) => [p.id, p]));
// { 7: { id: 7, name: "Ada" } }

// sort by a word
people.toSorted((a, b) => a.name.localeCompare(b.name));
```

</details>

## 2. Taking Things Apart and Joining Them

<div className="lead">

`...` spreads things out when you're making something, and gathers them up when you're receiving.

</div>

```js
const user = {
  name: "Ada",
  age: 36,
  address: { city: "London" },
};

// Pull values out
const { name, age } = user;
const { name: userName } = user;      // under another name
const { role = "guest" } = user;      // with a fallback
const { address: { city } } = user;   // from inside
const [first, ...rest] = [1, 2, 3];   // 1, and [2, 3]

// Copy and join. The later one wins
const older = { ...user, age: 37 };
const all = [...[1, 2], ...[3]];      // [1, 2, 3]

// Gather any number of inputs
function sum(...numbers) {
  return numbers.reduce((a, b) => a + b, 0);
}
```

**Copies are shallow**, which means only the top level is copied. `older.address` is still the same object as `user.address`, so use `structuredClone(user)` when you need a full copy.

## 3. When Something Might Be Missing

<div className="lead">

`?.` gives you `undefined` instead of crashing when something isn't there, and `??` gives you a fallback.

</div>

```js
user.address?.city;   // "London", or undefined with no address
user.greet?.();       // only calls it if it exists
user.tags?.[0];       // the same for lists
```

<Compare
  caption="Say the user really chose 0."
  items={[
    { level: "bad", title: "|| falls back too easily", text: "0 || 10   // 10", note: "Also replaces \"\" and false" },
    { level: "good", title: "?? only when it's missing", text: "0 ?? 10   // 0", note: "Only replaces null and undefined" },
  ]}
/>

**Counts as false:** `false`, `0`, `""`, `null`, `undefined` and `NaN`. Almost everything else counts as true, even `"0"`, `[]` and `{}`.

## 4. Functions

<div className="lead">

Use an arrow for short functions. If it gives back an object, put `( )` around the object.

</div>

```js
const add = (a, b) => a + b;            // gives back a + b
const makeUser = (name) => ({ name });  // gives back an object

// Pull values out of an object right away, with a fallback
function greet({ name, age = 18 }) {
  return `${name} is ${age}`;   // backticks: values in text
}
greet({ name: "Ada" });                 // "Ada is 18"
```

**What about `this`?** A normal function gets its own `this`, depending on how it's called. An arrow function uses the one around it, which is usually what you want in a callback.

## 5. Waiting for Things

<div className="lead">

`await` waits for something slow, such as a download, while the rest of the page keeps working.

</div>

A **promise** is like a restaurant buzzer: you don't have the food yet, but you'll be told when it's ready, or if it went wrong.

<Flow
  caption="What happens to a promise."
  steps={[
    { title: "Ask", note: "fetch(url)" },
    { title: "Pending", note: "You hold a promise" },
    { title: "Ready", note: "await gives you the value" },
    { title: "Or it failed", note: "catch gives you the error" },
  ]}
/>

```js
async function getUser(id) {
  const res = await fetch(`/api/users/${id}`);
  if (!res.ok) throw new Error(`Failed: ${res.status}`);
  return res.json();
}

try {
  const user = await getUser(1);
  console.log(user.name);
} catch (error) {
  console.error(error);  // no connection, a 404, or broken data
}
```

**Always check `res.ok`.** `fetch` only fails when it gets no answer it can read, such as when you're offline or the other site blocks you. A "404 not found" still counts as a success.

**To send something,** turn it into text with `JSON.stringify`, and say that it's JSON:

```js
await fetch("/api/users", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ name: "Ada" }),
});
```

### Several at the Same Time

Start them together instead of one after the other. With `Promise.all`, one failure fails them all, while `Promise.allSettled` tells you how each one went:

```js
const jobs = [getUser(1), getUser(2)];

const [a, b] = await Promise.all(jobs);
const results = await Promise.allSettled(jobs);
```

<details>
<summary>The Older .then Style</summary>

```js
fetch(url)
  .then((res) => res.json())
  .then((data) => console.log(data))
  .catch((error) => console.error(error));
```

</details>

## 6. Objects and Text

<div className="lead">

An object keeps values under names. Text can't be changed in place, so tools like `replace` and `toUpperCase` give you a new piece of text.

</div>

```js
const scores = { ada: 3, ben: 5 };

Object.keys(scores);      // ["ada", "ben"]
Object.values(scores);    // [3, 5]
Object.entries(scores);   // [["ada", 3], ["ben", 5]]
"ada" in scores;          // true

for (const [name, score] of Object.entries(scores)) {
  console.log(name, score);
}

delete scores.ben;
```

For text, with `s = "Hello World"`:

<div className="stack">

| You want to | Write | You get |
| --- | --- | --- |
| Look for a word | `s.includes("World")` | `true` |
| Check the start or end | `s.startsWith("Hello")`, `s.endsWith("d")` | `true` |
| Take a piece | `s.slice(0, 5)` | `"Hello"` |
| Change the capitals | `s.toLowerCase()`, `s.toUpperCase()` | `"hello world"`, `"HELLO WORLD"` |
| Replace the first match | `s.replace("l", "L")` | `"HeLlo World"` |
| Replace them all | `s.replaceAll("l", "L")` | `"HeLLo WorLd"` |
| Trim the spaces around it | `"  hi  ".trim()` | `"hi"` |
| Split it | `"a,b".split(",")` | `["a", "b"]` |
| Fill it up at the front | `"7".padStart(3, "0")` | `"007"` |

</div>

<details>
<summary>Taking a Web Address Apart</summary>

```js
const url = new URL("https://shop.example.com/tea?sort=price&page=2");

url.hostname;                   // "shop.example.com"
url.pathname;                   // "/tea"
url.searchParams.get("sort");   // "price"

url.searchParams.set("q", "green & black");
url.href;   // the "&" and spaces are made safe for you
```

Don't glue addresses together by hand, because one `&` in someone's text breaks them. `URL.canParse(text)` tells you whether something is an address at all.

</details>

<details>
<summary>Freezing, Merging and Rebuilding Objects</summary>

```js
// no more changes, but only one level deep
Object.freeze(scores);

// join objects, though { ...a, ...b } is usually tidier
Object.assign({}, { a: 1 }, { b: 2 });      // { a: 1, b: 2 }

// the opposite of Object.entries
Object.fromEntries([["a", 1], ["b", 2]]);   // { a: 1, b: 2 }
```

</details>

## 7. Traps That Catch Everyone

<div className="lead">

None of these give you an error. They just quietly do something you didn't expect.

</div>

<div className="stack">

| You write | You get | Why |
| --- | --- | --- |
| `[10, 1, 2].sort()` | `[1, 10, 2]` | It sorts numbers as text. Use `sort((a, b) => a - b)`, or `b - a` for biggest first |
| `[1, 2] === [1, 2]` | `false` | They're two different lists that look alike |
| `0 == "0"` | `true` | `==` converts first, so use `===` |
| `0.1 + 0.2` | `0.30000000000000004` | Computers can't store most decimals exactly |
| `typeof null` | `"object"` | It's an old mistake that was never fixed |

</div>

**A `const` list can still change.** With `const list = []`, you can't write `list = ...` again, but `list.push(1)` works fine.

<details>
<summary>var, let and const</summary>

<div className="stack">

| | Lives inside | Can be set again? | Used before its line |
|---|---|---|---|
| `const` | Lives in: The nearest `{ }` | Set again: No | Used too early: Error |
| `let` | Lives in: The nearest `{ }` | Set again: Yes | Used too early: Error |
| `var` | Lives in: The whole function | Set again: Yes | Used too early: `undefined`, silently |

</div>

The classic `var` surprise:

```js
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i));   // 3, 3, 3
}
for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i));   // 0, 1, 2
}
```

With `var`, all three share one `i`, while `let` makes a new one each time round.

</details>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "You want only the unpaid orders. Which method?", answer: "filter. It keeps the items that pass a test." },
    { ask: "What does [10, 1, 2].sort() give you?", answer: "[1, 10, 2]. It compares them as text. Use sort((a, b) => a - b)." },
    { ask: "When would you use ?? instead of ||?", answer: "When 0, \"\" or false are real answers you want to keep." },
    { ask: "fetch got a 404. Does catch run?", answer: "No. The server did answer, so fetch counts it as a success. Check res.ok yourself." },
    { ask: "How do you add to a list without changing it?", answer: "[...list, item] makes a new list." },
  ]}
/>

## Extra Details

<details>
<summary>Sharing Code Between Files</summary>

```js
// utils.js
export const limit = 10;
export function double(n) { return n * 2; }
export default function main() {}  // one per file

// app.js
import main from "./utils.js";     // the default: any name you like
import { limit, double } from "./utils.js";
import * as utils from "./utils.js";  // everything, as utils.double
```

</details>

<details>
<summary>Classes</summary>

```js
class Animal {
  #secret = "hidden";    // # means only this class can see it

  constructor(name) {
    this.name = name;
  }

  speak() {
    return `${this.name} makes a sound`;
  }

  static create(name) {  // called as Animal.create("Rex")
    return new Animal(name);
  }
}

class Dog extends Animal {
  speak() {
    return `${super.speak()}: woof`;
  }
}

new Dog("Rex").speak();  // "Rex makes a sound: woof"
```

</details>

**Next:** [TypeScript](./typescript-quick-reference.md) catches many of these mistakes before you run anything.

**Watch it explained:** [Full HTTP Networking Course](https://www.youtube.com/watch?v=2JYT5f2isg4) (freeCodeCamp.org, 5 hours) teaches `fetch`, web addresses and JSON, and builds a small web crawler at the end.
