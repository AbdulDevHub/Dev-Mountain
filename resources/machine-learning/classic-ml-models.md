---
id: classic-ml-models
title: "Classic Models: From Nearest Neighbours to PCA"
sidebar_label: Classic Models
description: "The models that came before deep learning and still win on tables of data: neighbours, trees, linear models, Naive Bayes, k-means and PCA."
tags: [machine-learning, classification, regression, clustering]
---

import { Choose, Flow, Nodes } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

For photos and language, use [neural networks](./neural-networks.md). For a table of rows and columns, these older models are often just as good, train in seconds, and are easier to explain.

New to this? Read [Machine Learning Basics](./machine-learning-basics.md) first.

<Choose
  caption="Where to start."
  rows={[
    { when: "Predict a number", pick: "Linear regression" },
    { when: "Predict yes or no", pick: "Logistic regression" },
    { when: "I want the best score on a table", pick: "Random forest or boosted trees" },
    { when: "I must explain every decision", pick: "One small decision tree" },
    { when: "Sort text, with little data", pick: "Naive Bayes" },
    { when: "Find groups, with no answers given", pick: "k-means" },
    { when: "Too many columns", pick: "PCA" },
  ]}
/>

## If You Only Remember Five Things

1. **Nearest neighbours:** you're probably like the people near you.
2. **Trees:** a game of twenty questions. **Forests:** many trees voting.
3. **Linear models:** multiply each fact by how much it matters, and add up.
4. **k-means:** find the centres of the crowds.
5. **Put features on the same scale** for everything except trees and Naive Bayes.

## 1. Nearest Neighbours (k-NN)

To guess about something new, find the `k` most similar examples and copy their most common answer. There's no training at all: it just keeps the data.

```python
from collections import Counter
from math import dist

def knn(examples, new, k=3):                      # examples are (point, answer)
    closest = sorted(examples, key=lambda e: dist(e[0], new))[:k]
    return Counter(answer for _, answer in closest).most_common(1)[0][0]

fruit = [((6, 6), "lemon"), ((5, 6), "lemon"), ((9, 9), "orange"), ((8, 9), "orange"), ((9, 8), "orange")]
knn(fruit, (8, 8))  # 'orange'
```

- **Small `k`** is jumpy: one odd example can fool it. **Large `k`** is smooth, but misses detail. Pick it with the validation set.
- **Slow to use,** because it looks at everything each time.
- **Struggles with many features.** With hundreds, everything is about equally far away. This is the **curse of dimensionality**.

## 2. Decision Trees

<Nodes
  caption="Each question splits the data. Follow the answers down to a decision: left means no, right means yes."
  width={460}
  height={200}
  nodes={[
    { id: "q1", x: 230, y: 25, label: "Wider than 7 cm?", on: true },
    { id: "a", x: 110, y: 100, label: "Lemon" },
    { id: "q2", x: 340, y: 100, label: "Taller than 9 cm?", on: true },
    { id: "b", x: 270, y: 175, label: "Orange" },
    { id: "c", x: 410, y: 175, label: "Lemon" },
  ]}
  edges={[["q1", "a"], ["q1", "q2"], ["q2", "b"], ["q2", "c"]]}
/>

**Which question comes first?** The one that leaves the tidiest groups. **Entropy** measures the mess: 0 when a group is all one kind, 1 when it's half and half. The drop in entropy is the **information gain**, and the tree picks the question with the biggest one.

```python
from math import log2

def entropy(counts):
    total = sum(counts)
    return sum(-c / total * log2(c / total) for c in counts if c)

entropy([5, 5])  # 1.0
```

**The catch:** left alone, a tree keeps asking until it has memorized everything. Limit its depth.

### Forests and Boosting

- **Random forest:** many trees, each trained on a random sample of rows and columns, then a vote. Their mistakes differ, so they cancel out.
- **Boosting** (XGBoost, LightGBM): small trees one after another, each fixing what the last ones got wrong. Very often the best choice for tables.

## 3. Linear Regression

Draw the straight line that passes closest to the dots.

`price = 3000 x size + 10000 x bedrooms + 50000`

Each number is a **weight**: how much that fact matters. The extra one at the end is the **bias**, or starting point. "Closest" means the smallest average *squared* miss, so big misses hurt most.

**How are the weights found?** Either with one formula, or step by step with **gradient descent**. You're on a foggy hill and want the bottom: feel which way is down, take a small step, repeat.

```python
def fit_line(xs, ys, rate=0.05, rounds=2000):
    w = b = 0.0
    for _ in range(rounds):
        misses = [w * x + b - y for x, y in zip(xs, ys)]
        w -= rate * sum(m * x for m, x in zip(misses, xs)) / len(xs)
        b -= rate * sum(misses) / len(xs)
    return round(w, 2), round(b, 2)

fit_line([1, 2, 3], [5, 7, 9])  # (2.0, 3.0)
```

The step size is the **learning rate**. Too small takes forever. Too big leaps over the bottom and gets worse.

**Need a curve?** Add columns such as `size²` and keep the same method.

## 4. Logistic Regression

It predicts **yes or no**, despite the name. Add up the evidence as before, then squash the total into a chance between 0 and 1 with an S-shaped curve called the **sigmoid**.

| Total | Chance of yes |
|---|---|
| -4 | 2% |
| 0 | 50% |
| 4 | 98% |

It learns with **cross-entropy** loss, which punishes being *confidently wrong* very hard. For more than two choices, **softmax** turns the totals into chances that add up to 100%.

**Its limit:** it can only split the data with a straight line. It can't learn "one or the other, but not both" (**XOR**). That needs a [neural network](./neural-networks.md).

## 5. Naive Bayes

How likely is each kind of email to contain these words? Multiply the chances, and pick the kind that fits best.

It's "naive" because it pretends the words have nothing to do with each other. That's false, but it works well for text and needs little data.

**One trap:** a word never seen in spam gets a chance of 0, which wipes out everything else. Add 1 to every count (**Laplace smoothing**).

<details>
<summary>A tiny spam filter</summary>

```python
from collections import Counter
from math import log

def train(emails):                                  # (words, kind)
    kinds = Counter(kind for _, kind in emails)
    words = {kind: Counter() for kind in kinds}
    for text, kind in emails:
        words[kind].update(set(text.split()))
    return kinds, words

def classify(text, kinds, words):
    total = sum(kinds.values())
    def score(kind):                                # adding logs = multiplying chances
        s = log(kinds[kind] / total)
        for w in text.split():
            s += log((words[kind][w] + 1) / (kinds[kind] + 2))
        return s
    return max(kinds, key=score)

emails = [("win money now", "spam"), ("free money", "spam"), ("lunch at noon", "ok"), ("notes from class", "ok")]
classify("free lunch money", *train(emails))  # 'spam'
```

Very small chances multiplied together round to 0 on a computer. Adding their logs avoids that.

</details>

## 6. k-Means: Finding Groups

No answers are given this time. You choose how many groups, `k`.

<Flow
  caption="It stops when nobody changes group."
  loop="Repeat"
  steps={[
    { title: "Drop k centres", note: "At random" },
    { title: "Join the nearest", note: "Each point picks a centre" },
    { title: "Move each centre", note: "To the middle of its points" },
  ]}
/>

- **It can settle on a poor answer,** depending on where it starts. Run it several times and keep the best.
- **How many groups?** Try a few and look for the point where adding one more stops helping much.
- **Points between two groups?** A **Gaussian mixture** lets a point belong 70% to one and 30% to another. It's fitted the same way, with a method called **EM** (expectation-maximization).

## 7. PCA: Fewer Columns

A shadow is a flat picture of a solid object. Turn the object well, and the shadow shows most of what matters. **Principal component analysis** finds the best angle: the directions in which the data is most spread out.

Use it to draw data with 50 columns on a flat chart, to speed up other models, or to remove noise. The new columns are mixtures of the old ones, so they're hard to name.

## Side by Side

| Model | Good | Bad |
|---|---|---|
| k-NN | No training, simple | Slow to use, needs scaling |
| One tree | Easy to explain | Overfits |
| Forest, boosting | Great scores on tables | Hard to explain |
| Linear, logistic | Quick, clear weights | Straight lines only |
| Naive Bayes | Little data, very quick | Its chances are often too sure |
| k-means | Simple, quick | You choose `k`; likes round groups |

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "What happens in k-NN if k is too small?", answer: "It's jumpy. One odd example nearby can decide the answer." },
    { ask: "How does a decision tree choose its first question?", answer: "It picks the one that leaves the tidiest groups, meaning the biggest drop in entropy." },
    { ask: "Why is a forest better than one tree?", answer: "Each tree sees different data, so their mistakes differ and cancel out in the vote." },
    { ask: "What does the learning rate control?", answer: "The size of each step downhill. Too small is slow, too big overshoots." },
    { ask: "What is k-means missing that the others have?", answer: "The right answers. It only groups similar things together." },
  ]}
/>

## Extra Details

<details>
<summary>Learn the boundary, or learn what each kind looks like?</summary>

- **Discriminative** models learn the line between kinds: logistic regression, trees.
- **Generative** models learn what each kind looks like, then ask which one fits: Naive Bayes, and **Gaussian discriminant analysis (GDA)**, which describes each kind as a bell-shaped cloud.

Generative models tend to do better with little data, as long as their picture of the world is roughly right.

</details>

<details>
<summary>Where do the numbers come from? Maximum likelihood</summary>

You flip a coin 10 times and see 7 heads. What's its chance of heads? The value that makes "7 out of 10" most likely is 0.7. Choosing settings that make the data most likely is **maximum likelihood estimation (MLE)**.

With 2 heads out of 2, MLE says 100%, which is silly. **MAP** starts from a belief, such as "most coins are fair", and lets the data move it. Laplace smoothing is a version of this.

</details>
