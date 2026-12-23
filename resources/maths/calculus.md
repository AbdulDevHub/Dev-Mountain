---
id: calculus
title: "Calculus: How Fast, and How Much"
sidebar_label: Calculus
description: "Derivatives, integrals and series in plain words, with the rules you actually use and a quick look at more than one variable."
tags: [maths, calculus, derivatives, integrals, series]
---

import { Choose, Compare, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

A car has two dials. The **speedometer** says how fast you're going right now. The **odometer** says how far you've come. Calculus is how you get from one to the other.

<Compare
  caption="They undo each other. That's the fundamental theorem of calculus."
  items={[
    { level: "good", title: "Derivative", text: "Distance to speed", note: "How fast is it changing? The slope." },
    { level: "good", title: "Integral", text: "Speed to distance", note: "How much in total? The area underneath." },
  ]}
/>

## If You Only Remember Five Things

1. **A derivative is a slope.** Positive means going up, zero means flat.
2. **An integral is a running total:** lots of thin slices added up.
3. **At a highest or lowest point inside the range, a smooth curve is flat.** So set the derivative to 0.
4. **Chain rule:** outside first, then multiply by the inside's derivative.
5. **A series** adds up endlessly many numbers, and can still reach a normal total.

## 1. Limits: Getting Closer

A **limit** is the value you're heading towards, even if you never land on it. `sin(x) / x` has no value at `x = 0`, but it gets as close to 1 as you like.

**Stuck with 0/0 or ∞/∞?** Use **L'Hôpital's rule**: take the derivative of the top and of the bottom separately, then try again.

A function is **continuous** if you can draw it without lifting the pen.

## 2. Derivatives

Zoom in on a smooth curve far enough and it looks like a straight line. The slope of that line is the derivative.

| Function | Derivative |
|---|---|
| `xⁿ` | `n xⁿ⁻¹` |
| `eˣ` | `eˣ` (it's its own slope) |
| `ln x` | `1/x` |
| `sin x` | `cos x` |
| `cos x` | `-sin x` |

| Rule | How | Example |
|---|---|---|
| **Product** | `(fg)' = f'g + fg'` | `(x sin x)' = sin x + x cos x` |
| **Quotient** | `(f/g)' = (f'g - fg') / g²` | `(x / eˣ)' = (1 - x) / eˣ` |
| **Chain** | `f(g(x))' = f'(g(x)) · g'(x)` | `(sin(x²))' = cos(x²) · 2x` |

You can check any answer with a tiny step:

```python
from math import sin, cos

def slope(f, x, h=1e-6):
    return (f(x + h) - f(x - h)) / (2 * h)

round(slope(lambda x: sin(x**2), 1.0), 4), round(cos(1) * 2, 4)  # (1.0806, 1.0806)
```

### Finding the Best Value

<Flow
  caption="The biggest box, the lowest cost, the shortest path: always these steps."
  steps={[
    { title: "Write it as one formula", note: "With one variable" },
    { title: "Derivative = 0", note: "Find the flat spots" },
    { title: "Check the ends too", note: "The best may be at the edge" },
    { title: "Compare" },
  ]}
/>

The **second derivative** tells you the bend: positive is a smile (a lowest point), negative is a frown (a highest point).

This is also how [neural networks](../machine-learning/neural-networks.md) learn: they walk downhill along the slope.

## 3. Integrals

Cut the area into thin strips, add them up, and make them thinner and thinner. In practice you go backwards from a derivative: `∫ 2x dx = x² + C`. The `C` is there because a constant disappears when you take a derivative.

To get the area from `a` to `b`, work it out at `b` and take away the value at `a`.

<Choose
  caption="Which trick? Try them in this order."
  rows={[
    { when: "It's in the table", pick: "Just read it backwards" },
    { when: "You see something next to its own derivative", pick: "Substitution", why: "The chain rule, backwards: 2x cos(x²)" },
    { when: "Two different kinds multiplied", pick: "By parts", why: "The product rule, backwards: x eˣ" },
    { when: "A fraction of polynomials", pick: "Partial fractions", why: "Split it into simple ones" },
    { when: "A root such as √(1 - x²)", pick: "Trig substitution", why: "Let x = sin θ" },
  ]}
/>

**By parts:** `∫ u dv = uv - ∫ v du`. Choose `u` as the part that gets simpler.

**Improper integrals** go on forever, or hit a spike. Use a limit. `∫ 1/x² dx` from 1 to ∞ is 1. `∫ 1/x dx` from 1 to ∞ never settles.

**What are they good for?** Area between curves (top minus bottom), volume of a spun shape (add up thin discs, `π r²`), averages, and [probability](./probability.md).

## 4. Series

Walk half the way to a wall, then half of what's left, and so on: `1/2 + 1/4 + 1/8 + ... = 1`. Endless steps, normal total. It **converges**. If the total never settles, it **diverges**.

| Test | Says |
|---|---|
| **Do the terms go to 0?** | If not, it diverges. If they do, you still don't know. |
| **Geometric:** `a + ar + ar² + ...` | Adds up to `a / (1 - r)` if `r` is between -1 and 1 |
| **p-series:** `1/nᵖ` | Converges only if `p` is more than 1 |
| **Comparison** | Smaller than one that converges? Then it converges too (positive terms). |
| **Ratio:** next term ÷ this term | Limit below 1 converges, above 1 diverges, exactly 1 says nothing |
| **Alternating:** + - + - | Converges if the sizes shrink steadily to 0 |

**The famous trap:** `1 + 1/2 + 1/3 + 1/4 + ...` grows forever, although its terms go to 0.

**Taylor series:** turn a hard function into a long polynomial. `eˣ = 1 + x + x²/2! + x³/3! + ...`

```python
from math import factorial
round(sum(1 / factorial(n) for n in range(10)), 5)  # 2.71828
```

## 5. More Than One Variable

Now you're standing on a hillside: height depends on both east and north.

| Idea | On the hill |
|---|---|
| **Partial derivative** | The slope if you walk only east (hold the rest still) |
| **Gradient** `∇f` | An arrow pointing straight uphill, longer when it's steeper |
| **Critical point** | Flat in every direction: a peak, a valley or a **saddle** (a mountain pass) |
| **Lagrange multipliers** | The highest point along a fixed path |
| **Double integral** | The volume under the hillside |

<details>
<summary>The formulas</summary>

- **Slope in direction `u`** (length 1): `∇f · u`.
- **Peak, valley or saddle:** `D = fxx · fyy - fxy²`. If `D` is negative, it's a saddle. If positive, `fxx > 0` means a valley and `fxx < 0` a peak. If `D = 0`, you can't tell.
- **Lagrange:** to find the best `f` while `g = c`, solve `∇f = λ ∇g` together with `g = c`.
- **Double integrals:** do the inside one first, treating the other variable as a number. You can often swap the order to make it easier, but redraw the region to get the new limits.
- **Polar coordinates,** for circles: `x = r cos θ`, `y = r sin θ`, and `dA = r dr dθ`. Don't forget the extra `r`.
- **Changing variables:** multiply by the size of the **Jacobian** determinant, which says how much the area was stretched.
- **Green's theorem:** going round the edge of a region gives the same as adding something up inside it.

</details>

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "What does a derivative tell you?", answer: "How fast something is changing right now: the slope." },
    { ask: "What is the derivative of sin(x²)?", answer: "cos(x²) times 2x, by the chain rule." },
    { ask: "How do you find the largest value on an interval?", answer: "Find where the derivative is 0 or missing, then compare those points and the two ends." },
    { ask: "If the terms of a series go to 0, does it converge?", answer: "Not always. 1 + 1/2 + 1/3 + ... grows forever." },
    { ask: "What does the gradient point at?", answer: "Straight uphill, the steepest way." },
  ]}
/>
