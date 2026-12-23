---
id: game-design
title: "Game Design: Making It Fun"
sidebar_label: Game Design
description: "What makes a game work: goals, flow, rewards, levels, characters and playtesting, from first idea to something people finish."
tags: [games, game-design, playtesting, prototyping, ux]
---

import { Choose, Flow, Tiers } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

A game is **a set of rules that makes a struggle enjoyable**. In golf, you could just carry the ball to the hole, but the rules make you use a club, and that difficulty is what makes it fun.

You can't design the fun directly. What you can do is design the rules, watch what players do with them, and adjust until it feels right.

## If You Only Remember Five Things

1. **Test a rough version early.** Paper is good enough to find out whether an idea works.
2. **Keep it between too hard and too easy**, because players get frustrated on one side and bored on the other.
3. **Every action needs a clear answer** that players can see, hear or feel, so they know it worked.
4. **Watch what players do, and keep quiet.** If you explain the game, you won't see where it's confusing.
5. **Respect the player's time and money.** Tricks only work until people notice them.

## 1. Rules, Play, Feeling

A useful way to think about a game is **MDA**, which splits it into three layers (Hunicke, LeBlanc and Zubek, 2004):

<Flow
  caption="You build from left to right. The player feels it from right to left."
  steps={[
    { title: "Mechanics", note: "The rules: cards are hidden" },
    { title: "Dynamics", note: "What happens: people bluff" },
    { title: "Aesthetics", note: "How it feels: tense" },
  ]}
/>

Since the player only meets the last layer, start with the feeling you want and work back to a rule that causes it.

**The core loop** is what players do over and over, such as explore, fight, get loot and get stronger. If one round of that isn't fun with plain grey boxes, better graphics won't save it.

Roger Caillois described **four kinds of play**, and many games mix more than one:

| Kind | Fun from | Example |
|---|---|---|
| **Agon** | Competing | Chess, football |
| **Alea** | Luck | Dice |
| **Mimicry** | Pretending | Role-play |
| **Ilinx** | Dizziness | Racing, roller coasters |

## 2. Keeping Players in Flow

**Flow** is the state where you're so absorbed that you forget the time (the term comes from Csikszentmihalyi). Players get there when they have a clear goal, quick feedback, and a challenge that fits their skill.

<Tiers
  caption="As players get better, the game has to keep up."
  tiers={[
    { range: "Too easy", title: "Bored", note: "Add a twist", level: "warn" },
    { range: "Just right", title: "In flow", note: "Then a short rest", level: "good" },
    { range: "Too hard", title: "Frustrated", note: "Teach it first, somewhere safe", level: "bad" },
  ]}
/>

- **Raise the difficulty in waves** instead of a straight line, so that a hard part is followed by a breather.
- **Teach by playing.** Show the idea in a safe place first, then with a small risk, and then mixed with something the player already knows.
- **Make losing feel fair**, so the player thinks "my mistake, one more try" and doesn't blame the game.

## 3. Rewards

When a reward arrives matters as much as what it is:

| When it comes | Feels like | Example |
|---|---|---|
| **After a set number of actions** | A steady goal | 10 coins = a life |
| **After a random number** | Exciting, hard to stop | Loot drops, slot machines |
| **After a set time** | A reason to come back | A daily quest |
| **After a random time** | Keeps you checking | A rare monster appears |

**Random rewards are the strongest, and also the easiest to misuse.** Rewards can backfire too, because players who enjoy something for its own sake may lose interest once you pay them for it.

**Dark patterns** are designs that work against the player. In games, that means punishing people for not logging in, making the grind dull so they'll pay to skip it, hiding prices behind made-up currencies, and using friends as pressure. There's more about this in [Tech Ethics](./tech-ethics.md).

## 4. Worlds, Stories and Characters

- **Let the place tell the story.** An abandoned dinner table says that something happened here without a single word. Jenkins calls this *environmental storytelling*.
- **Give the world its own rules.** It can be as strange as you like, as long as it stays consistent.
- **Decide between a straight story and a branching one.** Branches make choices matter, but they cost a lot to make, so many games split and then join up again.
- **Remember that an avatar is three people at once:** you, the character, and who you want that character to be (James Paul Gee).
- **Make each character recognizable by their outline alone**, so players can tell who it is at a glance.

**Sound carries a lot of this.** It tells players what just happened, where the danger is and how to feel, and a sudden silence can do the same.

## 5. Test It

<Flow
  caption="The faster you go round, the better the game."
  loop="Again"
  steps={[
    { title: "Pick one question", note: "Do they understand the jump?" },
    { title: "Build the least that answers it" },
    { title: "Watch someone play", note: "Someone who isn't a friend" },
    { title: "Change one thing" },
  ]}
/>

**During a playtest:**

- Say "please think out loud", and then say nothing more. If you find yourself having to explain something, you've found a problem to fix.
- Write down the moments where they stop, smile, sigh or get lost.
- Afterwards, ask "what were you trying to do there?" instead of "did you like it?", because people tend to be polite about the second one.
- **Trust players about the problem, but be careful with their fix.** They're right that something feels wrong, and often wrong about how to solve it.

## 6. More People Can Play

<Choose
  caption="These are cheap to add early and expensive later, and they help everyone."
  rows={[
    { when: "Can't hear well, or on a bus", pick: "Subtitles", why: "Large, with the speaker's name" },
    { when: "Colour-blind", pick: "Shapes as well as colours" },
    { when: "Limited movement", pick: "Change any button", why: "And hold instead of tapping fast" },
    { when: "Finds it too hard", pick: "Difficulty settings", why: "Without teasing them for it" },
    { when: "Gets motion sick", pick: "Turn off camera shake" },
  ]}
/>

**Read next:** [Immersive Media and VR](./immersive-media.md).

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What does MDA stand for?", answer: "Mechanics are the rules, dynamics are what happens when people play, and aesthetics are how it feels." },
    { ask: "What keeps a player in flow?", answer: "A clear goal, quick feedback, and a challenge that matches their skill." },
    { ask: "What's the main rule when watching a playtest?", answer: "Keep quiet and don't explain, because you want to see where the game confuses people." },
    { ask: "Which reward pattern is hardest to stop?", answer: "Rewards that come after a random number of actions, as in a slot machine." },
    { ask: "What is a core loop?", answer: "The few actions players repeat all the time. It has to be fun by itself, because everything else is built on top of it." },
  ]}
/>
