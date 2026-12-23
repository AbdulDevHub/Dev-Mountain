---
id: logic-and-proofs-in-ai
title: "Logic: Facts a Computer Can Reason With"
sidebar_label: Logic and Reasoning
description: "Write facts and rules so a computer can draw conclusions: and, or, not, for all, there exists, and proof by contradiction."
tags: [ai, logic, first-order-logic, knowledge-representation]
---

import { Choose, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

All birds have wings. Tweety is a bird. So Tweety has wings. You did that without being told about Tweety's wings.

**Logic** is a way to write facts and rules so exactly that a computer can take the same step, and be certain it's right.

## If You Only Remember Five Things

1. **∀ means "for all". ∃ means "there is at least one".**
2. **"All A are B" uses →. "Some A is B" uses ∧ (and).** Mixing these up is the most common mistake.
3. **"If A then B" is only false when A is true and B is false.**
4. **To prove something, pretend it's false** and show that this makes no sense.
5. **Order matters:** "everyone loves someone" isn't "someone is loved by everyone".

## 1. The Symbols

| Symbol | Say | True when |
|---|---|---|
| `¬A` | not A | A is false |
| `A ∧ B` | A and B | Both are true |
| `A ∨ B` | A or B | At least one is true (maybe both) |
| `A → B` | if A then B | A is false, or B is true |
| `∀x` | for every x | It holds for all of them |
| `∃x` | there is an x | It holds for at least one |

**Why is "if A then B" true when A is false?** "If it rains, I'll bring an umbrella." On a sunny day, I haven't broken my promise, whatever I carry.

## 2. Turning English Into Logic

| English | Logic |
|---|---|
| All cats sleep | `∀x (Cat(x) → Sleeps(x))` |
| Some cat sleeps | `∃x (Cat(x) ∧ Sleeps(x))` |
| No cat barks | `∀x (Cat(x) → ¬Barks(x))` |
| Everyone loves someone | `∀x ∃y Loves(x, y)` |
| Someone is loved by everyone | `∃y ∀x Loves(x, y)` |
| Only members may enter | `∀x (Enters(x) → Member(x))` |

**What goes wrong if you swap them?**

- `∀x (Cat(x) ∧ Sleeps(x))` says *everything in the world* is a sleeping cat.
- `∃x (Cat(x) → Sleeps(x))` is true as soon as one thing isn't a cat. It says almost nothing.

**Flipping a "not":** "not everyone passed" means "someone didn't pass". In logic, `¬∀x P(x)` is the same as `∃x ¬P(x)`. The *not* moves in, and the symbol flips.

## 3. Proof by Contradiction

The computer's favourite method is **resolution**. Take two facts where one says A and the other says not A. Cancel them, and keep the rest.

> "It's raining **or** it's sunny." "It's **not** raining." So: "It's sunny."

<Flow
  caption="To prove Tweety has wings, assume it doesn't, and watch that fall apart."
  steps={[
    { title: "Write the facts", note: "¬Bird(x) ∨ Wings(x). Bird(Tweety)." },
    { title: "Add the opposite", note: "¬Wings(Tweety)" },
    { title: "Cancel", note: "Leaves ¬Bird(Tweety)" },
    { title: "Cancel again", note: "Nothing is left: a contradiction" },
    { title: "So it was true", note: "Tweety has wings" },
  ]}
/>

Matching the `x` in a rule to "Tweety" is called **unification**.

<details>
<summary>Getting facts ready (clause form)</summary>

Resolution needs every fact written as a list of "or"s. For each one:

1. Replace `A → B` with `¬A ∨ B`.
2. Move every *not* inwards until it sits on a single fact.
3. Give each `∀` and `∃` its own letter.
4. **Name the unnamed.** "There is a king" becomes "call him K". If it depends on someone, as in "everyone has a mother", use `mother(x)`. This is **Skolemization**.
5. Drop the `∀`s. Everything left is "for all".
6. Rearrange into groups of "or" joined by "and", and split at each "and".

**The usual slip in step 4:** using one fixed name when it should depend on x. That would give everyone the same mother.

</details>

## 4. Useful Words

| Word | Meaning |
|---|---|
| **Knowledge base** | All the facts and rules you've written down |
| **Model** | One imaginary world where all of them are true |
| **Entails** | The conclusion holds in *every* such world |
| **Sound** | It never proves something false |
| **Complete** | It can prove everything that follows |
| **Satisfiable** | There's at least one world where it's all true |

Resolution is sound, and complete for proof by contradiction: if something follows, assuming the opposite always leads to a clash. But if something *doesn't* follow, the search may never end. Nothing can fix that in general, for the same reason as the [halting problem](../cs-theory/computability.md).

## 5. Where It's Used

<Choose
  caption="Logic is certain but brittle: one wrong fact spoils everything."
  rows={[
    { when: "The rules are exact and must be followed", pick: "Logic", why: "Checking chips and programs, type systems, access rules" },
    { when: "Things are only probably true", pick: "Probability", why: "See Reasoning With Uncertainty" },
    { when: "I can't write the rules down", pick: "Machine learning" },
  ]}
/>

**Read next:** [Reasoning With Uncertainty](./reasoning-with-uncertainty.md).

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "How do you write 'all cats sleep' and 'some cat sleeps'?", answer: "For all x, Cat(x) → Sleeps(x). There is an x with Cat(x) ∧ Sleeps(x)." },
    { ask: "When is 'if A then B' false?", answer: "Only when A is true and B is false." },
    { ask: "What's the opposite of 'everyone passed'?", answer: "At least one person didn't pass." },
    { ask: "How does proof by contradiction work?", answer: "Assume the opposite, and show it clashes with the facts." },
    { ask: "Why does the order of 'for all' and 'there is' matter?", answer: "'Everyone loves someone' allows a different person each time. 'Someone is loved by everyone' needs a single person." },
  ]}
/>
