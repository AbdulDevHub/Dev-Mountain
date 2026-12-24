---
id: reasoning-with-uncertainty
title: "Reasoning With Uncertainty: Bayes and Hidden States"
sidebar_label: Reasoning With Uncertainty
description: "How a program updates its beliefs: Bayes' rule, Bayesian networks, and tracking something you can't see with hidden Markov models."
tags: [ai, probability, bayes, hidden-markov-model]
---

import { Bars, Flow, Nodes } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

You wake up and the grass is wet. Did it rain, or was it the sprinkler? You can't be sure, but you can say which is more likely. Then you see that the street is dry, and you change your mind.

That's all this page is about: **start with a belief, see some evidence, update.**

New to probability? Read [Probability](../maths/probability.md) first.

## If You Only Remember Four Things

1. **Bayes' rule** says that the new belief is the old belief x how well it explains the evidence, rescaled to 100%.
2. **Don't forget how common something was to begin with.**
3. **A Bayesian network** draws what causes what, so you store small tables instead of a giant one.
4. **A hidden Markov model** tracks something you can't see: predict, then correct.

## 1. Bayes' Rule

<div className="lead">

Start with how common something is, multiply by how well it explains what you saw, then rescale so the chances add up to 100%.

</div>

Say an illness affects 1 in 100 people. A test catches 90% of real cases, but also says "yes" to 9% of healthy people. Yours says yes, so how worried should you be?

Picture 1,000 people:

<Bars
  caption="Out of about 98 people who test positive, only 9 are ill. That's roughly 9%, not 90%."
  bars={[
    { label: "Ill, test says yes", value: 9, display: "9 people" },
    { label: "Healthy, test says yes", value: 89, display: "89 people" },
  ]}
/>

```python
def update(belief, likelihood):
    # belief: chance of each cause
    # likelihood: chance of the evidence under each cause
    new = {c: belief[c] * likelihood[c] for c in belief}
    total = sum(new.values())
    return {c: round(p / total, 3) for c, p in new.items()}

before = {"ill": 0.01, "healthy": 0.99}
says_yes = {"ill": 0.90, "healthy": 0.09}
update(before, says_yes)  # {'ill': 0.092, 'healthy': 0.908}
```

Healthy people are so common that even a few mistakes among them outnumber the real cases. Ignoring that is the **base rate fallacy**.

| Name | Meaning |
|---|---|
| **Prior** | What you believed before |
| **Likelihood** | How well each cause explains what you saw |
| **Posterior** | What you believe now |

## 2. Bayesian Networks

<div className="lead">

Draw arrows from causes to effects. Then each fact only needs a small table about the things that point to it.

</div>

With 30 yes/no facts, one big table of every combination needs about a billion rows. But most facts only depend on a few others:

<Nodes
  caption="Each fact needs only a small table: its chance, given the things that point to it."
  arrows
  width={420}
  height={190}
  nodes={[
    { id: "Rain", x: 110, y: 30 },
    { id: "Sprinkler", x: 310, y: 30 },
    { id: "Street", x: 110, y: 150, label: "Wet street" },
    { id: "Grass", x: 310, y: 150, label: "Wet grass", on: true },
  ]}
  edges={[["Rain", "Street"], ["Rain", "Grass"], ["Sprinkler", "Grass"]]}
/>

The chance of a whole situation is every small number multiplied together: `P(rain) x P(sprinkler) x P(street given rain) x P(grass given rain and sprinkler)`.

### When Does One Fact Tell You About Another?

<div className="stack">

| Shape | Example | Connected? |
|---|---|---|
| **Chain** A → B → C | Rain → wet road → crash | Yes, until you know B |
| **Shared cause** A ← B → C | Wet street ← rain → wet grass | Yes, until you know B |
| **Shared effect** A → B ← C | Rain → wet grass ← sprinkler | No, until you know B |

</div>

The last one is the surprise. Rain and the sprinkler have nothing to do with each other, but once you **know the grass is wet**, learning that it rained makes the sprinkler less likely. That's called **explaining away**.

<details>
<summary>Getting an Answer Out: Variable Elimination</summary>

You want the chance of rain, given wet grass. The sprinkler wasn't mentioned, so add up over both of its options.

Doing that for everything at once is slow. **Variable elimination** removes one unmentioned fact at a time: multiply only the tables that contain it, add it away, and carry on with the smaller table that's left. The order you choose can make a huge difference.

</details>

## 3. Tracking What You Can't See

<div className="lead">

First **predict** how things changed since yesterday. Then **correct** that with what you see today.

</div>

Say you're in a room with no windows. Each day someone comes in, with or without an umbrella. Is it raining out there?

The weather is **hidden**, and the umbrella is what you **observe**. This is called a **hidden Markov model (HMM)**, where "Markov" means that tomorrow depends only on today, not on the whole past.

<Flow
  play
  caption="This is called filtering. Phones use the same idea to track where you are."
  loop="Every day"
  steps={[
    { title: "Yesterday's belief", note: "70% rain" },
    { title: "Predict", note: "How does weather change overnight?" },
    { title: "Observe", note: "An umbrella!" },
    { title: "Correct", note: "Bayes' rule" },
  ]}
/>

```python
def filter_day(belief, umbrella):
    # predict: weather stays the same 70% of the time
    rain = 0.7 * belief + 0.3 * (1 - belief)
    dry = 1 - rain
    # correct: umbrella 90% of the time in rain, 20% when dry
    rain *= 0.9 if umbrella else 0.1
    dry *= 0.2 if umbrella else 0.8
    return rain / (rain + dry)

day1 = filter_day(0.5, umbrella=True)
day2 = filter_day(day1, umbrella=True)
round(day1, 3), round(day2, 3)  # (0.818, 0.883)
```

| Question | Name |
|---|---|
| What's going on now? | Filtering |
| What will happen next? | Prediction |
| What happened back then, now that I know more? | Smoothing |
| What was the most likely whole story? | Viterbi |

Older speech recognition used this, where the words are hidden and the sound is observed.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "How do you update a belief?", answer: "Multiply the old belief by how well it explains the evidence, then rescale so everything adds up to 100%." },
    { ask: "Why can a good test still be wrong most of the time it says yes?", answer: "If the illness is rare, false alarms among many healthy people outnumber the real cases." },
    { ask: "What's the point of a Bayesian network?", answer: "Each fact only needs a small table about its direct causes, instead of one giant table." },
    { ask: "What is explaining away?", answer: "Once you know the effect happened, learning that one cause is true makes the other less likely." },
    { ask: "What are the two steps of filtering?", answer: "Predict how things changed, then correct using what you just saw." },
  ]}
/>
