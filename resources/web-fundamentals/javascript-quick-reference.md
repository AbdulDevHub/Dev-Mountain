---
id: javascript-quick-reference
title: JavaScript Quick Reference
sidebar_label: JS Quick Reference
description: "A JavaScript refresher in plain words: array methods you can try, objects, waiting for things, and the traps that catch everyone."
tags: [javascript, js, frontend, cheatsheet, reference]
---

import { Choose, Compare, Flow } from "@site/src/components/Diagrams"
import { ArrayMethods } from "@site/src/components/Playground"
import QuickCheck from "@site/src/components/QuickCheck"

JavaScript makes pages do things. This page is for the parts that slip away after a break, starting with the ones you'll use most: working through lists.

## If You Only Remember Six Things

1. **Use `const`.** Switch to `let` only if you need to change it. Never `var`.
2. **Use `===`,** never `==`.
3. **`map` changes each item, `filter` keeps some, `find` gets one.**
4. **`sort()` changes your list, and sorts numbers as text.** Write `sort((a, b) => a - b)`.
5. **`?.` stops crashes on missing things,** and `??` gives a fallback.
6. **`await` waits for slow things,** such as a download.

## 1. Working Through a List

Pick a method and see what comes out.

<ArrayMethods />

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

```js
const nums = [1, 2, 3, 4, 5];

nums.map((n) => n * 2);                      // [2, 4, 6, 8, 10]
nums.filter((n) => n % 2 === 0);             // [2, 4]
nums.reduce((total, n) => total + n, 0);     // 15   the 0 is where it starts
nums.forEach((n, i) => console.log(i, n));   // position and item

for (const n of nums) console.log(n);        // a plain loop. break works here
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

list.slice(1, 3);             // ["b", "c"]   a copy. The end is left out
list.at(-1);                  // "d"          the last one
[...list, "e"];               // add without changing list
list.with(0, "z");            // ["z", "b", "c", "d"]
list.splice(1, 2);            // ["b", "c"]   CUTS them out: list is now ["a", "d"]
list.splice(1, 0, "new");     // puts one in: list is now ["a", "new", "d"]
```

The `toSorted` group arrived in 2023, so very old browsers don't have it. `[...list].sort()` does the same job.

<details>
<summary>More list tricks</summary>

```js
[1, 2, 3, 4].findLastIndex((n) => n < 3);    // 1
[1, [2, 3], [4, [5]]].flat();                // [1, 2, 3, 4, [5]]
[1, [2, 3], [4, [5]]].flat(2);               // [1, 2, 3, 4, 5]
[1, 2, 3].flatMap((n) => [n, n * 2]);        // [1, 2, 2, 4, 3, 6]
["a", "b"].join(", ");                       // "a, b"
Array.isArray([]);                           // true
Array.from({ length: 5 }, (_, i) => i);      // [0, 1, 2, 3, 4]
[...new Set([1, 1, 2])];                     // [1, 2]   remove repeats

// look things up by id
const people = [{ id: 7, name: "Ada" }];
Object.fromEntries(people.map((p) => [p.id, p]));   // { 7: { id: 7, name: "Ada" } }

// sort by a word
people.toSorted((a, b) => a.name.localeCompare(b.name));
```

</details>

## 2. Taking Things Apart and Joining Them

```js
const user = { name: "Ada", age: 36, address: { city: "London" } };

// pull values out
const { name, age } = user;
const { name: userName, role = "guest" } = user;   // rename, and a fallback
const { address: { city } } = user;                // from inside
const [first, ...rest] = [1, 2, 3];                // first is 1, rest is [2, 3]

// copy and join. The later one wins
const older = { ...user, age: 37 };
const all = [...[1, 2], ...[3]];                   // [1, 2, 3]

// gather any number of inputs
function sum(...numbers) {
  return numbers.reduce((a, b) => a + b, 0);
}
```

`...` spreads things out when you're making something, and gathers them up when you're receiving.

**Copies are shallow:** `older.address` is still the same object as `user.address`. For a full copy, use `structuredClone(user)`.

## 3. When Something Might Be Missing

```js
user.address?.city;        // "London", or undefined if there's no address
user.greet?.();            // only calls it if it exists
user.tags?.[0];            // the same for lists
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

```js
const add = (a, b) => a + b;               // gives back a + b
const makeUser = (name) => ({ name });     // an object needs the ( )

function greet({ name, age = 18 }) {       // pull values out right away
  return `${name} is ${age}`;              // backticks put values into text
}
greet({ name: "Ada" });                    // "Ada is 18"
```

**What about `this`?** A normal function gets its own `this`, depending on how it's called. An arrow function uses the one around it, which is usually what you want in a callback.

## 5. Waiting for Things

A **promise** is like a restaurant buzzer: you don't have the food yet, but you'll be told when it's ready, or if it went wrong.

<Flow
  caption="While you wait, the rest of the page keeps working."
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
  if (!res.ok) throw new Error(`Failed: ${res.status}`);   // fetch doesn't do this for you
  return res.json();
}

try {
  const user = await getUser(1);
  console.log(user.name);
} catch (error) {
  console.error(error);          // no connection, a 404, or broken data
}
```

**The trap:** `fetch` only fails when it gets no answer it can read, such as when you're offline or the other site blocks you. A "404 not found" still counts as a success, so check `res.ok`.

```js
// at the same time, instead of one after the other
const [a, b] = await Promise.all([getUser(1), getUser(2)]);   // one fails, all fail
const results = await Promise.allSettled([getUser(1), getUser(2)]);   // see how each went
```

<details>
<summary>The older .then style</summary>

```js
fetch(url)
  .then((res) => res.json())
  .then((data) => console.log(data))
  .catch((error) => console.error(error));
```

</details>

## 6. Objects and Text

```js
const scores = { ada: 3, ben: 5 };

Object.keys(scores);          // ["ada", "ben"]
Object.values(scores);        // [3, 5]
Object.entries(scores);       // [["ada", 3], ["ben", 5]]
"ada" in scores;              // true
delete scores.ben;

for (const [name, score] of Object.entries(scores)) {
  console.log(name, score);
}
```

```js
const s = "Hello World";

s.includes("World");          // true
s.startsWith("Hello");        // true   (and endsWith)
s.slice(0, 5);                // "Hello"
s.toLowerCase();              // "hello world"   (and toUpperCase)
s.replace("l", "L");          // "HeLlo World"   only the first one
s.replaceAll("l", "L");       // "HeLLo WorLd"
"  hi  ".trim();              // "hi"
"a,b".split(",");             // ["a", "b"]
"7".padStart(3, "0");         // "007"
```

<details>
<summary>Freezing, merging and rebuilding objects</summary>

```js
Object.freeze(scores);                         // no more changes, but only one level deep
Object.assign({}, { a: 1 }, { b: 2 });         // { a: 1, b: 2 }   ... is usually tidier
Object.fromEntries([["a", 1], ["b", 2]]);      // { a: 1, b: 2 }
```

</details>

## 7. Traps That Catch Everyone

```js
[10, 1, 2].sort();                 // [1, 10, 2]   sorted as text!
[10, 1, 2].sort((a, b) => a - b);  // [1, 2, 10]   use (b - a) for biggest first

[1, 2] === [1, 2];                 // false   two different lists that look alike
0 == "0";                          // true    == converts first. Use ===
0.1 + 0.2;                         // 0.30000000000000004
typeof null;                       // "object"   an old mistake that stayed

const list2 = [];
list2.push(1);                     // fine: const stops "list2 = ...", not changes inside
```

<details>
<summary>var, let and const</summary>

| | Lives inside | Can be set again? | Used before its line |
|---|---|---|---|
| `const` | The nearest `{ }` | No | Error |
| `let` | The nearest `{ }` | Yes | Error |
| `var` | The whole function | Yes | `undefined`, silently |

The classic `var` surprise:

```js
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i));   // 3, 3, 3
for (let i = 0; i < 3; i++) setTimeout(() => console.log(i));   // 0, 1, 2
```

`var` has one `i` shared by all three. `let` makes a new one each time round.

</details>

## Quick Check

Answer from memory first, then look.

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
<summary>Sharing code between files</summary>

```js
// utils.js
export const limit = 10;
export function double(n) { return n * 2; }
export default function main() {}        // one per file

// app.js
import main from "./utils.js";           // the default: any name you like
import { limit, double } from "./utils.js";
import * as utils from "./utils.js";     // everything, as utils.double
```

</details>

<details>
<summary>Classes</summary>

```js
class Animal {
  #secret = "hidden";              // # means only this class can see it

  constructor(name) {
    this.name = name;
  }

  speak() {
    return `${this.name} makes a sound`;
  }

  static create(name) {            // called as Animal.create("Rex")
    return new Animal(name);
  }
}

class Dog extends Animal {
  speak() {
    return `${super.speak()}: woof`;
  }
}

new Dog("Rex").speak();            // "Rex makes a sound: woof"
```

</details>

**Next:** [TypeScript](./typescript-quick-reference.md) catches many of these mistakes before you run anything.
