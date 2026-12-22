---
id: ai-architecture-workflow
title: Subagents & Effort Levels
sidebar_label: Subagents & Effort
description: A plain-language guide to when to hand AI work to a helper (a subagent) and how hard to ask the model to think (effort).
tags: [agents, subagents, llm, architecture, reasoning]
---

import { Flow, Choose, Tiers } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Two choices shape how well an AI agent works: **who does the job** and **how hard they think about it**. A **subagent** is a helper with a fresh memory. **Effort** is a dial for how much thinking the model does.

<Flow
  caption="A subagent does the messy work somewhere else and only brings back the answer."
  steps={[
    { title: "You", note: "Ask for something" },
    { title: "Main agent", note: "Keeps the plan" },
    { title: "Subagent", note: "Reads 50 files on its own" },
    { title: "Short summary", note: "All the main agent sees" },
  ]}
/>

## If You Only Remember Four Things

1. **A subagent is like a colleague you send to the library.** You get the summary, not the whole pile of books.
2. **An agent is bad at marking its own homework.** Ask a fresh one to review.
3. **Higher effort is slower and costs more.** It is not automatically better.
4. **Match effort to what goes wrong if it's mistaken.** High stakes, high effort.

## 1. When to Use a Subagent

An agent's memory for one conversation is limited. Fill it with clutter and it starts missing things, so clutter belongs somewhere else.

<Choose
  caption="If none of these fit, just let the main agent do it. Starting a helper costs time and tokens."
  rows={[
    { when: "There is a lot to read", pick: "One subagent to read it", why: "It returns a short summary" },
    { when: "There are several separate jobs", pick: "One subagent for each", why: "They run at the same time" },
    { when: "Something needs an honest review", pick: "A fresh subagent", why: "It has nothing to defend" },
    { when: "You keep repeating the same instructions", pick: "A saved subagent", why: "Its rules are written once" },
  ]}
/>

## 2. How Hard Should It Think?

Think of effort as how long you give someone before they answer. A quick question needs a second. A big decision needs an afternoon.

<Tiers
  caption="Names vary by tool. These are Claude's. Medium or high is the usual default."
  tiers={[
    { range: "Low", title: "Quick jobs", note: "Renaming, sample data, simple questions", level: "good" },
    { range: "Medium", title: "Everyday work", note: "Normal features and small fixes", level: "good" },
    { range: "High", title: "Hard problems", note: "Tricky bugs across many files", level: "ok" },
    { range: "Extra high", title: "Long, hard jobs", note: "Big tasks that run for a while", level: "warn" },
    { range: "Max", title: "Rarely worth it", note: "Slow and costly, often for a small gain", level: "warn" },
  ]}
/>

**Going wrong in both directions:** low effort on a database change can miss something serious. Max effort on a three-line summary wastes time and money.

## 3. Using Both Together

Example: moving a database with 10 million rows, without downtime.

<Flow
  caption="Think hard once at the start, then spend less on the routine steps."
  steps={[
    { value: "Max", title: "Plan it", note: "Mistakes here are expensive" },
    { value: "Medium", title: "Build it", note: "The plan already exists" },
    { value: "Low", title: "Make test data", note: "Nothing important can break" },
    { value: "High", title: "Review it", note: "By a fresh subagent" },
  ]}
/>

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    {
      ask: "Name two good reasons to use a subagent.",
      answer: "Any two of: there's a lot to read, there are separate jobs to run at the same time, something needs a fresh reviewer, or you keep repeating the same instructions.",
    },
    {
      ask: "Why shouldn't an agent review its own work?",
      answer: "It's bad at marking its own homework. A fresh one has nothing to defend.",
    },
    {
      ask: "When is low effort the right choice?",
      answer: "For quick jobs where a mistake doesn't matter much, such as sample data or renaming.",
    },
  ]}
/>

## Extra Details

<details>
<summary>Terms you may run into</summary>

| Term | Meaning |
|---|---|
| **Orchestrator** | The main agent that hands out work |
| **Context window** | How much the model can hold in mind at once |
| **Context noise** | Clutter that crowds out what matters |
| **Fan-out** | Starting several subagents at the same time |
| **Adversarial agent** | A reviewer told to look for problems |

</details>

<details>
<summary>Setting effort</summary>

- **In Claude Code:** type `/effort` followed by a level, such as `/effort high`.
- **In the Claude API:** send `output_config={"effort": "medium"}` with the request.

The levels are `low`, `medium`, `high`, `xhigh` and `max`. Not every model has all five. See the [effort guide](https://platform.claude.com/docs/en/build-with-claude/effort).

</details>
