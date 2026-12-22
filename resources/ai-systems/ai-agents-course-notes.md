---
id: ai-agents-for-beginners-openclaw
title: AI Agents for Beginners
sidebar_label: AI Agents
description: What an AI agent is in plain words, how it loops, remembers and uses tools, when not to use one, and how the OpenClaw agent is built.
tags: [ai-agents, llm, openclaw, notes]
---

import { Flow, Choose } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

A chatbot can only talk. An **agent** can *do* things: search the web, send an email, run code. It is a language model that has been given tools and is allowed to keep going until the job is done.

<Flow
  caption="This loop is what makes something an agent."
  loop="Not finished? Go again"
  steps={[
    { title: "Think", note: "What should I do next?" },
    { title: "Act", note: "Use a tool" },
    { title: "Look", note: "What came back?" },
  ]}
/>

## If You Only Remember Five Things

1. **A language model guesses the next word.** It does not look things up, so it can be confidently wrong.
2. **Agent = model + tools + memory + instructions + a loop.**
3. **The model never runs anything itself.** It asks, and your code does it.
4. **The model forgets everything between messages.** Your app sends the whole chat again each time.
5. **Use the simplest thing that works.** If you can write the steps down in advance, you don't need an agent.

## 1. What a Language Model Is

A **large language model** (LLM) read a huge amount of text and learned which words tend to follow which. It writes one small piece at a time. Those pieces are called **tokens**, and each is roughly a short word.

| Good at | Bad at |
|---|---|
| Writing, summarizing, translating | Exact math |
| Explaining and brainstorming | Knowing anything after its training date |
| Writing code | Admitting it doesn't know |

When it makes something up, that is called a **hallucination**. Tools help with this, because the model can check instead of guess.

**The context window** is how much it can hold in mind at once, like the size of a desk. When the desk is full, something has to come off.

**Temperature** is how adventurous it is. Low gives nearly the same answer every time, which suits data and code. High gives variety, which suits creative writing. Some newer models no longer let you change it.

## 2. What Makes an Agent

| Part | Compare it to a new employee | Example |
|---|---|---|
| **Model** | Their brain | Claude, GPT |
| **Tools** | Their computer and phone | Web search, calendar, running code |
| **Memory** | Their notebook | This chat, plus saved facts |
| **System prompt** | Their job description | "Be brief. Ask before sending email." |
| **Loop** | Working until it's done | Think, act, look, repeat |

### How It Uses a Tool

<Flow
  caption="The model only fills in a request form. Your program does the real work."
  steps={[
    { title: "You ask", note: "\"Is it raining in Toronto?\"" },
    { title: "Model requests", note: "Run get_weather for Toronto" },
    { title: "Your code runs it", note: "Calls the weather service" },
    { title: "Result goes back", note: "\"Rain, 8 °C\"" },
    { title: "Model answers", note: "\"Yes, take an umbrella\"" },
  ]}
/>

This is called **tool calling** or **function calling**. There is code for it on the [Prompt Engineering](./prompt-engineering-fundamentals.md) page.

## 3. Do I Need an Agent?

A **workflow** follows steps you wrote. An **agent** decides its own steps. Workflows are cheaper and more predictable.

<Choose
  caption="Most real products mix the two."
  rows={[
    { when: "I know every step in advance", pick: "Workflow", why: "Such as: read invoice, extract total, save it" },
    { when: "The steps depend on what it finds", pick: "Agent", why: "Such as: find out why this test fails" },
    { when: "Costs must stay low", pick: "Workflow", why: "Or an agent with strict limits" },
  ]}
/>

## 4. How It Remembers

| | Short-term memory | Long-term memory |
|---|---|---|
| **Like** | What's on your desk | A filing cabinet |
| **Holds** | This conversation | Facts from past ones |
| **Lives in** | The context window | A file or database |
| **Problem** | It fills up | Finding the right thing |

When short-term memory fills up, the agent can **drop** the oldest messages or **summarize** them. Long-term memory often uses a database that searches by meaning, explained on the [RAG](./rag-fundamentals.md) page.

## 5. Teams of Agents

One agent with too many jobs gets muddled, so you can split the work.

<Choose
  caption="Three common ways to organize a team."
  rows={[
    { when: "Different kinds of jobs come in", pick: "A manager with specialists", why: "The manager hands out the work" },
    { when: "Each step builds on the last", pick: "An assembly line", why: "Research, then write, then edit" },
    { when: "The decision is hard", pick: "A debate", why: "Agents argue opposite sides" },
  ]}
/>

The course builds a manager team: **Zippy** takes requests and passes them to **Savvy** (web research), **Meshy** (memory) or **Cody** (writing and running code).

## 6. Keeping It Safe

| What goes wrong | What helps |
|---|---|
| It loops forever | A maximum number of steps |
| It spends too much | A token limit |
| A tool fails | Show it the error and let it try again |
| It does something risky | Ask a person first, such as before sending or deleting |
| It runs bad code | Run code in a **sandbox**, a sealed-off space |

## 7. A Real One: OpenClaw

OpenClaw is an open-source agent studied at the end of the course. The main lesson is that its instructions are **not one long text**. They are put together fresh each time from the pieces that are needed.

<Flow
  caption="Real agents build their instructions like software, not like a letter."
  steps={[
    { title: "Always", note: "Who it is, its tools, safety rules" },
    { title: "If needed", note: "Skills, your profile, memories, files" },
    { title: "Final prompt", note: "Sent to the model" },
  ]}
/>

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    {
      ask: "What does an agent have that a chatbot doesn't?",
      answer: "Tools, and a loop that lets it keep going until the job is done.",
    },
    {
      ask: "Who actually runs a tool, the model or your code?",
      answer: "Your code. The model only asks for it and then reads the result.",
    },
    {
      ask: "You can write down every step in advance. Agent or workflow?",
      answer: "Workflow. It's cheaper and more predictable.",
    },
    {
      ask: "Why does the app send the whole chat again with every message?",
      answer: "The model remembers nothing between messages.",
    },
  ]}
/>

## Extra Details

<details>
<summary>Terms you may run into</summary>

| Term | Meaning |
|---|---|
| **ReAct** | "Reason + Act": the think, act, look loop |
| **Transformer** | The design behind modern language models. It looks at all the words together instead of one by one. |
| **GPT** | Generative Pre-trained Transformer: writes text, trained beforehand, built on that design |
| **Stateless** | Remembers nothing between requests |
| **Handoff** | One agent passing a job, and only the notes it needs, to another |
| **Human in the loop** | A person approves the important steps |

</details>

<details>
<summary>Prompt tricks used in real agents</summary>

- **Look first:** tell it to check its memory and tools before answering.
- **Show right and wrong:** put a good and a bad example side by side.
- **Ask twice:** repeat the question at the end of a long message.
- **Think, then answer:** ask for the reasoning and the final answer in separate sections.

</details>

**Source:** [AI Agents for Beginners: OpenClaw Case Study](https://www.youtube.com/watch?v=AZDSpS5v57w) by Mumshad Mannambeth (freeCodeCamp and KodeKloud).
