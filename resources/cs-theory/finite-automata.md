---
id: finite-automata
title: "Finite Automata: Machines With No Memory"
sidebar_label: Finite Automata
description: "The simplest computers: state machines that say yes or no to a piece of text, how they relate to regex, and what they can't do."
tags: [theory, automata, regex, state-machines]
---

import { Choose, Nodes, Tiers } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

A **finite automaton** is the simplest useful computer. It reads text one letter at a time, and all it remembers is **which state it's in**. At the end it says yes or no.

A turnstile is one. It's either *locked* or *unlocked*, a coin unlocks it, and a push locks it again. It has no idea how many people went through.

<Nodes
  caption="Says yes when there's an even number of 1s. Each 1 moves you to the other state, and each 0 leaves you where you are."
  width={420}
  height={110}
  nodes={[
    { id: "even", x: 110, y: 55, label: "even (yes)", on: true },
    { id: "odd", x: 310, y: 55, label: "odd (no)" },
  ]}
  edges={[["even", "odd"]]}
/>

## If You Only Remember Four Things

1. **It has a fixed number of states and nothing else,** so it can't count without a limit.
2. **Regex and finite automata can do exactly the same things,** and each can be turned into the other.
3. **Each state should mean something,** so say it in words before you draw any arrows.
4. **If you need to count or match brackets, you need a stronger machine.**

## 1. The Parts

<div className="lead">

You need states, arrows between them, a place to start, and the states that count as a yes.

</div>

| Part | Turnstile |
|---|---|
| **States** | Locked, unlocked |
| **Alphabet** (what it reads) | Coin, push |
| **Arrows** | From this state, on this input, go there |
| **Start state** | Locked |
| **Accepting states** (say yes) | Whichever you choose |

The set of all texts it says yes to is called its **language**. Here is the even-ones machine from the picture above:

```python
def accepts(text, arrows, start, good):
    state = start
    for letter in text:
        state = arrows[state, letter]
    return state in good

even_ones = {("even", "0"): "even", ("even", "1"): "odd",
             ("odd", "0"): "odd", ("odd", "1"): "even"}
accepts("10110", even_ones, "even", {"even"})  # False
```

**To design one,** ask "what's the least I need to remember about the text so far?". Each possible answer is a state. For "ends in 01" there are three: *nothing useful yet*, *just saw 0* and *just saw 01*.

## 2. DFA and NFA

<div className="lead">

A DFA always knows its next step. An NFA may have several choices, but it can't do anything a DFA can't.

</div>

<div className="stack">

| | Arrows for each letter | Says yes when |
|---|---|---|
| **DFA** (deterministic) | Exactly one, so you always know where to go | It ends in an accepting state |
| **NFA** (nondeterministic) | Several, or none. It may also move without reading anything (an **ε** move, "epsilon") | **Any** route works |

</div>


NFAs are easier to draw, and DFAs are easier to run. To turn an NFA into a DFA, keep track of *all the states you could be in*, and make each such group one DFA state. The catch is that `n` states can turn into `2ⁿ`.

## 3. The Same Thing as Regex

<div className="lead">

Every regex is a small machine, and every machine can be written as a regex. The languages they describe are called **regular**.

</div>

| Regex | Machine |
|---|---|
| `ab` | One machine after the other |
| `a\|b` | Split, and try both |
| `a*` | A loop back to the start |

In theory books `+` means "or", and `ε` means "empty text". For everyday regex, see the [Regex Cheatsheet](../cs-concepts/regex-cheatsheet.md).

If you combine two regular languages with *and*, *or* or *not*, the result is still regular.

:::note
The regex in Python or JavaScript has extras, such as backreferences, that go beyond this. Their engines also work by trying one route and backing up, which is why some patterns, such as `(a+)+b`, can become extremely slow.
:::

## 4. What They Can't Do

<div className="lead">

They can't count without a limit, so they can't check that brackets match.

</div>

Try "some a's, then the *same number* of b's", such as `ab`, `aabb` or `aaabbb`. You'd have to remember how many a's you saw, and there's no limit to that. With 10 states, you'd eventually lose track.

**The proof (called the pumping lemma)** goes like this. If a text has at least as many letters as there are states, the machine must visit some state twice, so there's a loop. You could go round that loop again, and it would still say yes. For `aaa...bbb...`, going round once more adds a's but no b's, so it would accept something wrong.

<Tiers
  caption="Each machine can do everything above it, and more."
  tiers={[
    { range: "Finite automaton", title: "States only", note: "Regex, turnstiles, simple game characters", level: "good" },
    { range: "Pushdown automaton", title: "Plus a stack", note: "Matching brackets, the grammar of most languages", level: "ok" },
    { range: "Turing machine", title: "Plus endless paper", note: "Everything a computer can do", level: "warn" },
  ]}
/>

That's why you **can't parse HTML with regex**, because tags inside tags need a stack.

## 5. You Already Use Them

<div className="lead">

If you have several true/false flags that depend on each other, draw the states instead.

</div>

<Choose
  caption="What could you draw this way?"
  rows={[
    { when: "Loading data on a page", pick: "idle, loading, done, failed", why: "Never 'loading' and 'failed' at once" },
    { when: "An order", pick: "placed, paid, shipped, delivered", why: "You can't ship before it's paid" },
    { when: "A game character", pick: "idle, running, jumping", why: "Each has its own animation" },
  ]}
/>

**Read next:** [Computability](./computability.md), about what no computer can do.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What does a finite automaton remember?", answer: "Only which state it's in, so it can't count without a limit." },
    { ask: "When does an NFA say yes?", answer: "When at least one possible route ends in an accepting state." },
    { ask: "Which is more powerful, regex or a DFA?", answer: "Neither. They accept exactly the same languages." },
    { ask: "Why can't one check for matching brackets?", answer: "It would have to count without a limit, and it only has a fixed number of states." },
    { ask: "How do you start designing one?", answer: "Ask what's the least you need to remember about the text so far. Each answer is a state." },
  ]}
/>
