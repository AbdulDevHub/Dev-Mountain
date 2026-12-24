---
id: neural-networks
title: Neural Networks
sidebar_label: Neural Networks
description: "What a neural network is, how backpropagation teaches it, and what to try when training goes wrong."
tags: [machine-learning, deep-learning, neural-networks, pytorch]
---

import { Choose, Flow, Nodes, Tiers } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

A **neural network** is a stack of simple calculators. Each one adds up its inputs, decides how strongly to "fire", and passes that on. One isn't clever, but thousands in layers can recognize faces.

<Nodes
  caption="Two inputs, three hidden calculators, one answer. Every line is a weight: a number that training adjusts."
  width={420}
  height={200}
  nodes={[
    { id: "x1", x: 60, y: 65, label: "in 1" },
    { id: "x2", x: 60, y: 135, label: "in 2" },
    { id: "h1", x: 210, y: 30, label: "h1", on: true },
    { id: "h2", x: 210, y: 100, label: "h2", on: true },
    { id: "h3", x: 210, y: 170, label: "h3", on: true },
    { id: "y", x: 360, y: 100, label: "out" },
  ]}
  edges={[["x1", "h1"], ["x1", "h2"], ["x1", "h3"], ["x2", "h1"], ["x2", "h2"], ["x2", "h3"], ["h1", "y"], ["h2", "y"], ["h3", "y"]]}
/>

New to this? Read [Machine Learning Basics](./machine-learning-basics.md) first. Is yours not learning? Go to [It Isn't Working](#5-it-isnt-working-now-what).

## If You Only Remember Five Things

1. **Each neuron** multiplies its inputs by weights, adds them up, and then bends the result.
2. **The bend matters,** because without it a hundred layers are no better than one.
3. **To train it,** guess forwards, measure the error, pass the blame backwards, and nudge every weight.
4. **The learning rate is the first thing to tune.**
5. **Draw the training and validation curves,** because they tell you what's wrong.

## 1. One Neuron

<div className="lead">

One neuron adds up its inputs, each multiplied by a weight, and then bends the total.

</div>

`output = bend(w1 x input1 + w2 x input2 + bias)`

The bend is called the **activation function**:

<div className="stack">

| Name | What it does | Use it |
|---|---|---|
| **ReLU** | Negative becomes 0, positive stays | Inside the network. The usual choice. |
| **Sigmoid** | Squashes to between 0 and 1 | The last step, for yes or no |
| **Softmax** | Turns a list into chances that add up to 1 | The last step, for picking one of many |
| **Tanh** | Squashes to between -1 and 1 | Inside some older networks |

</div>

**It has to bend** because straight lines added together only make another straight line. The bends let the network make curves and corners.

**It has layers** because each one builds on the last. In a photo, that's edges, then shapes, then eyes, then a face. Nobody tells it to look for eyes. It works that out by itself, which is called **feature learning**.

## 2. How It Learns

<div className="lead">

It guesses, measures how wrong it was, and moves every weight a little in the direction that would have been less wrong.

</div>

<Flow
  play
  caption="One round. An epoch is when it has seen every example once."
  loop="Next batch of examples"
  steps={[
    { title: "Forward", note: "Inputs go through, a guess comes out" },
    { title: "Loss", note: "How wrong was it?" },
    { title: "Backward", note: "How much did each weight add to the error?" },
    { title: "Step", note: "Move each weight a little the other way" },
  ]}
/>

**Backpropagation** is the backward part. Picture a restaurant getting a complaint: the manager asks the waiter, the waiter asks the cook, and the cook asks the supplier. Each one works out their share of the blame from the person after them, so no one investigates from scratch.

In maths, that's the **chain rule**, starting from the end and reusing each result on the way back.

<details>
<summary>A Network from Scratch: Learning XOR</summary>

XOR means "one or the other, but not both". No straight line can separate it, so a single neuron can't learn it. One hidden layer can.

```python
import numpy as np

rng = np.random.default_rng(0)
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
y = np.array([[0], [1], [1], [0]])

W1, b1 = rng.normal(size=(2, 8)), np.zeros(8)
W2, b2 = rng.normal(size=(8, 1)), np.zeros(1)

for _ in range(5000):
    hidden = np.tanh(X @ W1 + b1)                    # forward
    guess = 1 / (1 + np.exp(-(hidden @ W2 + b2)))

    blame = guess - y                                # backward
    blame_hidden = (blame @ W2.T) * (1 - hidden**2)

    W2 -= 0.1 * hidden.T @ blame                     # step
    b2 -= 0.1 * blame.sum(axis=0)
    W1 -= 0.1 * X.T @ blame_hidden
    b1 -= 0.1 * blame_hidden.sum(axis=0)

guess.round().ravel().tolist()  # [0.0, 1.0, 1.0, 0.0]
```

</details>

### In Real Life: PyTorch

<div className="lead">

A library works out the backward part for you.

</div>

```python
import torch
from torch import nn

model = nn.Sequential(
    nn.Linear(2, 16), nn.ReLU(), nn.Linear(16, 1))
optimizer = torch.optim.Adam(model.parameters(), lr=0.01)
loss_fn = nn.BCEWithLogitsLoss()  # yes or no

for inputs, answers in batches:
    optimizer.zero_grad()         # forget the last round
    loss = loss_fn(model(inputs), answers)
    loss.backward()               # share out the blame
    optimizer.step()              # nudge the weights
```

Forgetting `zero_grad()` is a classic bug, because the blame from every round piles up.

## 3. Getting Down the Hill

<div className="lead">

Training is walking downhill in fog, where the height is the loss. The learning rate is how big your steps are.

</div>

The ground isn't smooth, and each kind of trouble has its own fix:

<div className="stack">

| Trouble | Picture | What helps |
|---|---|---|
| **Ravine** | A steep-sided valley: you bounce off the walls | Momentum, putting inputs on the same scale |
| **Plateau** | Flat ground: no idea which way to go | ReLU instead of sigmoid |
| **Saddle** | Down one way, up the other | The small randomness of batches |
| **Bad start** | All weights equal means all neurons learn the same thing | Start with small random numbers |

</div>

The method you use to walk is called an **optimizer**:

- **SGD** looks at a small **batch** of examples and takes a step. It's noisy but quick.
- **Momentum** is a heavy ball that keeps rolling, so it doesn't zigzag.
- **Adam** is momentum, plus its own step size for every weight. It's a good first choice.

<Tiers
  caption="Reading the loss curve."
  tiers={[
    { range: "Drops, then levels off", title: "Healthy", level: "good" },
    { range: "Drops very slowly", title: "Learning rate too small", level: "ok" },
    { range: "Jumps up and down", title: "Learning rate a bit too big", level: "warn" },
    { range: "Shoots up, or says NaN", title: "Learning rate far too big", level: "bad" },
  ]}
/>

## 4. When It Memorizes

<div className="lead">

Networks have so many weights that they can learn the training data by heart. More data is the best cure.

</div>

These help too:

<div className="stack">

| Trick | In plain words |
|---|---|
| **More data, or augmentation** | Flip, crop and recolour what you have |
| **Dropout** | Switch off random neurons while training, so none becomes a crutch. All are on when you use it. |
| **Weight decay** | Pull the weights gently towards zero |
| **Early stopping** | Keep the version that did best on validation |
| **Batch or layer normalization** | Keep the numbers inside at a sensible size. It's mostly for speed, and helps a little here too. |

</div>

## 5. It Isn't Working. Now What?

<div className="lead">

Check your data first, then see whether it can memorize ten examples. Most problems show up there.

</div>

<Choose
  caption="What do you see? Go through them in order."
  rows={[
    { when: "The loss doesn't move at all", pick: "Check the data and labels", why: "Look at a few by hand" },
    { when: "Not sure the code works", pick: "Train on 10 examples", why: "It should memorize them. If it can't, there's a bug." },
    { when: "It learns, but badly", pick: "Change the learning rate", why: "Try 10 times smaller and bigger" },
    { when: "Bad on training too", pick: "Make it bigger, or train longer" },
    { when: "Good on training only", pick: "Section 4" },
  ]}
/>

**Watch it explained:** [TensorFlow 2.0 Complete Course](https://www.youtube.com/watch?v=tPYj3fFJGjk&t=9900s) (freeCodeCamp.org). Neural networks start at 2:45:00. TensorFlow is another library like PyTorch.

**Read next:** [Image Models](./image-models-cnn.md), then [Text and Generative Models](./sequence-and-generative-models.md).

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What does one neuron do?", answer: "Multiplies each input by a weight, adds them up with a bias, and bends the result." },
    { ask: "Why do we need activation functions?", answer: "Without a bend, any number of layers acts like a single straight-line model." },
    { ask: "What is backpropagation?", answer: "Working out each weight's share of the error, from the end back to the start, reusing results on the way." },
    { ask: "The loss shoots up to NaN. What do you change first?", answer: "Lower the learning rate. The steps are so big that it leaps out of the valley." },
    { ask: "What does dropout do?", answer: "Switches off random neurons during training so the network can't lean on any single one." },
  ]}
/>

**Want the whole history?** [Hands-On Evolution of Deep Learning](https://www.youtube.com/watch?v=BMYvfVk8Ar0) (freeCodeCamp.org, 2026) rebuilds Geoffrey Hinton's famous ideas one by one. It's over 27 hours, so pick a chapter.
