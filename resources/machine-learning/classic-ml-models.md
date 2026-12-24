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
  caption="What do you want to do?"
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

1. **Nearest neighbours** says you're probably like the people near you.
2. **A tree is a game of twenty questions,** and a forest is many trees voting.
3. **Linear models** multiply each fact by how much it matters, and add up.
4. **k-means** finds the centres of the crowds.
5. **Put features on the same scale** for everything except trees and Naive Bayes. PCA needs it too.

## 1. Nearest Neighbours (k-NN)

<div className="lead">

To guess about something new, find the `k` most similar examples and copy their most common answer.

</div>

There's no training at all, because it just keeps the data:

```python
from collections import Counter
from math import dist

def knn(examples, new, k=3):  # examples are (point, answer)
    near = lambda e: dist(e[0], new)
    closest = sorted(examples, key=near)[:k]
    votes = Counter(answer for _, answer in closest)
    return votes.most_common(1)[0][0]

fruit = [
    ((6, 6), "lemon"), ((5, 6), "lemon"),
    ((9, 9), "orange"), ((8, 9), "orange"), ((9, 8), "orange"),
]
knn(fruit, (8, 8))  # 'orange'
```

- **A small `k`** is jumpy, because one odd example can fool it. **A large `k`** is smooth, but misses detail. Pick it with the validation set.
- **It's slow to use,** because it looks at everything each time.
- **It struggles with many features.** With hundreds, everything is about equally far away, which is called the **curse of dimensionality**.

## 2. Decision Trees

<div className="lead">

A tree asks one question after another until it reaches a decision, so you can always see why it decided.

</div>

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

**The first question** is the one that leaves the tidiest groups. **Entropy** measures the mess: with two kinds, it's 0 when a group is all one kind and 1 when it's half and half. The drop in entropy is the **information gain**, and the tree picks the question with the biggest one.

```python
from math import log2

def entropy(counts):
    total = sum(counts)
    return sum(-c / total * log2(c / total) for c in counts if c)

entropy([5, 5])  # 1.0
```

**The catch** is that a tree left alone keeps asking until it has memorized everything, so limit its depth.

### Forests and Boosting

- **A random forest** is many trees, each trained on a random sample of rows and columns, and then a vote. Their mistakes differ, so they cancel out.
- **Boosting** (XGBoost, LightGBM) is small trees one after another, each fixing what the last ones got wrong. It's very often the best choice for tables.
- **Stacking** is several different models, plus one more that learns whom to trust when.

## 3. Linear Regression

<div className="lead">

Draw the straight line that passes closest to the dots.

</div>

`price = 3000 x size + 10000 x bedrooms + 50000`

Each number is a **weight**, which says how much that fact matters. The extra one at the end is the **bias**, or starting point. "Closest" means the smallest average *squared* miss, so big misses hurt most.

**The weights come from** either one formula, or many small steps called **gradient descent**. Picture yourself on a foggy hill, looking for the bottom: you feel which way is down, take a small step, and repeat.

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

The step size is the **learning rate**. If it's too small, it takes forever. If it's too big, it leaps over the bottom and gets worse.

**If you need a curve,** add columns such as `size²` and keep the same method.

## 4. Logistic Regression

<div className="lead">

It predicts **yes or no**, despite the name, and it tells you how sure it is.

</div>

It adds up the evidence as before, and then squashes the total into a chance between 0 and 1. The S-shaped curve that does this is called the **sigmoid**.

| Total | Chance of yes |
|---|---|
| -4 | 2% |
| 0 | 50% |
| 4 | 98% |

It learns with **cross-entropy** loss, which punishes being *confidently wrong* very hard. For more than two choices, **softmax** turns the totals into chances that add up to 100%.

**Its limit:** it can only split the data with a straight line. It can't learn "one or the other, but not both" (**XOR**). That needs a [neural network](./neural-networks.md).

## 5. Naive Bayes

<div className="lead">

Ask how likely each kind of email is to contain these words, and pick the kind that fits best.

</div>

To do that, it multiplies the chance of each word. It's "naive" because it pretends the words have nothing to do with each other. That's false, but it works well for text and needs little data.

**There's one trap:** a word never seen in spam gets a chance of 0, which wipes out everything else. So you add 1 to every count (**Laplace smoothing**).

<details>
<summary>A Tiny Spam Filter</summary>

```python
from collections import Counter
from math import log

def train(emails):  # (words, kind)
    kinds = Counter(kind for _, kind in emails)
    words = {kind: Counter() for kind in kinds}
    for text, kind in emails:
        words[kind].update(set(text.split()))
    return kinds, words

def classify(text, kinds, words):
    total = sum(kinds.values())
    def score(kind):  # adding logs = multiplying chances
        s = log(kinds[kind] / total)
        for w in text.split():
            s += log((words[kind][w] + 1) / (kinds[kind] + 2))
        return s
    return max(kinds, key=score)

emails = [
    ("win money now", "spam"), ("free money", "spam"),
    ("lunch at noon", "ok"), ("notes from class", "ok"),
]
classify("free lunch money", *train(emails))  # 'spam'
```

Very small chances multiplied together round to 0 on a computer. Adding their logs avoids that.

</details>

## 6. k-Means: Finding Groups

<div className="lead">

You choose how many groups (`k`), and it finds them without being given any answers.

</div>

<Flow
  play
  caption="It stops when nobody changes group."
  loop="Repeat"
  steps={[
    { title: "Drop k centres", note: "At random" },
    { title: "Join the nearest", note: "Each point picks a centre" },
    { title: "Move each centre", note: "To the middle of its points" },
  ]}
/>

- **It can settle on a poor answer,** depending on where it starts, so run it several times and keep the best.
- **To choose how many groups,** try a few and look for the point where adding one more stops helping much.
- **For points between two groups,** a **Gaussian mixture** lets a point belong 70% to one and 30% to another. It's fitted in a similar way, with a method called **EM** (expectation-maximization).

<details>
<summary>Groups Inside Groups (Hierarchical Clustering)</summary>

Start with every point on its own, and keep joining the two closest groups until only one is left. The drawing of those joins looks like a family tree and is called a **dendrogram**. Cut it high for a few big groups, or low for many small ones.

You don't have to choose `k` first, but it's slow with a lot of data.

</details>

## 7. PCA: Fewer Columns

<div className="lead">

It squeezes many columns into a few, and keeps as much of the difference between rows as it can.

</div>

A shadow is a flat picture of a solid object, and if you turn the object well, the shadow shows most of what matters. **Principal component analysis** finds the best angle, which is the directions in which the data is most spread out.

Use it to draw data with 50 columns on a flat chart, to speed up other models, or to remove noise. The new columns are mixtures of the old ones, so they're hard to name.

**Put the columns on the same scale first.** Otherwise a salary in dollars drowns out an age in years, only because its numbers are bigger.

## Side by Side

<div className="lead">

For a table of data, try a linear model first and a forest or boosted trees next.

</div>

<div className="stack">

| Model | Good | Bad |
|---|---|---|
| k-NN | Good: No training, simple | Bad: Slow to use, needs scaling |
| One tree | Good: Easy to explain | Bad: Overfits |
| Forest, boosting | Good: Great scores on tables | Bad: Hard to explain |
| Linear, logistic | Good: Quick, clear weights | Bad: Straight lines only |
| Naive Bayes | Good: Little data, very quick | Bad: Its chances are often too sure |
| k-means | Good: Simple, quick | Bad: You choose `k`; likes round groups |

</div>

## Quick Check

Try to answer each one from memory before you look.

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
<summary>SVM: The Widest Road</summary>

A **support vector machine** draws the line between two kinds with the widest empty road on both sides. Only the points at the edge of the road matter, and they're called the **support vectors**.

When no straight line works, a **kernel** lets it act as if the data had extra dimensions, so the line can bend. SVMs do well with small, tidy data. For big tables, boosted trees are usually faster and better. Scale the features first.

</details>

<details>
<summary>Learn the Boundary, or Learn What Each Kind Looks Like?</summary>

- **Discriminative** models learn the line between kinds: logistic regression, trees.
- **Generative** models learn what each kind looks like, then ask which one fits: Naive Bayes, and **Gaussian discriminant analysis (GDA)**, which describes each kind as a bell-shaped cloud.

Generative models tend to do better with little data, as long as their picture of the world is roughly right.

</details>

<details>
<summary>Where Do the Numbers Come From? Maximum Likelihood</summary>

You flip a coin 10 times and see 7 heads. What's its chance of heads? The value that makes "7 out of 10" most likely is 0.7. Choosing settings that make the data most likely is **maximum likelihood estimation (MLE)**.

With 2 heads out of 2, MLE says 100%, which is silly. **MAP** starts from a belief, such as "most coins are fair", and lets the data move it. Laplace smoothing is a version of this.

</details>

**Watch it explained** (freeCodeCamp.org):

- [Machine Learning for Everybody](https://www.youtube.com/watch?v=i_LwzRVP7bg): under 4 hours, from the first idea to working code. **Start here.**
- [Machine Learning Course for Beginners](https://www.youtube.com/watch?v=NWONeJKn6kc): 10 hours, with the maths behind each model.
