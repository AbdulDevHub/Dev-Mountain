---
id: linear-algebra
title: "Linear Algebra: Moving Space Around"
sidebar_label: Linear Algebra
description: "Vectors, matrices, inverses, determinants and eigenvectors in plain words, with pictures and short NumPy examples."
tags: [maths, linear-algebra, matrices, vectors, eigenvalues]
---

import { Choose, Flow, Tiers } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

A **vector** is a list of numbers, or an arrow. A **matrix** is a machine that moves arrows, so it can turn, stretch, flip or squash them. Linear algebra is the study of those machines.

It runs graphics, search, recommendations and all of machine learning.

## If You Only Remember Five Things

1. **The columns of a matrix say where the basic arrows land,** and that's the whole matrix.
2. **Multiplying matrices means doing one move, then another,** so the order matters.
3. **The determinant says how much area gets stretched.** Zero means it was squashed flat and can't be undone.
4. **An eigenvector keeps its line** and only gets longer or shorter, or flips round.
5. **The dot product says how much two arrows agree.** Zero means a right angle.

## 1. Vectors

<div className="lead">

A vector is an arrow. You can add arrows, stretch them, and measure how much two of them agree.

</div>

<div className="stack">

| Do | How | Meaning |
|---|---|---|
| **Add** | `[1, 2] + [3, 1] = [4, 3]` | Walk one, then the other |
| **Scale** | `2 · [1, 2] = [2, 4]` | Twice as long |
| **Length** | `√(1² + 2²)` | Pythagoras |
| **Dot product** | `[1, 2] · [3, 1] = 3 + 2 = 5` | How much they agree |
| **Cross product** (3D) | A new arrow | At right angles to both |

</div>

Because `a · b = |a| |b| cos θ`, the dot product also gives you the angle. This is how search finds similar things: it turns each text into a vector and looks for a small angle.

## 2. Solving Equations

<div className="lead">

Tidy the equations into a staircase, and then read the answer from the bottom up.

</div>

<Flow
  play
  caption="This is called Gaussian elimination."
  steps={[
    { title: "Write it as a table", note: "One row for each equation" },
    { title: "Make zeros", note: "Swap rows, scale a row, add one to another" },
    { title: "Staircase shape", note: "Each row starts further right" },
    { title: "Read it off", note: "From the bottom up" },
  ]}
/>

```text
 x + y = 5        1  1 | 5        1  1 |  5
2x - y = 1   ->   2 -1 | 1   ->   0 -3 | -9

so y = 3, x = 2
```

<Tiers
  caption="There are only ever three results."
  tiers={[
    { range: "One answer", title: "The lines cross once", level: "good" },
    { range: "Endless answers", title: "They're the same line", note: "Some variable is free", level: "warn" },
    { range: "No answer", title: "They're parallel", note: "You reach a row that says 0 = 5", level: "bad" },
  ]}
/>

**Rank** is the number of rows that are really different: how much true information there is.

## 3. Matrices as Machines

<div className="lead">

A matrix moves arrows, and its columns tell you where the two basic arrows end up.

</div>

```python
import numpy as np

# a quarter turn to the left
turn = np.array([[0, -1],
                 [1,  0]])
(turn @ np.array([1, 0])).tolist()  # [0, 1]
```

The first column, `[0, 1]`, is where the "right" arrow lands. The second, `[-1, 0]`, is where "up" lands.

- **`AB` means B first, then A.** Turning then flipping isn't the same as flipping then turning.
- **Sizes must match:** (2 x **3**) times (**3** x 4) gives 2 x 4.
- **Transpose `Aᵀ`:** swap rows and columns.
- **Inverse `A⁻¹`:** the undo button.

To undo a 2 x 2, swap `a` and `d`, change the sign of `b` and `c`, and divide by the determinant `ad - bc`.

### When Can You Undo It?

For a square matrix, these all say the same thing:

- The determinant isn't 0.
- Every equation `Ax = b` has exactly one answer.
- Its columns are independent (none can be made from the others).
- Only the zero vector gets sent to zero.
- 0 isn't an eigenvalue.

:::tip
In code, use `np.linalg.solve(A, b)` instead of working out the inverse. It's faster and more accurate.
:::

## 4. Spaces

<div className="lead">

A **basis** is just enough arrows to reach everything, with none wasted.

</div>

<div className="stack">

| Word | Meaning | Everyday picture |
|---|---|---|
| **Span** | Everything you can reach with these arrows | All the places you can get to by going east and north |
| **Independent** | No arrow is wasted | "North-east" adds nothing if you have both |
| **Basis** | Just enough arrows, none wasted | A set of directions |
| **Dimension** | How many arrows a basis has | A floor is 2, a room is 3 |
| **Subspace** | A flat piece through zero | A line or plane through the middle |
| **Null space** | Everything that's squashed to zero | What the machine loses |

</div>

**Rank + size of the null space = number of columns.** What survives plus what's lost is what you started with.

## 5. Eigenvectors

<div className="lead">

Spin a globe, and nearly every point moves, but the line through the poles stays where it is. That line is an **eigenvector**.

</div>

In symbols, that's `Av = λv`. The number `λ` is called the **eigenvalue**, and it says how much the arrow is stretched.

**To find them,** solve `det(A - λI) = 0` for the eigenvalues, then `(A - λI)v = 0` for each one.

```python
import numpy as np
# eigh is for symmetric matrices
values, vectors = np.linalg.eigh(np.array([[2, 1], [1, 2]]))
values.round(6).tolist()  # [1.0, 3.0]
```

**Diagonalizing** makes repeated moves easy. If there are enough independent eigenvectors, then `A = P D P⁻¹`, where `D` only has numbers on its diagonal. Doing the move 100 times is then just `A¹⁰⁰ = P D¹⁰⁰ P⁻¹`.

**You've met this** in Google's first ranking of web pages, in how bridges shake, and in PCA, which boils many columns down to a few (see [Classic ML Models](../machine-learning/classic-ml-models.md)).

## 6. Right Angles Are Nice

<div className="lead">

When all your arrows are at right angles, almost every calculation gets easier.

</div>

<div className="stack">

| Word | Meaning |
|---|---|
| **Projection** | The shadow of one arrow on another: `(a · b / b · b) b` |
| **Orthonormal basis** | Arrows of length 1, all at right angles |
| **Gram-Schmidt** | How to make one. Take the arrows one by one, subtract the shadow on each earlier one, and scale to length 1 |
| **Least squares** | When there's no exact answer, take the closest one by solving `AᵀA x = Aᵀb`. That's how a line is fitted through scattered points |

</div>


<details>
<summary>Complex Numbers in a Minute</summary>

`i² = -1`. Picture `a + bi` as a point: `a` across, `b` up.

- **Add:** like vectors.
- **Multiply:** the lengths multiply and the angles add. So multiplying by `i` is a quarter turn.
- **Conjugate:** flip the sign of `b`. A number times its conjugate is `a² + b²`.
- **Polar form:** `r(cos θ + i sin θ) = r e^(iθ)`.

They turn up here because turning a flat plane (by anything except 0 or 180 degrees) leaves no arrow on its own line, so there are no real eigenvectors.

</details>

<Choose
  caption="Which tool?"
  rows={[
    { when: "Solve equations", pick: "Elimination" },
    { when: "Can it be undone?", pick: "Determinant" },
    { when: "What happens after many repeats?", pick: "Eigenvalues" },
    { when: "No exact answer", pick: "Least squares" },
    { when: "How similar are these two?", pick: "Dot product" },
  ]}
/>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What do the columns of a matrix tell you?", answer: "Where each basic arrow lands, and that tells you what it does to every other arrow." },
    { ask: "What does a determinant of 0 mean?", answer: "Space was squashed flat, so the move can't be undone." },
    { ask: "What is an eigenvector?", answer: "An arrow that stays on its own line and is only stretched or shrunk." },
    { ask: "In AB, which move happens first?", answer: "B, then A, because B is the one next to the arrow." },
    { ask: "What is a basis?", answer: "Just enough independent arrows to reach everything in the space." },
  ]}
/>
