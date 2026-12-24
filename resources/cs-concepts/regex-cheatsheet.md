---
id: regex-cheatsheet
title: Regex (JavaScript)
description: Regular expressions in plain words, with a symbol-by-symbol picture, ready-made patterns to copy, and the JavaScript traps to avoid.
tags: [javascript, regex, cheatsheet]
---

import { Flow, Choose, Compare } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"
import { RegexFilm } from "@site/src/components/CodeFilms"

A **regex** (regular expression) describes *what text looks like*, so you can find it without knowing exactly what it says. Think of the `*` in `*.pdf`, but far more powerful.

Just need one to copy? Go to [Patterns to Copy](#2-patterns-to-copy).

<Flow
  play
  caption="Reading /\d{4}-\d{2}/ one piece at a time. It matches 2026-07."
  steps={[
    { value: "\\d", title: "Any digit" },
    { value: "{4}", title: "Four of them", note: "2026" },
    { value: "-", title: "A real dash", note: "-" },
    { value: "\\d{2}", title: "Two more digits", note: "07" },
  ]}
/>

## If You Only Remember Five Things

1. **Read it left to right, one symbol at a time.**
2. **`\d` is a digit, `\w` is a letter, digit or `_`, `\s` is a space, and `.` is anything.** A capital means the opposite, so `\D` is *not* a digit.
3. **`+` means one or more, `*` zero or more, and `?` maybe one.** They apply to whatever is just before them.
4. **`^` is the start and `$` is the end.** Use both to check the *whole* text.
5. **Test it on real text before you use it,** including text that should *not* match.

## 1. The Symbols

<div className="lead">

Each symbol answers one of three questions: which character, how many of them, and where?

</div>

| Which character? | |
|---|---|
| `.` | Anything except a new line |
| `\d` `\w` `\s` | Digit, word character, space |
| `[abc]` | a, b or c |
| `[^abc]` | Anything **except** a, b or c |
| `[a-z]` | Any small letter |

| How many? | |
|---|---|
| `+` | One or more |
| `*` | Zero or more |
| `?` | Zero or one |
| `{3}` | Exactly 3 |
| `{2,5}` | 2 to 5 |

| Where? | |
|---|---|
| `^` and `$` | Start and end |
| `\b` | Edge of a word. `/\bcat\b/` finds "cat" but not "category". |

To match a symbol itself, put `\` in front. `\.` is a real dot.

### See Them Work

<RegexFilm />

To test your own pattern, use [regex101.com](https://regex101.com/). It also explains every symbol.

## 2. Patterns to Copy

<div className="lead">

Copy one of these and change it. Two of them are only rough checks, so read the warning below them.

</div>

**Change text**

```js
str.replace(/^\s+|\s+$/g, "");  // trim (or use .trim())
str.replace(/\s+/g, " ");       // many spaces into one
str.replace(/\D/g, "");         // keep only the digits
str.replace(/<[^>]*>/g, "");    // remove HTML tags (rough)

// camelCase to kebab-case
str.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
```

**Get pieces out**

```js
str.match(/#\w+/g);     // every hashtag
str.split(/\s*,\s*/);  // split on commas, with or without spaces
```

**Check something**

```js
/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);  // email (rough)
/^https?:\/\/[^\s]+$/i.test(url);  // looks like a URL
/^-?\d+(\.\d+)?$/.test(str);      // a number: 5, -3, 2.75
```

:::danger Two of these are only rough checks
The email one catches typos, and the only real test is sending an email. Never use the HTML one to make untrusted text safe. Use a proper HTML parser.
:::

## 3. Which Method Do I Use?

<div className="lead">

Use `test` for a yes or no, `match` to get the matches, and `replaceAll` to swap them.

</div>

<Choose
  caption="The g at the end of /cat/g means 'find all, not just the first'."
  rows={[
    { when: "Is it there, yes or no?", pick: "/cat/.test(text)", why: "Leave off the g" },
    { when: "Give me all the matches", pick: "text.match(/cat/g)" },
    { when: "All the matches, with their groups", pick: "text.matchAll(/cat/g)" },
    { when: "Swap every one for something else", pick: "text.replaceAll(/cat/g, \"dog\")" },
    { when: "Cut the text at each match", pick: "text.split(/,/)" },
    { when: "Where is the first one?", pick: "text.search(/cat/)", why: "Gives -1 if there is none" },
  ]}
/>

## 4. Groups: Keeping Part of a Match

<div className="lead">

Round brackets **remember** what they matched. Give each one a name, and you can use it afterwards.

</div>

Here each part of a date gets a name:

```js
const re = /(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})/;
const m = "2026-07-16".match(re);
m.groups.year;  // "2026"
m.groups.month; // "07"
```

You can also use the names to put the parts in a new order:

```js
const parts = /(?<y>\d{4})-(?<m>\d{2})-(?<d>\d{2})/;
"2026-07-16".replace(parts, "$<d>/$<m>/$<y>");
// "16/07/2026"
```

## 5. Three Common Traps

<div className="lead">

Three traps catch people: it grabs too much, it gives a different answer the next time, or it never finishes.

</div>

### It Grabs Too Much

`+` and `*` are **greedy**, which means they take as much as they can. Add `?` after them to take as little as possible.

<Compare
  caption="Searching in <a><b>."
  items={[
    { title: "Greedy: /<.+>/", text: "<a><b>", note: "Ran to the very last >", level: "bad" },
    { title: "Lazy: /<.+?>/", text: "<a>", note: "Stopped at the first >", level: "good" },
  ]}
/>

### `test()` Works, Then Doesn't

With `g`, a saved regex remembers where it stopped and carries on from there next time.

```js
const re = /foo/g;
re.test("foo foo"); // true, lastIndex now 3
re.test("foo foo"); // true, lastIndex now 7
re.test("foo foo"); // false! It starts again from 0
```

**The fix:** leave off the `g` for yes or no checks.

### It Freezes

A repeat inside a repeat, such as `(a+)+`, can try a huge number of combinations before giving up. If other people can type the text, it can hang your server, so avoid it and limit how long the text can be.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    {
      ask: "What does \\d+ match?",
      answer: "One or more digits, such as 7 or 2026.",
    },
    {
      ask: "How do you check the whole text, not just part of it?",
      answer: "Start the pattern with ^ and end it with $.",
    },
    {
      ask: "<.+> grabs too much. How do you fix it?",
      answer: "Add a question mark: <.+?> takes as little as possible.",
    },
    {
      ask: "Why might test() work once and then fail?",
      answer: "The pattern has a g flag, so it carries on from where it stopped last time.",
    },
  ]}
/>

## Extra Details

<details>
<summary>Letters After the Pattern (flags)</summary>

| Flag | Meaning |
|---|---|
| `g` | Find all |
| `i` | Ignore capitals |
| `m` | `^` and `$` work on every line |
| `s` | `.` also matches new lines |
| `u` | Handle emoji and all languages properly |
| `y` | Only match at the exact current position |
| `d` | Also say where each group starts and ends |

</details>

<details>
<summary>Building a Pattern from a Variable</summary>

```js
const word = "hello";
const re = new RegExp(`\\b${word}\\b`, "i");
```

Inside quotes, write `\\` where you'd normally write `\`.

If the text comes from a user, make its symbols harmless first:

```js
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
new RegExp(escapeRegex(userInput));
```

Newer browsers have `RegExp.escape()` built in for this.

</details>

<details>
<summary>All the Group Types, and Looking Around</summary>

```
(abc)         capturing group, numbered $1, $2...
(?:abc)       non-capturing group, groups without creating a backreference
(?<name>abc)  named capturing group, access via match.groups.name
(?=abc)       positive lookahead, must be followed by abc, not consumed
(?!abc)       negative lookahead, must NOT be followed by abc
(?<=abc)      positive lookbehind, must be preceded by abc, not consumed
(?<!abc)      negative lookbehind, must NOT be preceded by abc
\1  \2        backreference to group 1, 2...
\k<name>      backreference to a named group
```

**Lookaround** checks what's next to a match without including it. This gets the price without the dollar sign:

```js
"Price: $42.50".match(/(?<=\$)\d+\.\d+/)[0]; // "42.50"
```

</details>

<details>
<summary>More Examples of matchAll and replace</summary>

```js
"a1 b2 c3".match(/\d/g);    // ["1", "2", "3"], flat array, no group info
[..."a1 b2 c3".matchAll(/(\w)(\d)/g)]
  .map(m => [m[1], m[2]]);  // [["a","1"], ["b","2"], ["c","3"]], full detail
```

**Replace with a function**

```js
"2026-07-16".replace(/(\d{4})-(\d{2})-(\d{2})/, (_, y, m, d) => `${d}/${m}/${y}`);
// "16/07/2026"
```

</details>

**Go deeper:** [MDN's regex guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions).
