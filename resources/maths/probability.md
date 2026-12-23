---
id: probability
title: "Probability: Reasoning About Chance"
sidebar_label: Probability
description: "Conditional probability, Bayes, averages and spread, the common distributions, and why the bell curve is everywhere."
tags: [maths, probability, statistics, distributions, bayes]
---

import { Bars, Choose } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Probability says how sure to be, from 0 (never) to 1 (always). You can't know the next coin flip. But you can be nearly certain that a million flips will be about half heads.

## If You Only Remember Five Things

1. **"And" for independent things: multiply. "Or" for things that can't both happen: add.**
2. **For "at least one", work out "none" and subtract it from 1.**
3. **P(A given B) isn't P(B given A).** Bayes turns one into the other.
4. **Mean is the centre, standard deviation is the typical distance from it.**
5. **Averages of many things make a bell curve,** whatever you started with.

## 1. The Basic Rules

| Rule | Write | Example |
|---|---|---|
| **Not** | `1 - P(A)` | Not rolling a six: 5/6 |
| **Or** | `P(A) + P(B) - P(A and B)` | Take away the overlap, or you count it twice |
| **And, independent** | `P(A) · P(B)` | Two sixes: 1/36 |
| **And, in general** | `P(A) · P(B given A)` | Two aces without putting back: 4/52 · 3/51 |
| **Given** | `P(A and B) / P(B)` | Only look at the cases where B happened |

**Independent** means knowing one tells you nothing about the other. It's *not* the same as "can't both happen": if they can't both happen, knowing that one did tells you the other didn't.

### Counting

- **Order matters:** `n! / (n - k)!` ways to pick `k`. (Gold, silver, bronze.)
- **Order doesn't:** `n! / (k! (n - k)!)`. (Choose 3 friends.)

```python
from math import comb, perm, prod
comb(5, 2), perm(5, 2)  # (10, 20)
round(1 - prod((365 - i) / 365 for i in range(23)), 3)  # 0.507
```

The second line is the **birthday problem**: with only 23 people, it's more likely than not that two share a birthday.

## 2. Bayes: Turning It Round

A disease affects 1 in 100 people. The test catches 99% of cases, and wrongly flags 5% of healthy people. You test positive. How worried should you be?

Imagine 10,000 people. 100 are ill, and 99 of those test positive. 9,900 are healthy, and 495 of *those* test positive. So only 99 out of 594 positives are really ill: **about 17%**.

`P(ill given positive) = P(positive given ill) · P(ill) / P(positive)`

**Rare things stay unlikely, even after a good test.** Forgetting this is one of the most common mistakes people make. For AI that uses it, see [Reasoning With Uncertainty](../classic-ai/reasoning-with-uncertainty.md).

## 3. Random Variables

A **random variable** is a number that depends on chance, such as the total of two dice.

- **Discrete:** separate values. You can list each one's chance.
- **Continuous:** any value in a range, such as height. The chance of *exactly* 170.000... cm is 0, so you ask for ranges. The chance is the **area under the curve**.

| | Meaning | Rules |
|---|---|---|
| **Mean** `E[X]` | The long-run average | `E[X + Y] = E[X] + E[Y]`, always |
| **Variance** | Average squared distance from the mean | `Var(aX) = a² Var(X)`. Adds up only if they're uncorrelated. |
| **Standard deviation** | Square root of the variance | Back in the normal units |
| **Covariance** | Do they go up together? | 0 if independent. But 0 doesn't prove it. |
| **Correlation** | Covariance scaled to between -1 and 1 | Only sees straight-line links |

**With two variables,** the *joint* distribution is the full table. The *marginal* is the total along one side (ignore the other). The *conditional* is one row, rescaled to add up to 1.

## 4. The Common Shapes

<Choose
  caption="What are you counting?"
  rows={[
    { when: "One yes or no", pick: "Bernoulli", why: "One coin flip. Mean p." },
    { when: "How many yeses in n tries", pick: "Binomial", why: "Heads in 10 flips. Mean np." },
    { when: "Tries until the first yes", pick: "Geometric", why: "Rolls until a six. Mean 1/p." },
    { when: "How many in a stretch of time", pick: "Poisson", why: "Calls in an hour. Mean and variance are both λ." },
    { when: "How long until the next one", pick: "Exponential", why: "Minutes until a call. Mean 1/λ." },
    { when: "Every value equally likely", pick: "Uniform", why: "A spinner" },
    { when: "Many small effects added up", pick: "Normal", why: "Heights, measuring errors" },
  ]}
/>

**The normal distribution** is the bell curve.

<Bars
  caption="How much falls within 1, 2 and 3 standard deviations of the mean."
  bars={[
    { label: "Within 1", value: 68, display: "68%" },
    { label: "Within 2", value: 95, display: "95%" },
    { label: "Within 3", value: 99.7, display: "99.7%" },
  ]}
/>

**z-score:** `(value - mean) / standard deviation`. It says how many steps from the middle you are, so you can compare a maths mark with a height.

<details>
<summary>More distributions, and moment generating functions</summary>

| Name | What it is |
|---|---|
| **Negative binomial** | Tries until the r-th yes |
| **Hypergeometric** | Like the binomial, but without putting things back |
| **Gamma** | Waiting time until the k-th event |
| **Beta** | A chance that is itself uncertain, between 0 and 1 |
| **Chi-square** | Squared standard normals added up |
| **Student's t** | Like a normal with fatter tails, for small samples |

The **moment generating function**, `M(t) = E[e^(tX)]`, packs up a whole distribution. Its first derivative at 0 is the mean, and its second is `E[X²]`. If two variables have the same one (near 0), they have the same distribution. For a sum of independent variables, multiply them.

</details>

## 5. Why Big Samples Are Calm

- **Law of large numbers:** the more you collect, the closer your average gets to the true mean.
- **Central limit theorem:** averages of many independent values form a bell curve, even if the values themselves don't. (They need a finite variance.)

The spread of an average is `standard deviation / √n`. So to be **twice** as precise, you need **four times** the data.

```python
import random
from statistics import mean, stdev
random.seed(1)
averages = [mean(random.randint(1, 6) for _ in range(100)) for _ in range(5000)]
round(mean(averages), 1), round(stdev(averages), 2)  # (3.5, 0.17)
```

One die is flat: every face is equally likely. Yet averages of 100 rolls pile up around 3.5 in a bell shape.

**The gambler's mistake:** after five heads, tails isn't "due". The coin has no memory. Large numbers drown out a streak, they don't correct it.

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "What's the chance of at least one six in four rolls?", answer: "1 minus the chance of none: 1 - (5/6)⁴, about 52%." },
    { ask: "Why can a positive result still mean you're probably healthy?", answer: "If the disease is rare, the few false alarms among many healthy people outnumber the real cases." },
    { ask: "Which distribution counts calls in an hour?", answer: "Poisson." },
    { ask: "What does the central limit theorem say?", answer: "Averages of many independent values form a bell curve, whatever the values look like." },
    { ask: "How much more data do you need to be twice as precise?", answer: "Four times as much." },
  ]}
/>
