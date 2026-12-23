---
id: typescript-quick-reference
title: TypeScript Quick Reference
sidebar_label: TS Quick Reference
description: "A TypeScript refresher in plain words: describing your data, narrowing, generics, the handy built-in types and which settings to use."
tags: [typescript, ts, javascript, frontend, cheatsheet, reference]
---

import { Choose, Compare, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

TypeScript is JavaScript with labels. You say what kind of thing each value is, and your editor warns you about mistakes **before** you run anything.

<Flow
  caption="The types are only for checking. They're gone by the time the code runs."
  steps={[
    { title: "You write .ts", note: "JavaScript plus types" },
    { title: "TypeScript checks", note: "Red lines in your editor" },
    { title: "Types are removed" },
    { title: "Plain .js runs", note: "In the browser or Node" },
  ]}
/>

## If You Only Remember Six Things

1. **Label the inputs of functions.** TypeScript works out most of the rest.
2. **`?` means "might not be there".** `|` means "or".
3. **Check a value, and TypeScript remembers.** After `if (typeof x === "string")`, x is a string.
4. **Avoid `any`: it turns checking off.** Use `unknown` and check first.
5. **`as` and `!` mean "trust me".** Nothing is checked when the code runs.
6. **Types vanish when the code runs,** so data from outside can still be wrong.

## 1. The Basics

```ts
let count: number = 5;
let title = "Hello";                        // worked out for you: string
let tags: string[] = ["a", "b"];            // a list of text
let pair: [string, number] = ["age", 30];   // exactly two things, in this order
let size: "small" | "large" = "small";      // only these words allowed

function add(a: number, b: number): number {   // the last one is what it gives back
  return a + b;
}

const greet = (name: string, greeting = "Hi", suffix?: string) =>
  `${greeting} ${name}${suffix ?? ""}`;

function sum(...nums: number[]): number {      // any number of inputs
  return nums.reduce((a, b) => a + b, 0);
}
```

## 2. Describing an Object

```ts
interface User {
  readonly id: number;     // can't be changed later
  name: string;
  email?: string;          // might not be there
}

interface Admin extends User {
  permissions: string[];
}

type ID = number | string;                       // one or the other
type Compare = (a: number, b: number) => number; // a function
type Named = { name: string } & { age: number }; // must have both
type Scores = Record<string, number>;            // any names, number values
```

<Choose
  caption="For a plain object, either works. Pick one and stick with it."
  rows={[
    { when: "The shape of an object or class", pick: "interface" },
    { when: "A choice between things (|)", pick: "type" },
    { when: "A function, or a fixed pair", pick: "type" },
  ]}
/>

<details>
<summary>One real difference between them</summary>

Two interfaces with the same name join together. Two types with the same name are an error.

```ts
interface Settings { width: number }
interface Settings { height: number }   // Settings now needs both
```

Libraries use this to let you add to their types.

</details>

## 3. Narrowing: Check First, Then Use

When a value could be several things, a normal `if` tells TypeScript which one it is.

```ts
function show(id: string | number) {
  if (typeof id === "string") {
    return id.toUpperCase();     // here it's a string
  }
  return id.toFixed(2);          // so here it must be a number
}
```

| To check for | Write |
|---|---|
| Text, a number, true or false | `typeof x === "string"` |
| Something missing | `x != null` (covers `null` and `undefined`) |
| A class | `error instanceof Error` |
| A list | `Array.isArray(x)` |
| A property | `"email" in user` |

### The Most Useful Pattern

Give each case a label. TypeScript then knows exactly what goes with it.

```ts
type Result =
  | { status: "loading" }
  | { status: "done"; data: string[] }
  | { status: "failed"; message: string };

function describe(result: Result): string {
  switch (result.status) {
    case "loading": return "Loading...";
    case "done": return `${result.data.length} items`;   // data only exists here
    case "failed": return result.message;
  }
}
```

<details>
<summary>Writing your own check</summary>

`obj is User` tells TypeScript what a `true` answer means. It believes you, so check everything you rely on.

```ts
function isUser(obj: unknown): obj is User {
  return typeof obj === "object" && obj !== null
    && "id" in obj && typeof obj.id === "number"
    && "name" in obj && typeof obj.name === "string";
}
```

For data from an API, a library such as Zod does this for you.

</details>

## 4. any, unknown and never

<Compare
  caption="Both accept anything. Only one keeps you safe."
  items={[
    { level: "bad", title: "any: checking is off", text: "let x: any = 5;\nx.toUpperCase();", note: "No warning, then it crashes" },
    { level: "good", title: "unknown: check first", text: "let x: unknown = 5;\nx.toUpperCase();", note: "Stopped in your editor" },
  ]}
/>

`void` means a function gives nothing back. `never` means it can't happen, such as a function that always throws.

## 5. Generics: A Type to Fill In Later

A generic is a blank. `T` stands for "whatever type you give me".

```ts
function first<T>(items: T[]): T | undefined {
  return items[0];
}

first([1, 2, 3]);      // number | undefined
first(["a", "b"]);     // string | undefined

interface ApiResponse<T> {
  data: T;
  error: string | null;
}

const response: ApiResponse<User> = { data: { id: 1, name: "Ada" }, error: null };
```

<details>
<summary>Limits, and more than one blank</summary>

```ts
// T must have a length
function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}

// K must be the name of something in T
function get<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

function makePair<A, B>(a: A, b: B): [A, B] {
  return [a, b];
}
```

</details>

## 6. Ready-Made Types

Build a new type from one you have, so you never write it twice.

<Choose
  caption="Starting from User."
  rows={[
    { when: "Everything becomes optional", pick: "Partial<User>", why: "Good for updates" },
    { when: "Everything becomes required", pick: "Required<User>" },
    { when: "Nothing can be changed", pick: "Readonly<User>" },
    { when: "Only these parts", pick: "Pick<User, \"id\" | \"name\">" },
    { when: "Everything but these", pick: "Omit<User, \"email\">" },
  ]}
/>

```ts
Record<string, number>                  // any names, number values
Exclude<"a" | "b" | "c", "a">           // "b" | "c"
Extract<"a" | "b", "b" | "z">           // "b"
NonNullable<string | null>              // string
ReturnType<typeof add>                  // number
Parameters<typeof add>                  // [a: number, b: number]
Awaited<Promise<string>>                // string
typeof add                              // the type of something you already wrote
keyof User                              // "id" | "name" | "email"
```

## 7. "Trust Me"

```ts
const box = document.getElementById("box") as HTMLDivElement;   // I say it's a div
const button = document.querySelector("button")!;               // I say it isn't null
```

TypeScript only stops you if it's clearly impossible, like text `as number`. If you're wrong, it crashes later. An `if` is safer.

Two that do help:

```ts
const config = { mode: "dark" } as const;   // exactly "dark", and can't be changed

// check the shape, but keep the exact details
const colors = { red: "#f00", blue: "#00f" } satisfies Record<string, string>;
colors.red;                                 // it still knows which names exist
```

## 8. Common Surprises

**It only cares about the shape.** Anything with the right parts fits, whatever it's called.

**Extra parts are only caught when you write the object right there:**

```ts
interface Point { x: number; y: number }
function draw(p: Point) {}

// @ts-expect-error: z isn't part of Point
draw({ x: 1, y: 2, z: 3 });

const spot = { x: 1, y: 2, z: 3 };
draw(spot);                     // fine: the extra z is ignored
```

**Data from outside isn't checked.** `const user: User = await res.json()` is only a promise you're making. If the server sends something else, TypeScript won't know.

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "What does email?: string mean?", answer: "It may be missing. If it's there, it's text." },
    { ask: "Why is unknown better than any?", answer: "unknown makes you check before using it. any turns checking off." },
    { ask: "You have string | number. How do you safely use toUpperCase?", answer: "Check first: if (typeof x === \"string\"). Inside, TypeScript knows it's a string." },
    { ask: "What's the T in first<T>?", answer: "A blank for a type. TypeScript fills it in from what you pass." },
    { ask: "Does TypeScript check data from an API while the app runs?", answer: "No. Types are gone by then, so check the data yourself." },
  ]}
/>

## Extra Details

<details>
<summary>Settings: tsconfig.json</summary>

`npx tsc --init` makes one with good defaults. A small one for an app built with Vite or similar:

```json
{
  "compilerOptions": {
    "target": "es2022",
    "module": "esnext",
    "moduleResolution": "bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "skipLibCheck": true,
    "noEmit": true
  }
}
```

- **`strict`** turns on all the important checks. It's on by default since TypeScript 6.
- **`noUncheckedIndexedAccess`** reminds you that `list[0]` might not exist.
- **`noEmit`** means "only check". Another tool builds the files.
- **Upgrading from TypeScript 5?** Version 6 stopped including installed type packages by itself, so Node projects may need `"types": ["node"]`.

</details>

<details>
<summary>Classes</summary>

```ts
interface Shape {
  area(): number;
}

class Circle implements Shape {
  constructor(private radius: number) {}   // makes and fills this.radius
  area(): number {
    return Math.PI * this.radius ** 2;
  }
}

abstract class Job {
  abstract work(): void;                   // each child must write this
  run(): void { this.work(); }             // shared by all
}
```

| Word | Who can use it |
|---|---|
| `public` | Everyone. The default |
| `protected` | This class and its children |
| `private` | This class only. Checked by TypeScript, not while running (`#name` is) |

</details>

<details>
<summary>Enums, and why many people skip them</summary>

```ts
enum Status { Active = "ACTIVE", Inactive = "INACTIVE" }

type Status2 = "ACTIVE" | "INACTIVE";   // simpler, and adds nothing to your code
```

Without values, an enum counts from 0. Enums also leave code behind, unlike every other type here, so tools that only strip types can't handle them.

</details>

<details>
<summary>Importing types</summary>

```ts
import type { User } from "./types";
import { getUser, type Admin } from "./types";   // both kinds
export type { User };
```

`import type` disappears completely from the finished code.

</details>

<details>
<summary>Lists and tuples in more detail</summary>

```ts
let a: Array<number> = [1, 2];                  // the same as number[]
let b: readonly number[] = [1, 2];              // no push, no changes
let c: [string, number?] = ["age"];             // the second is optional
let d: [name: string, age: number] = ["Al", 30]; // names, only to help you read it
```

</details>

<details>
<summary>Advanced types you'll see in libraries</summary>

```ts
// go through every property
type AllOptional<T> = { [K in keyof T]?: T[K] };

// an if for types
type IsText<T> = T extends string ? true : false;

// build words
type Handler = `on${Capitalize<"click" | "hover">}`;   // "onClick" | "onHover"
```

</details>
