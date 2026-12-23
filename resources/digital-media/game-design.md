---
id: game-design
title: "Game Design: Making It Fun"
sidebar_label: Game Design
description: "What makes a game work: goals, flow, rewards, levels, characters and playtesting, from first idea to something people finish."
tags: [games, game-design, playtesting, prototyping, ux]
---

import { Choose, Flow, Tiers } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

A game is **a set of rules that makes a struggle enjoyable**. You could just carry the golf ball to the hole. The rules make it hard, and that's the fun.

You don't design the fun directly. You design rules, watch what players do, and adjust.

## If You Only Remember Five Things

1. **Test a rough version early.** Paper is fine.
2. **Not too hard, not too easy.** Boredom on one side, frustration on the other.
3. **Every action needs a clear answer** you can see, hear or feel.
4. **Watch what players do, and keep quiet.** Don't explain.
5. **Respect the player's time and money.** Tricks work until people notice.

## 1. Rules, Play, Feeling

Known as **MDA** (Hunicke, LeBlanc and Zubek, 2004):

<Flow
  caption="You build from left to right. The player feels it from right to left."
  steps={[
    { title: "Mechanics", note: "The rules: cards are hidden" },
    { title: "Dynamics", note: "What happens: people bluff" },
    { title: "Aesthetics", note: "How it feels: tense" },
  ]}
/>

So start with the feeling you want, and work back to a rule that causes it.

**The core loop** is what players do over and over: explore, fight, get loot, get stronger. If one round of that isn't fun with grey boxes, better graphics won't save it.

**Four kinds of play** (Roger Caillois):

| Kind | Fun from | Example |
|---|---|---|
| **Agon** | Competing | Chess, football |
| **Alea** | Luck | Dice |
| **Mimicry** | Pretending | Role-play |
| **Ilinx** | Dizziness | Racing, roller coasters |

## 2. Keeping Players in Flow

**Flow** (Csikszentmihalyi) is when you forget the time. It needs a clear goal, quick feedback, and a challenge that fits your skill.

<Tiers
  caption="As players get better, the game has to keep up."
  tiers={[
    { range: "Too easy", title: "Bored", note: "Add a twist", level: "warn" },
    { range: "Just right", title: "In flow", note: "Then a short rest", level: "good" },
    { range: "Too hard", title: "Frustrated", note: "Teach it first, somewhere safe", level: "bad" },
  ]}
/>

- **Difficulty should go in waves,** not a straight line: hard, then a breather.
- **Teach by playing:** show the idea in a safe place, then with a small risk, then mixed with something else.
- **Losing should feel fair.** "My mistake, one more try."

## 3. Rewards

| When it comes | Feels like | Example |
|---|---|---|
| **After a set number of actions** | A steady goal | 10 coins = a life |
| **After a random number** | Exciting, hard to stop | Loot drops, slot machines |
| **After a set time** | A reason to come back | A daily quest |
| **After a random time** | Keeps you checking | A rare monster appears |

**Random rewards are the strongest and the easiest to misuse.** Players who enjoy something for its own sake can even lose interest once you pay them for it.

**Dark patterns in games:** punishing people for not logging in, grinding made dull so you'll pay to skip it, made-up currencies that hide the price, and pressure through friends. See [Tech Ethics](./tech-ethics.md).

## 4. Worlds, Stories and Characters

- **Show it in the place.** An abandoned dinner table tells a story without a word (Jenkins calls this *environmental storytelling*).
- **A world has its own rules.** It can be strange, but it must stay consistent.
- **Straight or branching?** Branches make choices matter, and cost a lot to make. Many games split and then join up again.
- **An avatar is three people:** you, the character, and who you want that character to be (James Paul Gee).
- **Make characters recognizable by their outline alone.**

**Sound does half the work.** It says what just happened, where danger is and how to feel. Silence is a tool too.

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

- Say "please think out loud", then say nothing more. If you have to explain, you've found a problem.
- Write down where they stop, smile, sigh or get lost.
- Afterwards, ask "what were you trying to do there?", not "did you like it?"
- **Players are right about the problem, and often wrong about the fix.**

## 6. More People Can Play

<Choose
  caption="Cheap to add early, expensive later. They help everyone."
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

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "What does MDA stand for?", answer: "Mechanics (rules), dynamics (what happens in play), aesthetics (how it feels)." },
    { ask: "What keeps a player in flow?", answer: "A clear goal, quick feedback, and a challenge that matches their skill." },
    { ask: "What's the main rule when watching a playtest?", answer: "Keep quiet and don't explain." },
    { ask: "Which reward pattern is hardest to stop?", answer: "Random rewards, as in a slot machine." },
    { ask: "What is a core loop?", answer: "The few actions players repeat all the time. It has to be fun by itself." },
  ]}
/>
