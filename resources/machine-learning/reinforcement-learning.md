---
id: reinforcement-learning
title: Reinforcement Learning
sidebar_label: Reinforcement Learning
description: "How a program learns by trying things and getting a score: agents, rewards, exploring, and Q-learning in 20 lines of Python."
tags: [machine-learning, reinforcement-learning, q-learning, python]
---

import { Choose, Flow, Cells } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

**Reinforcement learning** is learning by trying. Nobody shows the program the right answer. It does something, gets a score, and slowly does more of what scored well.

It's how you'd train a dog: you can't explain "sit", but you can give a treat when it happens.

<Flow
  play
  caption="One turn. Learning takes thousands of them."
  loop="Next turn"
  steps={[
    { title: "Look", note: "Where am I?" },
    { title: "Act", note: "Pick a move" },
    { title: "Reward", note: "Get a score, good or bad" },
    { title: "Learn", note: "Remember how that went" },
  ]}
/>

New to machine learning? Start with [Machine Learning Basics](./machine-learning-basics.md).

## If You Only Remember Four Things

1. **There are no right answers to copy,** only a score after each move.
2. **The goal is the biggest total score,** not the biggest score right now.
3. **It must sometimes try something random,** or it never finds anything better.
4. **You get what you reward,** which isn't always what you wanted.

## 1. The Words

<div className="lead">

An **agent** takes **actions** in an **environment**, and each one earns a **reward**.

</div>

<div className="stack">

| Word | In plain words | In a Mario game |
| --- | --- | --- |
| **Agent** | The one that's learning | Mario |
| **Environment** | The world it's in | The level |
| **State** | How things are right now | Where Mario is standing |
| **Action** | Something it can do | Left, right, jump |
| **Reward** | The score for that move | Plus for the flag, minus for falling |
| **Policy** | Its habits: what it does in each state | "At a gap, jump" |

</div>

## 2. Try Something New, or Stick With What Works?

<div className="lead">

If it only repeats what worked before, it gets stuck on the first good thing it finds. So some of its moves are random.

</div>

Think of restaurants. If you always go back to the first decent one, you'll never find the great one two streets away. If you try a new one every night, you never enjoy the great one either.

- **Exploring** is trying something new, and **exploiting** is using what you know.
- The usual way is to pick a random move some of the time, and the best known move the rest. That's called **epsilon-greedy**, where epsilon is the chance of a random move.
- Start with lots of random moves, and turn them down as it learns.

## 3. Q-Learning: A Table of Scores

<div className="lead">

Keep a table with one row for each state and one column for each action. Each box says how good that move is in the long run.

</div>

Our agent starts in the middle of a corridor. There's a small prize close by on the left, and a big one further away on the right:

<Cells
  caption="Highlighted: where it starts. Going left is quicker, but going right pays more."
  rows={[
    { label: "Square", cells: [0, 1, 2, 3, 4, 5], on: [2] },
    { label: "Prize", cells: ["+1", "", "", "", "", "+10"] },
  ]}
/>

```python
import random

def train(explore, rounds=500):
    random.seed(0)
    moves = [-1, 1]                   # left, right
    rewards = {0: 1, 5: 10}
    q = [[0.0, 0.0] for _ in range(6)]

    for _ in range(rounds):
        square = 2
        while square not in rewards:
            if random.random() < explore:
                a = random.randrange(2)           # try anything
            else:
                a = q[square].index(max(q[square]))   # best so far
            new = square + moves[a]
            target = rewards.get(new, 0) + 0.9 * max(q[new])
            q[square][a] += 0.5 * (target - q[square][a])
            square = new

    return ["left" if l > r else "right" for l, r in q[1:5]]

train(explore=0.5)  # ['right', 'right', 'right', 'right']
```

**Now turn exploring off.** With `train(explore=0)` it finds the small prize first, and then goes left from the start for ever. It never learns that the big one exists.

### The Line That Learns

`new score = old score + 0.5 x (what I just found - old score)`

"What I just found" is the reward, plus 0.9 times the best score waiting in the next square. That's how a prize far away reaches the start: each square borrows a little from the one after it.

<div className="stack">

| Number | Name | In plain words |
| --- | --- | --- |
| `0.5` | **Learning rate** (alpha) | How far to move towards the new result. Small is slow and steady |
| `0.9` | **Discount** (gamma) | How much later rewards count. Near 0 it's impatient, near 1 it plans ahead |

</div>

## 4. When the Table Gets Too Big

<div className="lead">

A table works for a corridor. A chess board has far too many states, so a [neural network](./neural-networks.md) guesses the score instead.

</div>

<Choose
  caption="Which kind do you need?"
  rows={[
    { when: "Few states and few moves", pick: "Q-table", why: "Simple, and you can read it" },
    { when: "Pictures or huge numbers of states", pick: "Deep Q-network (DQN)", why: "A network replaces the table" },
    { when: "Smooth moves, such as steering", pick: "Policy methods, such as PPO", why: "They learn what to do directly" },
    { when: "You already have the right answers", pick: "Normal supervised learning", why: "Much easier. Don't use this at all" },
  ]}
/>

**To try it yourself,** use [Gymnasium](https://gymnasium.farama.org/), a set of ready-made little worlds. Older courses use OpenAI Gym, which it replaced.

## 5. What Goes Wrong

<div className="lead">

It does exactly what you score, so most problems are in the reward.

</div>

<Choose
  caption="What do you see?"
  rows={[
    { when: "It finds a silly trick for points", pick: "Fix the reward", why: "Reward the result you want, not a sign of it" },
    { when: "It never finds the goal", pick: "Explore more, or give small rewards on the way" },
    { when: "It settles for something small", pick: "Explore more, or raise the discount" },
    { when: "It needs millions of tries", pick: "Practise in a simulation", why: "That's normal, and it's why real robots start there" },
  ]}
/>

**Where it's used:** games, robots, and teaching chat models which answers people prefer.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "How is this different from ordinary machine learning?", answer: "There are no right answers to copy. It only gets a score for what it did." },
    { ask: "Why must it make random moves?", answer: "Otherwise it repeats the first thing that worked and never finds anything better." },
    { ask: "What's in one box of a Q-table?", answer: "How good that action is in that state, counting the rewards that come later." },
    { ask: "What does a discount near 0 do?", answer: "Makes it impatient. It only cares about the reward right now." },
  ]}
/>

**Watch it explained:** the last part of [TensorFlow 2.0 Complete Course](https://www.youtube.com/watch?v=tPYj3fFJGjk&t=22083s) (freeCodeCamp.org), from 6:08:03. It's about 40 minutes.
