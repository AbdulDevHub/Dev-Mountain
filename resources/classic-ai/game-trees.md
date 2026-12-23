---
id: game-trees
title: "Game Trees: Playing Against Someone"
sidebar_label: Game Trees
description: "How a computer plays tic-tac-toe or chess: minimax, alpha-beta pruning, scoring unfinished games, and what to do about dice."
tags: [ai, minimax, alpha-beta, games, algorithms]
---

import { Choose, Flow, Nodes } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

In a maze, nobody fights back. In a game, someone does. So you don't look for the best *path*. You look for the best move **assuming the other player also plays their best**.

You already think like this: "If I go there, they'll go there, so then I..."

<Nodes
  caption="Your move, then theirs. They leave you the smaller number, so left is worth 3 and right is worth 2. Go left."
  width={440}
  height={210}
  nodes={[
    { id: "top", x: 220, y: 25, label: "You: 3", on: true },
    { id: "l", x: 120, y: 105, label: "Them: 3", on: true },
    { id: "r", x: 320, y: 105, label: "Them: 2" },
    { id: "a", x: 70, y: 185, label: "3", on: true },
    { id: "b", x: 170, y: 185, label: "8" },
    { id: "c", x: 270, y: 185, label: "2" },
    { id: "d", x: 370, y: 185, label: "9" },
  ]}
  edges={[["top", "l"], ["top", "r"], ["l", "a"], ["l", "b"], ["r", "c"], ["r", "d"]]}
/>

## If You Only Remember Four Things

1. **Minimax:** on your turn take the biggest score, on theirs expect the smallest.
2. **Alpha-beta** gives the same answer but skips moves that can't matter.
3. **Real games are too big to finish.** Stop at some depth and estimate the score.
4. **Look at good moves first.** It makes alpha-beta far quicker.

## 1. Minimax

Work from the bottom up. Every finished game gets a score from your point of view: +1 for a win, 0 for a draw, -1 for a loss. Then pass scores upwards, taking the **max** on your turns and the **min** on theirs.

This works when the game is for two players, one wins exactly what the other loses (**zero-sum**), and nothing is hidden or random.

## 2. Alpha-Beta: Stop When It Can't Matter

Look at the picture again. The left move is worth 3. On the right, the first reply gives 2. **You can stop there.** Whatever the other reply is, they'd leave you with 2 or less, and you already have 3.

- **alpha:** the best you're sure of so far
- **beta:** the best *they* are sure of so far
- **When alpha is at least beta, stop looking** at this branch.

```python
def alphabeta(node, my_turn=True, alpha=float("-inf"), beta=float("inf")):
    if isinstance(node, int):              # the game is over: here's the score
        return node
    best = float("-inf") if my_turn else float("inf")
    for child in node:
        score = alphabeta(child, not my_turn, alpha, beta)
        if my_turn:
            best = max(best, score)
            alpha = max(alpha, best)
        else:
            best = min(best, score)
            beta = min(beta, best)
        if alpha >= beta:
            break                          # they'd never let us get here
    return best

alphabeta([[3, 8], [2, 9]])  # 3
```

**The answer is always the same as minimax.** With perfect move order, it looks only about as many positions as a search half as deep, so you can look about twice as far ahead in the same time. With the worst order, it saves nothing.

## 3. Games Too Big to Finish

Chess has more possible games than there are atoms in the universe. So:

<Flow
  caption="How a classic chess program thinks."
  steps={[
    { title: "Look a few moves ahead", note: "As deep as time allows" },
    { title: "Stop and estimate", note: "Count pieces, king safety..." },
    { title: "Pass scores up", note: "With alpha-beta" },
    { title: "Time left?", note: "Go one move deeper" },
  ]}
/>

The estimate is called an **evaluation function**. A simple one for chess: queen 9, rook 5, bishop and knight 3, pawn 1. It should be quick, and higher when you're more likely to win.

**The horizon problem:** stop in the middle of a trade and you'll think you won a queen, when yours is taken on the next move. Keep going until things are quiet.

## 4. Dice and Hidden Cards

<Choose
  caption="Match the method to the game."
  rows={[
    { when: "Two players, nothing hidden, no luck", pick: "Alpha-beta", why: "Chess, checkers, Connect Four" },
    { when: "There are dice", pick: "Expectimax", why: "Average over the rolls, weighted by their chance" },
    { when: "Three or more players", pick: "A score for each player", why: "Everyone picks their own best" },
    { when: "Far too many moves, hard to score", pick: "Monte Carlo tree search", why: "Play many quick random games and follow what wins. Used for Go." },
  ]}
/>

With dice, the *size* of the scores matters, not just their order, because you're averaging them.

<details>
<summary>What do modern programs do?</summary>

AlphaZero joins Monte Carlo tree search with a [neural network](../machine-learning/neural-networks.md) that suggests good moves and estimates who's winning. It learned by playing against itself. Stockfish, one of the strongest chess programs, still uses alpha-beta, with a small neural network for the estimate.

</details>

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "What does minimax assume about the other player?", answer: "That they always make the move that's worst for you." },
    { ask: "Does alpha-beta give a different answer from minimax?", answer: "No. It only skips branches that can't change the answer." },
    { ask: "When can you stop looking at a branch?", answer: "When alpha is at least beta: one of the players already has something better elsewhere." },
    { ask: "Why does move order matter?", answer: "Seeing good moves first gives tight limits early, so more branches get skipped." },
    { ask: "How do you deal with dice?", answer: "Take the average of the results, weighted by how likely each roll is." },
  ]}
/>
