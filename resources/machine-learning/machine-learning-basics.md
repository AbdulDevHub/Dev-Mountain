---
id: machine-learning-basics
title: Machine Learning Basics
sidebar_label: Machine Learning Basics
description: "What machine learning is, how a model learns from examples, why it can fail on new data, and how to test one honestly."
tags: [machine-learning, ai, overfitting, statistics]
---

import { Choose, Compare, Flow, Nest, Tiers } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

In normal programming, you write the rules. In **machine learning**, you show the computer examples and it finds the rules.

You couldn't write down exactly what makes a photo a cat, but you can show a program ten thousand photos marked "cat" or "not cat".

<Flow
  play
  caption="Training is a loop: guess, measure how wrong, adjust."
  loop="Thousands of times"
  steps={[
    { title: "Examples", note: "Photos with the right answers" },
    { title: "Guess", note: "The model tries" },
    { title: "Loss", note: "A number for how wrong it was" },
    { title: "Adjust", note: "Nudge the settings to be less wrong" },
  ]}
/>

## If You Only Remember Five Things

1. **What counts is new data,** because being right on examples it has already seen proves nothing.
2. **Keep some data locked away** until the very end, and test on it once.
3. **Overfitting means it memorized the examples,** and underfitting means it learned too little.
4. **Start simple.** A simple model that works beats a clever one you can't explain.
5. **It copies whatever is in the data,** unfairness included.

## 1. Three Kinds

<div className="lead">

Give it examples with answers, examples without answers, or a score for what it does.

</div>

<div className="stack">

| Kind | You give it | It learns to | Example |
|---|---|---|---|
| **Supervised** | Examples *with* answers | Predict the answer | Spam or not, house prices |
| **Unsupervised** | Examples *without* answers | Find groups and patterns | Types of customer |
| [**Reinforcement**](./reinforcement-learning.md) | A score for its actions | Act to get a better score | Playing chess |

</div>

Most of what you'll meet is supervised. There, picking from a list is **classification** and predicting a number is **regression**.

<Nest
  caption="How the buzzwords fit together."
  boxes={[
    { label: "Artificial intelligence", note: "Machines doing things that seem clever", inside: [
      { label: "Machine learning", note: "Learning from examples", inside: [
        { label: "Deep learning", note: "Using neural networks with many layers", on: true },
      ] },
    ] },
  ]}
/>

## 2. The Words You Need

<div className="lead">

You give a model **features**, it guesses a **label**, and training adjusts its **weights** until the guesses get better.

</div>

| Word | Plain meaning |
|---|---|
| **Feature** | One fact about an example: height, colour, a word count |
| **Label** | The right answer |
| **Model** | The thing that turns features into a guess |
| **Parameters (weights)** | The numbers training adjusts |
| **Hyperparameters** | The settings *you* choose before training |
| **Loss** | How wrong a guess is. Training makes it smaller. |

## 3. Split Your Data

<div className="lead">

Learn on one part, choose on a second, and test once on a third that it has never seen.

</div>

It's like studying: you do homework, take a practice exam, and then sit the real one. If you saw the real exam early, your mark means nothing.

<div className="stack">

| Part | Like | Use it to | Often |
|---|---|---|---|
| **Training** | Homework | Learn | 60 to 80% |
| **Validation** | Practice exam | Choose settings and compare models | 10 to 20% |
| **Test** | The real exam | Get an honest score, once | 10 to 20% |

</div>

**Data leakage** is when a hint of the answer sneaks into the features. Scores look amazing, and then collapse in real life. It happens when the same patient is in both training and test, or when you predict an illness from a "medicine prescribed" column.

## 4. Overfitting and Underfitting

<div className="lead">

An underfit model is too simple to see the pattern. An overfit one remembers the examples instead of the pattern.

</div>

<Compare
  caption="A curve through some dots."
  items={[
    { level: "warn", title: "Underfit", text: "A straight line\nthrough a curve", note: "Bad on training, bad on new data" },
    { level: "good", title: "Just right", text: "A smooth curve\nnear the dots", note: "Good on both" },
    { level: "bad", title: "Overfit", text: "A wild squiggle\nthrough every dot", note: "Perfect on training, bad on new data" },
  ]}
/>

<Choose
  caption="Compare the training score with the validation score."
  rows={[
    { when: "Both are bad", pick: "Underfitting", why: "Try a bigger model, better features or more training" },
    { when: "Training is great, validation is bad", pick: "Overfitting", why: "Get more data, a simpler model, or see below" },
    { when: "Both are good", pick: "Now use the test set", why: "Once" },
  ]}
/>

There are four common ways to fight overfitting:

- **More data** is the best cure. You can also make some, by flipping or cropping photos (**augmentation**).
- **Regularization** charges the model for large weights, so it prefers simple explanations. **Ridge** (L2) makes them all smaller, and **Lasso** (L1) can turn some into exactly 0, which drops that column.
- **Early stopping** means you stop when the validation score stops improving.
- **Ensembles** are several models that vote.

<details>
<summary>Bias and Variance</summary>

Imagine training the same model many times on different samples of data. Think of darts:

- **High bias:** the darts land together, but away from the centre. The model is too simple. (Underfitting.)
- **High variance:** the darts are scattered. The model changes a lot with each sample. (Overfitting.)
- **Noise:** the board itself is shaking. No model can fix that part.

Expected error = bias² + variance + noise. Averaging many models lowers the variance, which is why ensembles work.

</details>

## 5. Is It Any Good?

<div className="lead">

**Accuracy** can lie, so also ask how many of its yeses are right, and how many real ones it misses.

</div>

If 1% of people have an illness, a model that always says "healthy" is 99% accurate and completely useless. These three tell you more:

<div className="stack">

| Measure | The question it answers | Care about it when |
|---|---|---|
| **Precision** | When it says yes, how often is it right? | False alarms are costly, like binning a real email |
| **Recall** | Of all the real yeses, how many did it find? | Missing one is costly, like an illness |
| **F1** | Both, as one number | You need a balance |

</div>

Always compare with a silly **baseline**, such as "always guess the most common answer".

## 6. Fairness

<div className="lead">

It learns whatever is in the data, prejudice included, so check the score **for each group separately**.

</div>

A model trained on past hiring learns past prejudice. Removing the "race" column doesn't fix it, because other columns, like the postcode, can stand in for it.

**Fair has several meanings,** and usually you can't have them all at once:

| Idea | Means |
|---|---|
| Equal rates | Each group gets a "yes" equally often |
| Equal accuracy | It's right equally often for each group |
| Similar people, similar answers | Two people who are alike get the same result |

So choose on purpose. Ask who is affected, and keep a person in charge of decisions that matter. There's more in [Tech Ethics](../digital-media/tech-ethics.md).

## 7. A Whole Project in Ten Lines

<div className="lead">

Load the data, split it, train, and score it on the part the model hasn't seen.

</div>

```python
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_breast_cancer(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=0)

# same scale, then learn
model = make_pipeline(StandardScaler(), LogisticRegression())
model.fit(X_train, y_train)
score = model.score(X_test, y_test)      # about 0.96
```

`StandardScaler` puts every feature on the same scale, so "salary" doesn't drown out "age". Keeping it inside the pipeline means it only learns from the training part, which avoids leakage.

**Read next:** [Classic Models](./classic-ml-models.md), then [Neural Networks](./neural-networks.md).

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "How is machine learning different from normal programming?", answer: "You give it examples and it finds the rules, instead of you writing the rules." },
    { ask: "What's the validation set for, and what's the test set for?", answer: "Validation is for choosing settings. The test set is for one honest score at the very end." },
    { ask: "Training score 99%, validation score 70%. What's wrong?", answer: "Overfitting. It memorized the training examples, so it does badly on new ones." },
    { ask: "Why can 99% accuracy be useless?", answer: "If only 1% of cases are 'yes', always saying 'no' scores 99% and finds none of them." },
    { ask: "What is data leakage?", answer: "Information about the answer slipping into training, so the score looks better than it will be in real life." },
  ]}
/>
