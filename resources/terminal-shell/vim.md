---
title: Learn Vim
sidebar_label: Learn Vim
description: Learn Vim from scratch with a cheatsheet of the core modes, motions and edits, plus a 5-video path from a 100-second overview to a full beginner course.
tags: [vim, neovim, editor, terminal, keyboard, cheatsheet]
---

Vim is a keyboard-driven text editor that ships with almost every Linux and macOS machine. Learning its **motions** (the keys for moving and editing) pays off even if you never leave VS Code or JetBrains, because both have Vim modes.

:::tip Related
See [Linux](./linux.md) and [Terminal Commands](./terminal-commands.md) for the shell around it.
:::

## Videos

Watch them in this order: start with a quick overview, then learn the motions, then take a full course.

### 1. Overview

- [Vim in 100 Seconds](https://www.youtube.com/watch?v=-txKSRn0qeA) (Fireship): what Vim is and why people use it.

### 2. Motions

- [Vim Motions for Absolute Beginners](https://www.youtube.com/watch?v=lWTzqPfy1gE) (Dispatch): the first motions to learn, taught slowly.
- [Give Me 20 Minutes and I'll Make You a Vim Motions Expert](https://www.youtube.com/watch?v=z4eA2eC28qg) (DevOps Toolbox): builds the "verb + motion" habit.

### 3. Full Courses

- [Vim Tutorial for Beginners](https://www.youtube.com/watch?v=RZ4p-saaQkc) (freeCodeCamp): a long, complete beginner course.
- [VIM Essentials Course for Beginners](https://www.youtube.com/watch?v=JYNA9j8SXs4) (freeCodeCamp): another complete course that focuses on the essentials.

:::note Practice
Run `vimtutor` in a terminal for a built-in 30-minute hands-on lesson.
:::

## Cheatsheet

### Modes

| Key | Mode | What it is for |
| --- | --- | --- |
| `Esc` | Normal | Moving and running commands (the default mode) |
| `i` / `a` | Insert | Typing text before / after the cursor |
| `v` / `V` / `Ctrl+v` | Visual | Selecting characters / lines / a block |
| `:` | Command-line | Saving, quitting, search and replace |

### Saving and Quitting

```text
:w        save
:q        quit
:wq       save and quit (also :x or ZZ)
:q!       quit without saving
```

### Moving

```text
h j k l   left, down, up, right
w / b     next / previous word start
e         end of word
0 / ^ / $ start of line / first character / end of line
gg / G    top / bottom of file
42G       go to line 42
{ / }     previous / next paragraph
%         jump to the matching bracket
f<char>   jump to the next <char> on the line (; repeats)
Ctrl+d    half page down (Ctrl+u up)
```

### Editing

Most edits are **verb + motion**: `d` (delete), `c` (change), `y` (yank, i.e. copy), followed by where to act. Doubling the verb acts on the whole line.

```text
x         delete the character under the cursor
dw        delete to the next word
dd        delete the line
cw        change to the end of the word (opens Insert mode)
ciw       change the whole word under the cursor
ci"       change everything inside the quotes
yy        copy the line
p / P     paste after / before the cursor
o / O     new line below / above
u         undo
Ctrl+r    redo
.         repeat the last edit
3dd       delete 3 lines (a number repeats a command)
```

### Searching and Replacing

```text
/text           search forward (n next, N previous)
?text           search backward
*               search for the word under the cursor
:%s/old/new/g   replace every match in the file
:%s/old/new/gc  replace with a yes/no prompt for each match
```

### Vim in Other Editors

- **VS Code**: the [Vim extension](https://marketplace.visualstudio.com/items?itemName=vscodevim.vim).
- **JetBrains IDEs**: the [IdeaVim plugin](https://plugins.jetbrains.com/plugin/164-ideavim).
- **Neovim**: a modern fork of Vim with Lua config. See [neovim.io](https://neovim.io).
