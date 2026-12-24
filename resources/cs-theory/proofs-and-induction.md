---
id: proofs-and-induction
title: "Proofs: Being Sure It Always Works"
sidebar_label: Proofs and Induction
description: "How to prove things without fear: direct proof, contradiction, induction, and showing that a loop or a recursive function is correct."
tags: [maths, proofs, induction, correctness, discrete-maths]
---

import { Choose, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

A test shows that code works for the cases you tried. A **proof** shows that it works for **all** of them, even the infinitely many you didn't.

## If You Only Remember Five Things

1. **Write down exactly what you know and what you want.** Half of being stuck is skipping this.
2. **One example can prove something false,** but no number of examples can prove "always".
3. **Contradiction:** assume the opposite, and show that it breaks.
4. **Induction is dominoes,** where the first one falls and each one knocks over the next.
5. **For a loop, find something that's true every time round,** which is called the *invariant*.

## 1. Pick a Method

<div className="lead">

Look for a counterexample first. If you can't find one, pick the method that fits the sentence you're proving.

</div>

<Choose
  caption="Try them in this order."
  rows={[
    { when: "I suspect it's false", pick: "Find one counterexample" },
    { when: "I can go straight from A to B", pick: "Direct proof" },
    { when: "'Not B' is easier to work with than 'A'", pick: "Contrapositive", why: "Prove 'if not B, then not A'. It means the same." },
    { when: "It says something can't exist", pick: "Contradiction" },
    { when: "It's about every whole number, or something recursive", pick: "Induction" },
  ]}
/>

Here is a small example of each:

- **Direct:** the sum of two even numbers is even. Call them `2a` and `2b`. The sum is `2(a + b)`, which is 2 times a whole number.

- **Contrapositive:** if `n²` is even then `n` is even. Flip it, so you start with an odd `n`. Then `n = 2k + 1`, so `n² = 2(2k² + 2k) + 1`, which is odd.

- **Contradiction:** there's no biggest whole number. Suppose there is one, and call it `N`. Then `N + 1` is bigger, which can't be, so there isn't one.

## 2. Induction

<div className="lead">

Show that it's true for the first case, and that each case makes the next one true. Then it's true for all of them.

</div>

<Flow
  play
  caption="You only have to show two things: the base case and the step."
  steps={[
    { title: "Base case", note: "The first domino falls" },
    { title: "Assume", note: "Domino k falls" },
    { title: "Step", note: "Show that k knocks over k + 1" },
    { title: "So all of them fall" },
  ]}
/>

**For example,** prove that `1 + 2 + ... + n = n(n + 1) / 2`.

1. **Base:** for `n = 1`, the left is 1 and the right is `1 x 2 / 2 = 1`. ✓
2. **Assume** it's true for `k`.
3. **Step:** add `k + 1` to both sides. The right becomes `k(k + 1)/2 + (k + 1)`. Take out `(k + 1)`, and you get `(k + 1)(k + 2)/2`, which is the same formula for `k + 1`. ✓

**The usual mistakes** are forgetting the base case, or never using the assumption. If you didn't use it, something is wrong.

<details>
<summary>Strong Induction: Lean on All the Earlier Ones</summary>

Sometimes knowing about `k` alone isn't enough. **Strong induction** assumes *everything* up to `k`.

**Claim:** every whole number from 2 up is a product of primes. Take `n`. If it's prime, done. If not, it's `a x b` with both smaller than `n`. By the assumption, each is a product of primes, so `n` is too.

Use it whenever a problem jumps back by more than one step.

</details>

<details>
<summary>Structural Induction: For Trees and Other Nested Things</summary>

Prove it for the smallest one, then show that building a bigger one keeps it true.

**Claim:** a binary tree of height `h` has at most `2^(h+1) - 1` nodes. A single node has height 0 and `2 - 1 = 1` node. ✓ A taller tree is a root plus two smaller trees of height at most `h - 1`. That's at most `1 + 2 x (2^h - 1) = 2^(h+1) - 1`. ✓

</details>

## 3. Proving Code Is Right

<div className="lead">

For recursion, use induction. For a loop, find a sentence that's true before it starts and after every round.

</div>

### Recursive Functions

This is just induction on the size of the input:

1. The base case gives the right answer.
2. **Assume the smaller calls are right.** Show that this call then is too.
3. Every call gets smaller, so it stops.

### Loops

That sentence is called an **invariant**. In this one it's `a == count * b + left`:

```python
def divide(a, b):  # a >= 0, b > 0, whole numbers
    count, left = 0, a
    # always true here: a == count * b + left
    while left >= b:
        left -= b
        count += 1
    return count, left

divide(17, 5)  # (3, 2)
```

<div className="stack">

| Show | Here |
|---|---|
| **It's true at the start** | `a == 0 x b + a` ✓ |
| **Each round keeps it true** | `left` drops by `b`, `count` goes up by 1: they balance ✓ |
| **When it ends, you have the answer** | `a == count x b + left`, and now `left < b`. That's division. ✓ |
| **It does end** | `left` shrinks each round and never goes below 0 ✓ |

</div>

Tests can check an invariant while the code runs: put `assert a == count * b + left` inside the loop.

## 4. Toolbox: Sets, Relations and Remainders

<div className="lead">

You'll meet these words in most proofs. Open the one you need.

</div>

<details>
<summary>Sets</summary>

| Write | Means |
|---|---|
| `x ∈ A` | x is in A |
| `A ⊆ B` | Everything in A is also in B |
| `A ∪ B` | In either one |
| `A ∩ B` | In both |
| `A \ B` | In A but not in B |

- **To show `A ⊆ B`:** take any `x` in A, and show that it's in B.
- **To show `A = B`:** do that both ways.
- A set with `n` things has `2ⁿ` subsets, because each thing is either in or out.

</details>

<details>
<summary>Functions and Sizes of Infinity</summary>

- **One-to-one (injective):** different inputs give different outputs.
- **Onto (surjective):** every possible output gets hit.
- **Both (bijective):** a perfect pairing. If one exists, the two sets have the same size.

That works for infinite sets too. The even numbers pair up with all the whole numbers (`n` with `2n`), so there are equally many. The numbers between 0 and 1 *can't* be listed at all, so that infinity is bigger. The proof is called **diagonalization**: given any list, build a number that differs from the first in its first digit, from the second in its second digit, and so on. It's not on the list.

</details>

<details>
<summary>Relations</summary>

An **equivalence relation** is a way of saying "the same, for my purposes". It has three properties:

- **Reflexive:** everyone is related to themselves.
- **Symmetric:** if A is related to B, then B is related to A.
- **Transitive:** if A is related to B and B to C, then A is related to C.

It splits everything into separate groups. Example: "born in the same month" makes 12 groups.

</details>

<details>
<summary>Divisibility and Clock Arithmetic</summary>

- `a` **divides** `b` if `b = a x k` for some whole number `k`.
- `a ≡ b (mod n)` means that they leave the same remainder. On a clock, 15 is the same as 3.
- You can add and multiply remainders freely, which makes huge powers easy.

**The greatest common divisor** (Euclid, about 2,300 years old): keep replacing the pair with the smaller number and the remainder.

```python
def gcd(a, b):
    while b:
        a, b = b, a % b
    return a

gcd(48, 18)  # 6
```

</details>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "How do you prove an 'always' statement is false?", answer: "Give one counterexample. One case where it fails is enough." },
    { ask: "What are the two parts of induction?", answer: "The base case, and the step from k to k + 1." },
    { ask: "What's the contrapositive of 'if A then B'?", answer: "If not B, then not A. It means exactly the same." },
    { ask: "What is a loop invariant?", answer: "Something that's true before the loop and after every round. When the loop ends, it gives you the answer." },
    { ask: "What else must you show about a loop?", answer: "That it ends. Usually something shrinks each round and can't go below 0." },
  ]}
/>
