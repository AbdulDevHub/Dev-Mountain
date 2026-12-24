---
id: pytorch
title: PyTorch
sidebar_label: PyTorch
description: "PyTorch in plain words: tensors, the five-line training loop, testing, saving, pictures, and what to do about the three errors everyone gets."
tags: [pytorch, python, deep-learning, neural-networks, machine-learning, cheatsheet]
---

import { Choose, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

**PyTorch** is a Python kit for building and training neural networks. It's like LEGO: you snap layers together, and it does the hard maths of learning for you.

This page is about the code. For what a network is and how it learns, read [Neural Networks](./neural-networks.md) first.

<Flow
  play
  caption="One round of learning. Training repeats these five steps thousands of times."
  steps={[
    { title: "Guess", note: "model(X)" },
    { title: "Score it", note: "loss_fn(guess, y)" },
    { title: "Forget", note: "optimizer.zero_grad()" },
    { title: "Find the blame", note: "loss.backward()" },
    { title: "Improve", note: "optimizer.step()" },
  ]}
/>

## If You Only Remember Six Things

1. **A tensor is a grid of numbers.** Everything goes in and comes out as tensors.
2. **Learn the five steps by heart:** guess, score, forget, blame, improve.
3. **Most errors are one of three:** wrong **shape**, wrong **type** or wrong **device**. Print all three.
4. **Test on data it has never seen,** or you only know that it memorized.
5. **Before testing, run `model.eval()` and use `torch.inference_mode()`.**
6. **Save the numbers, not the model:** `torch.save(model.state_dict(), "model.pt")`.

## 1. Tensors

<div className="lead">

Check the shape first. It tells you what the numbers mean.

</div>

```python
import torch

x = torch.tensor([[1.0, 2.0, 3.0], [4.0, 5.0, 6.0]])

x.shape     # [2, 3]: 2 rows, 3 columns
x.dtype     # torch.float32: the type of number
x.device    # cpu: where it is

x * 10      # every number times 10
x @ x.T     # matrix multiplication
x.sum(dim=0)     # [5, 7, 9]: down each column
x.argmax(dim=1)  # [2, 2]: where the biggest one is, in each row
```

<div className="stack">

| To change the shape | Write | Result |
| --- | --- | --- |
| Rearrange into rows and columns | `x.reshape(3, 2)` | becomes `[3, 2]` |
| Add a dimension of size 1 | `x.unsqueeze(0)` | becomes `[1, 2, 3]` |
| Remove dimensions of size 1 | `x.unsqueeze(0).squeeze()` | becomes `[2, 3]` |
| Swap the order | `x.permute(1, 0)` | becomes `[3, 2]` |

</div>

**The rule for `@`:** the inner sizes must match. `[2, 3] @ [3, 4]` works and gives `[2, 4]`.

## 2. Train Your First Model

<div className="lead">

The job: is a dot inside a circle or outside it? This is the whole program.

</div>

```bash
uv add torch
```

Save this as `train.py`:

```python title="train.py"
import torch
from torch import nn
from torch.utils.data import DataLoader, TensorDataset

torch.manual_seed(42)  # the same random numbers every time
device = "cuda" if torch.cuda.is_available() else "cpu"

# 1. Data: 1,000 dots. The answer is 1 inside the circle, 0 outside
X = torch.rand(1000, 2) * 2 - 1
y = (X.pow(2).sum(dim=1) < 0.5).float().unsqueeze(1)

train = DataLoader(TensorDataset(X[:800], y[:800]), batch_size=32, shuffle=True)
X_test, y_test = X[800:].to(device), y[800:].to(device)

# 2. Model: 2 numbers in, 1 out
model = nn.Sequential(
    nn.Linear(2, 16),
    nn.ReLU(),
    nn.Linear(16, 16),
    nn.ReLU(),
    nn.Linear(16, 1),
).to(device)

loss_fn = nn.BCEWithLogitsLoss()
optimizer = torch.optim.Adam(model.parameters(), lr=0.01)

# 3. Train: go through all the data 20 times
for epoch in range(20):
    model.train()
    for inputs, answers in train:
        inputs, answers = inputs.to(device), answers.to(device)
        guess = model(inputs)
        loss = loss_fn(guess, answers)
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()

# 4. Test on the 200 dots it never saw
model.eval()
with torch.inference_mode():
    chance = torch.sigmoid(model(X_test))
    right = ((chance >= 0.5) == y_test.bool()).float().mean()
print(f"{right:.0%} right")

torch.save(model.state_dict(), "model.pt")
```

It gets about 96 to 99% of the new dots right.

- **An epoch** is one trip through all the data, and a **batch** is a small pile of it (here 32).
- **`ReLU`** turns negative numbers into 0. Without it, the model can only draw a straight line, and no straight line makes a circle.
- **`lr`** is the learning rate, the size of each step. Too big and it jumps around, too small and it takes forever.
- **`zero_grad()`** clears the last round's blame. PyTorch adds it up otherwise.

## 3. Pick the Last Layer and the Score

<div className="lead">

The question decides how many numbers come out and how you score them.

</div>

<Choose
  caption="A model gives raw scores, called logits. These loss functions want them raw."
  rows={[
    { when: "Yes or no?", pick: "1 output, BCEWithLogitsLoss", why: "Turn it into a chance with sigmoid" },
    { when: "Which one of many?", pick: "1 output for each choice, CrossEntropyLoss", why: "The biggest one wins: argmax(dim=1)" },
    { when: "How much?", pick: "1 output, MSELoss", why: "Use L1Loss if a few values are extreme" },
  ]}
/>

For `CrossEntropyLoss`, the answers are whole numbers such as `0`, `1`, `2`, not text and not decimals.

## 4. Your Own Data

<div className="lead">

A **Dataset** gives one example at a time, and a **DataLoader** packs them into batches.

</div>

```python
from torch.utils.data import Dataset


class Notes(Dataset):
    def __init__(self, texts, labels):
        self.texts, self.labels = texts, labels

    def __len__(self):
        return len(self.texts)

    def __getitem__(self, i):
        return self.texts[i], self.labels[i]
```

- **Shuffle the training data,** but there's no need to shuffle the test data.
- **Start with a small piece.** Get everything working in seconds before you train for hours.
- **Pictures in folders need no class.** Put each kind in its own folder (`train/cat`, `train/dog`) and use `ImageFolder`.

```bash
uv add torchvision
```

```python
from torchvision import datasets, transforms

prepare = transforms.Compose([
    transforms.Resize((224, 224)),  # every picture the same size
    transforms.ToTensor(),          # numbers from 0 to 1
])
train_set = datasets.ImageFolder("train", transform=prepare)
```

Forget `transform`, and the `DataLoader` stops with an error, because it can't stack picture files into a batch.

## 5. Pictures

<div className="lead">

Use `Conv2d` layers, which look for patterns in small patches. The only hard part is the shapes.

</div>

```python
from torch import nn

model = nn.Sequential(
    nn.Conv2d(1, 10, kernel_size=3, padding=1),  # [1, 28, 28] to [10, 28, 28]
    nn.ReLU(),
    nn.MaxPool2d(2),                             # [10, 14, 14]
    nn.Conv2d(10, 10, kernel_size=3, padding=1),
    nn.ReLU(),
    nn.MaxPool2d(2),                             # [10, 7, 7]
    nn.Flatten(),                                # 10 * 7 * 7 = 490
    nn.Linear(490, 10),                          # 10 kinds of clothes
)

model(torch.rand(1, 1, 28, 28)).shape   # [1, 10]
```

- **PyTorch wants `[batch, colours, height, width]`.** Matplotlib wants colours last, so use `image.permute(1, 2, 0)` to draw one.
- **Not sure what goes in the last `Linear`?** Send one fake picture through, as in the last line, and print the shape before it.

How these layers see is in [Image Models](./image-models-cnn.md).

<details>
<summary>Few Pictures? Start from a Trained Model</summary>

**Transfer learning** takes a model that has already seen millions of pictures and teaches only its last layer your job. A few hundred pictures can be enough.

```python
from torch import nn
from torchvision import models

weights = models.ResNet18_Weights.DEFAULT
prepare = weights.transforms()  # give this to ImageFolder
model = models.resnet18(weights=weights)
for weight in model.parameters():
    weight.requires_grad = False              # keep what it knows
model.fc = nn.Linear(model.fc.in_features, 2) # a new last layer
```

Prepare your pictures exactly as the model's first ones were, which is what `prepare` does. It needs `torchvision` too.

You can also flip, crop and recolour your pictures at random to get more variety. That's called **augmentation**. Only do it to the training pictures.

</details>

## 6. Save It and Use It Later

<div className="lead">

The file holds only the learned numbers, so build the same model first and then fill them in.

</div>

```python
model.load_state_dict(torch.load("model.pt", map_location="cpu"))
model.eval()
```

- **`map_location="cpu"`** lets you open a file from a computer with a graphics card on one without.
- **Only open files you trust.** Since version 2.6, `torch.load` refuses anything except plain data. Don't turn that off with `weights_only=False` for a file from a stranger, because it could run their code.

## The Three Errors Everyone Gets

<Choose
  caption="Print x.shape, x.dtype and x.device just before the line that fails."
  rows={[
    { when: "mat1 and mat2 shapes cannot be multiplied", pick: "Shape", why: "The layer expects a different number of inputs" },
    { when: "expected target dtype to be Long or Byte, but got Float", pick: "Type", why: "Use .long() for class numbers and .float() for inputs" },
    { when: "Expected all tensors to be on the same device", pick: "Device", why: "Move the model and every batch with .to(device)" },
  ]}
/>

No error, but it isn't learning? Try to make it memorize just 10 examples. If it can't even do that, there's a bug. More ideas are in [Neural Networks](./neural-networks.md#5-it-isnt-working-now-what).

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What are the five steps of training?", answer: "Guess, score, forget the old blame, find the new blame, improve." },
    { ask: "What happens if you forget zero_grad()?", answer: "The blame from every round adds up, and the steps go wrong." },
    { ask: "Why do you need ReLU between layers?", answer: "Without it, the model can only draw straight lines." },
    { ask: "What does [32, 3, 64, 64] mean?", answer: "32 pictures with 3 colours, 64 high and 64 wide." },
    { ask: "What does state_dict() hold?", answer: "The learned numbers. You need the same model code to use them." },
  ]}
/>

**Watch it explained:** [PyTorch for Deep Learning](https://www.youtube.com/watch?v=V_xro1bcAuA) (freeCodeCamp.org, over 25 hours, 2022). It goes slowly and types every line. The training loop is at 6:04:35, and picture models start at 14:03:39.

**Go deeper:** the [official tutorials](https://docs.pytorch.org/tutorials/) and the course's free book, [Learn PyTorch](https://www.learnpytorch.io/).
