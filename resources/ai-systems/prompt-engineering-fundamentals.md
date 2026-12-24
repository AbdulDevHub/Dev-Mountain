---
id: prompt-engineering-fundamentals
title: Prompt Engineering Fundamentals
sidebar_label: Prompt Engineering
description: How to ask an AI for what you want in plain words, with before and after examples, tool use, and getting clean data back.
tags: [prompt-engineering, claude, api, tool-use]
---

import { Flow, Compare, Choose } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

A **prompt** is what you tell the AI, and prompt engineering just means being clear. Imagine a smart new coworker who knows nothing about your project: whatever you don't say, they have to guess.

Getting bad answers right now? Go to [Which One Do I Need?](#2-which-one-do-i-need)

<Compare
  caption="Same task. The second one leaves nothing to guess."
  items={[
    { title: "Vague", text: "Summarize this.", note: "How long? For whom? About what?", level: "bad" },
    { title: "Clear", text: "Summarize this report in 3 bullets for a busy manager. Focus on costs.", note: "Length, reader and focus are all there", level: "good" },
  ]}
/>

## If You Only Remember Five Things

1. **Say who it's for, how long, and what format.**
2. **Show an example** instead of describing one.
3. **Separate your instructions from your material**, so it knows which is which.
4. **Say what to do when something is missing,** or it may make it up.
5. **For hard problems, let it think before it answers.**

## 1. Four Techniques That Work

<div className="lead">

Give it a role, label the parts, show examples and let it think. Most good prompts use one or two of these.

</div>

### Give It a Role

The **system prompt** is a standing instruction that applies to the whole chat, like a job description. Put the rules that never change there, and the actual question in your message.

```text
System:  You review code. Only mention bugs and security problems. Be brief.
You:     Review this function: ...
```

### Label the Parts

Put tags around each piece, like labels on boxes, because otherwise the AI can mistake your document for an instruction. You can make up the tag names.

```text
Summarize the document in 3 bullets.

<document>
...the long text...
</document>
```

### Show Examples

Two or three examples beat a paragraph of explanation. Include an awkward case as well as an easy one. This is called **few-shot** prompting.

```text
Is this review positive, negative or neutral?

"This changed my life!"   -> positive
"It arrived on time."     -> neutral
"Broke after a day."      ->
```

### Let It Think

People do better on hard problems with scrap paper, and so does AI. Ask for the reasoning first and the answer second, which is called **chain of thought**.

```text
Work through this step by step, then give the final answer
on its own line.
```

Many newer models already think before answering. With those, turn up the **effort** setting instead (see [Subagents & Effort](./ai-architecture-workflow.md)).

## 2. Which One Do I Need?

<div className="lead">

Look at what's going wrong, and pick the technique that fixes it.

</div>

<Choose
  caption="What is going wrong?"
  rows={[
    { when: "The tone or rules keep slipping", pick: "Give it a role", why: "Put them in the system prompt" },
    { when: "It mixes up my text and my request", pick: "Label the parts", why: "Wrap the text in tags" },
    { when: "The format is wrong", pick: "Show examples", why: "Two or three is enough" },
    { when: "It gets hard questions wrong", pick: "Let it think", why: "Or raise the effort" },
    { when: "My program can't read the answer", pick: "Ask for structured output", why: "See section 4" },
  ]}
/>

## 3. Letting It Use Tools

<div className="lead">

The AI never runs a tool itself. It asks, your code does the work, and you send back the result.

</div>

When you build an app, you can offer the AI tools, such as "look up the weather":

<Flow
  play
  caption="Keep going until it stops asking for tools."
  loop="Needs another tool? Go again"
  steps={[
    { title: "You send", note: "The question and a list of tools" },
    { title: "AI asks", note: "Use get_weather for Toronto" },
    { title: "You run it", note: "Your own code" },
    { title: "You reply", note: "With the result" },
  ]}
/>

<details>
<summary>The Code (Python)</summary>

```python
import anthropic

client = anthropic.Anthropic()

# Describe the tool so the AI knows when and how to ask for it
tools = [{
    "name": "get_weather",
    "description": "Get the current weather for a city",
    "input_schema": {
        "type": "object",
        "properties": {"city": {"type": "string"}},
        "required": ["city"],
    },
}]

def run_tool(name, args):
    if name == "get_weather":
        return f"Rain, 8 C in {args['city']}"  # your real code goes here
    raise ValueError(f"Unknown tool: {name}")

question = "Do I need an umbrella in Toronto?"
messages = [{"role": "user", "content": question}]

while True:
    response = client.messages.create(
        model="claude-sonnet-5-6",
        max_tokens=4096,
        tools=tools,
        messages=messages,
    )
    # Save the AI's whole reply, unchanged
    messages.append({"role": "assistant", "content": response.content})

    if response.stop_reason != "tool_use":
        break  # no more tools needed

    # It can ask for several tools at once, so answer all of them
    results = [
        {
            "type": "tool_result",
            "tool_use_id": block.id,
            "content": run_tool(block.name, block.input),
        }
        for block in response.content
        if block.type == "tool_use"
    ]
    messages.append({"role": "user", "content": results})

for block in response.content:
    if block.type == "text":
        print(block.text)
```

**A common mistake** is saving only the text of the AI's reply. Save all of it, or the next request fails because the tool request is missing.

</details>

## 4. Getting Clean Data Back

<div className="lead">

If a program will read the answer, hand over a form and let the AI fill it in. This is called **structured output**.

</div>

<Compare
  caption="The task: get the product details from a web page."
  items={[
    { title: "Before", text: "Prompt: Get the name, price and rating from this page.\n\nAnswer: Sure! The product is a Wireless Mouse and it costs about $20...", note: "Different every time, and hard for code to read", level: "bad" },
    { title: "After", text: "Prompt: the same, plus a form with name, price and rating.\n\nAnswer:\nname: Wireless Mouse\nprice: 19.99\nrating: none", note: "Same shape every time, and it doesn't invent a rating", level: "good" },
  ]}
/>

<details>
<summary>The Code (Python)</summary>

```python
import anthropic
from pydantic import BaseModel

client = anthropic.Anthropic()

# The form to fill in. "| None" means it may be left empty.
class Product(BaseModel):
    name: str | None
    price: float | None
    rating: float | None

html = "<h1>Wireless Mouse</h1><span>$19.99</span>"
rules = (
    "Only use what is on the page. "
    "Leave a field empty if it is missing. Never guess."
)
request = f"Get the product details.\n\n<page>{html}</page>"

response = client.messages.parse(
    model="claude-sonnet-5-6",
    max_tokens=4096,
    system=rules,
    messages=[{"role": "user", "content": request}],
    output_format=Product,
)
print(response.parsed_output)
```

Older guides start the AI's reply with `{` to force this (called **prefilling**). Claude models after 4.5 reject that. See [structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs).

</details>

## Try It

<div className="lead">

Take a prompt you use often, improve it, and run the old and new versions side by side.

</div>

Add who it's for, one example, and what to do when something is missing.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    {
      ask: "Your prompt says \"Summarize this.\" What three things are missing?",
      answer: "Who it's for, how long it should be, and what to focus on or what format to use.",
    },
    {
      ask: "Why put tags around a document you paste in?",
      answer: "So the AI can tell your instructions apart from your material.",
    },
    {
      ask: "The format keeps coming out wrong. What should you add?",
      answer: "Two or three examples, including an awkward one. They beat a long description.",
    },
    {
      ask: "A program has to read the answer. What do you ask for?",
      answer: "Structured output: a form for the AI to fill in.",
    },
  ]}
/>

## Extra Details

<details>
<summary>A Prompt for Big Jobs, and What to Learn from It</summary>

This asks a coding agent to build a whole game with a team of helpers:

```text
I want you to build a first-person shooter at the level of the most recent Call of Duty games. It should be utterly perfect, visually beautiful, with every single thing done at AAA quality—from textures to physics to anything you could think of.

Fan out sub-agents and have sub-agents tackle each one individually so that the game is utterly perfect. You should /loop on each item and have a separate sub-agent check it visually to ensure it looks triple A. That separate sub-agent should be a really harsh critic, and if it doesn't look triple A, it should keep going.

Don't stop until each sub-agent is utterly wowed with the quality when compared with the actual Call of Duty game. It should literally compare them side by side blind and say which one looks better. Do this in ThreeJS. /loop until it's utterly perfect. Fan out sub-agents and ultracode.
```

<div className="stack">

| Worth copying | Watch out |
|---|---|
| Splits the work between helpers | No limit on time or cost, so set a maximum number of rounds |
| A separate, harsh reviewer | "Utterly perfect" never happens |
| Compares with something real | Ask for an original game, not a copy |

</div>

</details>

<details>
<summary>Terms You May Run into</summary>

<div className="stack">

| Term | Meaning |
|---|---|
| **System prompt** | Standing instructions for the whole chat |
| **Few-shot** | Giving a few examples |
| **Chain of thought** | Reasoning step by step before answering |
| **Tool use** | The AI asking your code to do something |
| **Schema** | The description of a form: its fields and their types |
| **Prompt injection** | Text in a document or web page that tries to trick the AI into following it |

</div>

</details>
