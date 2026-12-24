---
title: Learn Vim
sidebar_label: Learn Vim
description: Vim in plain words - how to get out, how modes work, and a moving picture that shows what each edit does, plus five videos in order.
tags: [vim, neovim, editor, terminal, keyboard, cheatsheet]
---

import { Choose, Compare } from "@site/src/components/Diagrams"
import { VimFilm } from "@site/src/components/CodeFilms"
import QuickCheck from "@site/src/components/QuickCheck"

Vim is a text editor you control entirely from the keyboard. It's on almost every Linux and Mac computer, so you'll meet it sooner or later.

**Stuck in it right now?** Press `Esc`, type `:q!` and press `Enter`. That leaves without saving.

<Compare
  items={[
    { title: "Normal Mode", text: "Keys are commands: d deletes, u undoes", note: "Where you start. Press Esc to come back here", level: "good" },
    { title: "Insert Mode", text: "Keys type letters, like any other editor", note: "Press i to get here", level: "ok" },
  ]}
  caption="The one idea that makes Vim confusing: the same key does different things"
/>

## If You Only Remember Five Things

1. **`Esc` takes you back** to Normal mode. If in doubt, press it.
2. **`i` starts typing.**
3. **`:wq` saves and quits. `:q!` quits without saving.**
4. **`u` undoes.**
5. **Edits are little sentences:** a verb, then what to do it to. `d` + `w` is "delete to the next word".

## 1. Edits Are Sentences

<div className="lead">

Say what to do, then what to do it to. Once you know a few verbs and a few targets, you can join any two.

</div>

<VimFilm />

| Verb | What it does |
| --- | --- |
| `d` | Delete, and keep it for pasting |
| `c` | Delete, then start typing |
| `y` | Copy |

| Target | What it covers |
| --- | --- |
| `w` | To the start of the next word (`cw` stops at the end of this one) |
| `iw` | The whole word you're on |
| `i"` | Everything inside the quotes |
| `$` | To the end of the line |

- **`i` means "inside".** `ci"` is "change inside the quotes". It works with `(`, `[`, `{` and `'` too.
- **Double the verb for the whole line:** `dd`, `cc`, `yy`.
- **A number repeats it:** `3dd` deletes three lines.
- **`.` does your last edit again.**

`y` is short for **yank**, Vim's word for copy.

## 2. Moving Around

<div className="lead">

You move with letters, so your hands stay in one place. The arrow keys work too.

</div>

| Keys | Where you go |
| --- | --- |
| `h` `j` `k` `l` | Left, down, up, right |
| `w` and `b` | Next word, and back a word |
| `0` and `$` | Start and end of the line |
| `gg` and `G` | Top and bottom of the file |
| `42G` | Line 42 |
| `Ctrl+d` and `Ctrl+u` | Half a page down, and up |

<details>
<summary>More Ways to Move</summary>

```text
e         end of the word
^         first letter on the line
{ / }     previous / next paragraph
%         the matching bracket
fx        the next x on this line (; for the one after)
```

</details>

## 3. More Edits

<div className="lead">

Small fixes take a key or two, and `u` takes back any of them.

</div>

| Key | What it does |
| --- | --- |
| `x` | Delete one letter |
| `p` and `P` | Paste after, and before, the cursor |
| `o` and `O` | Start a new line below, and above |
| `a` | Type after the cursor (`i` types before it) |
| `u` | Undo |
| `Ctrl+r` | Redo |

**Prefer to select first?** Press `v` for letters, `V` for whole lines or `Ctrl+v` for a block. Move to stretch the selection, then press `d`, `c` or `y`.

**Saving:** `:w` saves and stays, `:q` quits if there's nothing to save, and `:wq` does both.

## 4. Find and Replace

<div className="lead">

Type `/` and a word to find it. To replace it everywhere, use `:%s/old/new/g`.

</div>

```text
/word           find it (n for next, N for previous)
*               find the word under the cursor
:%s/old/new/g   replace every one in the file
:%s/old/new/gc  the same, but ask each time
```

In that last one, `%` is the whole file, `s` is swap, `g` is every match on the line and `c` is check with me.

## 5. When It Goes Wrong

<div className="lead">

Most surprises in Vim come from being in the other mode, so press `Esc` first.

</div>

<Choose
  rows={[
    { when: "Typing does strange things", pick: "Press Esc, then u to undo", why: "You were in Normal mode" },
    { when: "The screen froze", pick: "Press Ctrl+q", why: "Ctrl+s pauses some terminals" },
    { when: "It says recording @q", pick: "Press q", why: "You started recording a macro" },
    { when: "It won't let me quit", pick: ":wq to save, :q! to throw away" },
    { when: "Git opened Vim for a message", pick: "i, type the message, Esc, :wq" },
  ]}
  caption="What happened?"
/>

## Quick Check

<QuickCheck
  questions={[
    { ask: "You type and the text jumps around instead. What do you press?", answer: "Esc, then u until it's back to normal. Then press i to type." },
    { ask: "How do you change the words between two quotes?", answer: "Put the cursor inside them and press ci\u0022. The old words go, and you can type." },
    { ask: "What does 2dd do?", answer: "Deletes two lines. You can paste them back with p." },
    { ask: "How do you leave without saving?", answer: "Esc, then :q! and Enter." },
  ]}
/>

## Practise and Watch

<div className="lead">

Vim gets into your fingers by doing, not by reading, so start with the lesson built into it.

</div>

Run `vimtutor` in a terminal for a 30-minute lesson you do by hand. Then watch these in order:

1. [Vim in 100 Seconds](https://www.youtube.com/watch?v=-txKSRn0qeA) (Fireship): what it is and why people like it.
2. [Vim Motions for Absolute Beginners](https://www.youtube.com/watch?v=lWTzqPfy1gE) (Dispatch): the first keys, taught slowly.
3. [Give Me 20 Minutes and I'll Make You a Vim Motions Expert](https://www.youtube.com/watch?v=z4eA2eC28qg) (DevOps Toolbox): the "verb + target" habit.
4. [Vim Tutorial for Beginners](https://www.youtube.com/watch?v=RZ4p-saaQkc) (freeCodeCamp): a long, full course.
5. [VIM Essentials Course for Beginners](https://www.youtube.com/watch?v=JYNA9j8SXs4) (freeCodeCamp): another full course.

**You can use these keys elsewhere:** [VS Code](https://marketplace.visualstudio.com/items?itemName=vscodevim.vim) and [JetBrains](https://plugins.jetbrains.com/plugin/164-ideavim) have Vim add-ons, and [Neovim](https://neovim.io) is a modern version of Vim.
