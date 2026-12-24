---
id: image-models-cnn
title: "Image Models: Convolutional Networks"
sidebar_label: Image Models (CNN)
description: "How computers recognize pictures: sliding filters, pooling, borrowing a trained model, seeing what it looks at, and how it gets fooled."
tags: [machine-learning, deep-learning, cnn, computer-vision]
---

import { Cells, Choose, Compare, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

To a computer, a photo is a grid of numbers. A **convolutional neural network (CNN)** slides small magnifying glasses over that grid, and each one looks for a single pattern.

<Flow
  play
  caption="Early layers see tiny details. Later ones see whole things."
  steps={[
    { title: "Pixels" },
    { title: "Edges" },
    { title: "Textures and corners" },
    { title: "Parts", note: "An eye, a wheel" },
    { title: "The thing", note: "\"Cat\"" },
  ]}
/>

New to networks? Read [Neural Networks](./neural-networks.md) first.

## If You Only Remember Four Things

1. **A filter is a small pattern detector** that slides over the whole picture.
2. **The same filter is used everywhere,** so a cat is a cat in any corner, and there's far less to learn.
3. **Don't train from zero.** Take a model that already knows pictures, and teach it your task.
4. **It can be right for the wrong reason,** so check what it's looking at.

## 1. Why Not a Normal Network?

<div className="lead">

A normal network would need far too many weights, and would have to learn the same cat again for every corner of the photo.

</div>

A small 200 x 200 colour photo is 120,000 numbers. If you join each one to 1,000 neurons, you already have 120 million weights in the first layer. A 3 x 3 filter has 9 weights per colour, and works everywhere.

## 2. Sliding a Filter

<div className="lead">

Put the filter on the picture, multiply the numbers that overlap, add them up, and move one step.

</div>

Here it is on a single row:

<Cells
  caption="The filter [-1, 0, 1] means 'right minus left'. It gives a big number exactly where dark (0) turns to bright (9): an edge."
  rows={[
    { label: "Picture", cells: [0, 0, 0, 9, 9, 9], on: [2, 3] },
    { label: "Result", cells: [0, 9, 9, 0], on: [1, 2] },
  ]}
/>

```python
import numpy as np

def convolve(picture, filt):
    h, w = filt.shape
    rows = picture.shape[0] - h + 1
    cols = picture.shape[1] - w + 1
    return np.array([[(picture[r:r + h, c:c + w] * filt).sum()
                      for c in range(cols)] for r in range(rows)])

row = np.array([[0, 0, 0, 9, 9, 9]])
edge = np.array([[-1, 0, 1]])
convolve(row, edge).tolist()  # [[0, 9, 9, 0]]
```

Nobody designs the filters, because training finds them. These are the words you'll see around them:

<div className="stack">

| Word | Meaning |
|---|---|
| **Stride** | How far the filter moves each time. 2 halves the size. |
| **Padding** | A border of zeros, so the edges count and the size stays the same |
| **Channels** | Layers of the picture. 3 to start (red, green, blue), then one per filter. |
| **Pooling** | Shrink it: keep only the biggest number in each 2 x 2 square |
| **Receptive field** | How much of the original photo one number can "see". It grows with depth. |

</div>

**Output size:** `(size + 2 x padding - filter) / stride + 1`. A 32-wide picture with a 3-wide filter, padding 1 and stride 1 stays 32.

## 3. Borrow a Trained Model

<div className="lead">

A model trained on a million photos already knows edges, textures and shapes. Keep that, and teach it only the last part.

</div>

This is called **transfer learning**. It's like someone who already plays piano, and so learns the organ quickly.

<Choose
  caption="How much should you retrain?"
  rows={[
    { when: "A few hundred photos", pick: "Only the last layer", why: "Freeze everything else" },
    { when: "A few thousand", pick: "The last few layers", why: "With a small learning rate" },
    { when: "Hundreds of thousands, or very unusual pictures", pick: "All of it" },
  ]}
/>

```python
from torch import nn
from torchvision import models

model = models.resnet18(weights="DEFAULT")
for p in model.parameters():
    p.requires_grad = False  # keep what it knows
# a new last layer, for 5 kinds
model.fc = nn.Linear(model.fc.in_features, 5)
```

<details>
<summary>The Famous Ones</summary>

<div className="stack">

| Model | Year | The new idea |
|---|---|---|
| **AlexNet** | 2012 | Won by a mile and started the deep learning boom. Used GPUs, ReLU and dropout. |
| **VGG** | 2014 | Only small 3 x 3 filters, but many layers |
| **ResNet** | 2015 | Shortcuts that skip layers, so 100+ layers can still train |
| **Vision Transformer** | 2020 | Cuts the photo into tiles and treats them like [words](./sequence-and-generative-models.md) |

</div>

</details>

## 4. What Is It Looking At?

<div className="lead">

A good score isn't enough. Look inside to see what the model bases its answer on.

</div>

A model that told wolves from huskies turned out to be looking for **snow**, so the score was fine but the reason was not. There are a few ways to look inside:

| Way to look inside | What it shows |
|---|---|
| **Look at first-layer filters** | Usually edges and colours |
| **Find photos that excite one neuron** | A guess at what it detects |
| **Saliency map** | Which pixels change the answer most |
| **Cover parts of the photo** | Which part it can't do without |

**Be careful with saliency maps,** because one can look convincing and mean little. Some methods give nearly the same picture even when the model's weights are scrambled, so test the method too.

## 5. Fooling It

<div className="lead">

A change you can't even see can make a model give the wrong answer, and be very sure of it.

</div>

<Compare
  caption="This is called an adversarial example."
  items={[
    { level: "good", title: "The photo", text: "\"Panda\"" },
    { level: "bad", title: "Plus a touch of planned noise", text: "\"Gibbon\", and very sure of it" },
  ]}
/>

Training changes the *weights* to make the error smaller, but this attack changes the *photo* to make the error bigger. It can work on printed stickers, and an attack built for one model often fools others.

So don't let a single image model guard anything important.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What does a filter do?", answer: "It slides over the picture and gives a big number wherever its pattern appears." },
    { ask: "Why use the same filter everywhere?", answer: "A cat looks the same in any corner, and there are far fewer weights to learn." },
    { ask: "You have 300 photos. How do you train?", answer: "Transfer learning: take a trained model, freeze it, and train only a new last layer." },
    { ask: "What is a saliency map?", answer: "A picture of which pixels affect the answer most. Don't trust it blindly." },
    { ask: "How does an adversarial attack differ from training?", answer: "Training changes the weights to lower the error. An attack changes the input to raise it." },
  ]}
/>
