---
id: langgraph
title: "LangGraph: Draw Your AI App as Steps"
sidebar_label: LangGraph
description: "LangGraph in plain words: steps and arrows for AI apps, with loops, saved chats, and a pause that waits for a person to say yes."
tags: [ai, agents, langgraph, langchain, python]
---

import { Choose, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

LangGraph is a Python library for AI apps that take more than one step. You draw a flowchart in code: each box does one job, and the arrows say what comes next. An arrow can point back, so the app can try again.

<Flow
  play
  caption="The classic example: write, grade, and go again until it's good."
  loop="Not good enough? Back to Write"
  steps={[
    { title: "Start", note: "You give it a topic" },
    { title: "Write", note: "One box, one job" },
    { title: "Grade", note: "Gives a score" },
    { title: "End", note: "The score is high enough" },
  ]}
/>

New to agents? Read [AI Agents](./ai-agents-course-notes.md) first.

## If You Only Remember Five Things

1. **State, nodes, edges.** The state is a shared notepad, a **node** is a box that does a job, and an **edge** is an arrow.
2. **A node returns only what it changed,** not the whole notepad.
3. **Every loop needs a way out.** Count the tries, and stop at a limit.
4. **A checkpointer saves the notepad after every step.** The `thread_id` says whose notepad it is.
5. **`interrupt()` pauses for a person.** Use it before anything you can't undo.

## 1. Do I Need It?

<div className="lead">

Often not. Start with the simplest thing that works, and move down this list only when you must.

</div>

<Choose
  caption="How much do you need?"
  rows={[
    { when: "One question, one answer", pick: "Just call the model" },
    { when: "The same few steps every time", pick: "Plain Python", why: "Three function calls in a row" },
    { when: "The model picks tools by itself", pick: "create_agent", why: "From LangChain. It's built on LangGraph" },
    { when: "Loops, side by side steps, or waiting for a person", pick: "LangGraph" },
  ]}
/>

## 2. The Smallest Useful Graph

<div className="lead">

Describe the notepad, write the boxes, then connect them.

</div>

```bash
uv add langgraph
```

This runs without an AI key, so you can see the parts first:

```python title="post.py"
from typing import TypedDict

from langgraph.graph import END, START, StateGraph


class Post(TypedDict):      # the notepad
    topic: str
    draft: str
    score: int
    tries: int


def write(state: Post):     # a box
    # a real app would ask a model here
    tries = state.get("tries", 0) + 1
    return {"draft": f"{state['topic']}, version {tries}", "tries": tries}


def grade(state: Post):
    return {"score": state["tries"] * 4}


def good_enough(state: Post):   # picks the next arrow
    if state["score"] >= 8 or state["tries"] >= 3:
        return END
    return "write"


builder = StateGraph(Post)
builder.add_node("write", write)
builder.add_node("grade", grade)

builder.add_edge(START, "write")
builder.add_edge("write", "grade")
builder.add_conditional_edges("grade", good_enough, ["write", END])

graph = builder.compile()
print(graph.invoke({"topic": "Tea"}))
# {'topic': 'Tea', 'draft': 'Tea, version 2', 'score': 8, 'tries': 2}
```

- **`add_edge`** always goes the same way.
- **`add_conditional_edges`** asks your function where to go next.
- **`state["tries"] >= 3`** is the way out. Without it, a model that never likes its own work keeps going, and you pay for every turn.

## 3. Steps Side by Side

<div className="lead">

Two arrows from the same box run both boxes at once. If both write to the same field, say how to join the results.

</div>

```python title="review.py"
import operator
from typing import Annotated, TypedDict

from langgraph.graph import START, StateGraph


class Review(TypedDict):
    notes: Annotated[list[str], operator.add]   # add to the list


def spelling(state: Review):
    return {"notes": ["2 typos"]}


def facts(state: Review):
    return {"notes": ["1 wrong date"]}


builder = StateGraph(Review)
builder.add_node("spelling", spelling)
builder.add_node("facts", facts)
builder.add_edge(START, "spelling")
builder.add_edge(START, "facts")

builder.compile().invoke({"notes": []})
# {'notes': ['1 wrong date', '2 typos']}
```

`operator.add` is the **reducer**, the rule for joining an old value and a new one. Normally the new value replaces the old one. Two boxes replacing the same field in the same step stops with `InvalidUpdateError`.

For chats, start from `MessagesState`. It already has a `messages` list that grows.

## 4. An Agent with Tools

<div className="lead">

An agent is a loop of two boxes: the model, and the tools it asks for. LangChain has it ready-made.

</div>

<Flow
  play
  caption="It goes round until the model answers without asking for a tool."
  loop="The result goes back to the model"
  steps={[
    { title: "Question", note: "Do I need an umbrella?" },
    { title: "Model", note: "Asks for the weather tool" },
    { title: "Tool", note: "4 degrees, rain" },
    { title: "Answer", note: "Yes, bring one" },
  ]}
/>

```bash
uv add langchain langchain-anthropic
```

```python title="agent.py"
from langchain.agents import create_agent
from langchain.tools import tool


@tool
def weather(city: str) -> str:
    """Get today's weather in a city."""
    return f"{city}: 4 degrees, rain"


agent = create_agent("anthropic:claude-haiku-5-5", tools=[weather])

question = {"role": "user", "content": "Do I need an umbrella in Toronto?"}
result = agent.invoke({"messages": [question]})
print(result["messages"][-1].content)
```

- **The text in triple quotes matters.** It's how the model knows when to use the tool.
- **The key goes in the environment** (`ANTHROPIC_API_KEY`), never in the code.
- **Other companies work too.** Install their package, and change the name in front of the colon.

## 5. Remember the Chat

<div className="lead">

Add a checkpointer when you compile, and pass a `thread_id` every time you call.

</div>

```python
from langgraph.checkpoint.memory import InMemorySaver

graph = builder.compile(checkpointer=InMemorySaver())

chat = {"configurable": {"thread_id": "sara-1"}}
graph.invoke({"topic": "Tea"}, chat)
graph.get_state(chat).values   # the saved notepad
```

A new `thread_id` starts an empty notepad. The same one carries on.

<Choose
  caption="Where should it be saved?"
  rows={[
    { when: "Trying things out", pick: "InMemorySaver", why: "Gone when the program stops" },
    { when: "An app on one computer", pick: "SqliteSaver", why: "uv add langgraph-checkpoint-sqlite" },
    { when: "A real website", pick: "PostgresSaver", why: "uv add langgraph-checkpoint-postgres" },
  ]}
/>

:::warning Check Whose Chat It Is
Anyone who can send a `thread_id` can open that chat. Look it up from the person who logged in, and don't trust the one the browser sends.
:::

This remembers one chat. Facts to keep across all of a person's chats, such as their name, belong in a **store** or in your own database.

## 6. Ask a Person First

<div className="lead">

`interrupt()` stops the graph and saves it. It can wait a minute or a week, and `Command(resume=...)` brings the answer back.

</div>

You need the SQLite saver for this one:

```bash
uv add langgraph-checkpoint-sqlite
```

```python title="approve.py"
import sqlite3
from typing import TypedDict

from langgraph.checkpoint.sqlite import SqliteSaver
from langgraph.graph import START, StateGraph
from langgraph.types import Command, interrupt


class Email(TypedDict):
    text: str
    sent: bool


def send(state: Email):
    answer = interrupt({"question": "Send this?", "text": state["text"]})
    if answer == "yes":
        print("Sending:", state["text"])   # only after the yes
        return {"sent": True}
    return {"sent": False}


builder = StateGraph(Email)
builder.add_node("send", send)
builder.add_edge(START, "send")

saver = SqliteSaver(sqlite3.connect("chats.db", check_same_thread=False))
graph = builder.compile(checkpointer=saver)

chat = {"configurable": {"thread_id": "email-1"}}
graph.invoke({"text": "See you at 5"}, chat)     # stops and waits
graph.invoke(Command(resume="yes"), chat)        # sends it
```

**The trap:** after the answer, the box runs again **from its first line**. Anything above `interrupt()` happens twice, so never send, pay or save there.

## When It Breaks

<Choose
  caption="What went wrong?"
  rows={[
    { when: "InvalidUpdateError", pick: "Add a reducer", why: "Two boxes wrote the same field at once" },
    { when: "GraphRecursionError", pick: "Fix the way out", why: "The loop never reached END" },
    { when: "It forgot the chat", pick: "Same thread_id?", why: "And is there a checkpointer?" },
    { when: "It forgot after a restart", pick: "Not InMemorySaver", why: "Save to SQLite or Postgres" },
    { when: "Something was sent twice", pick: "Move it below interrupt()" },
  ]}
/>

To see what happened inside, print each step as it finishes:

```python
for step in graph.stream({"topic": "Tea"}, chat, stream_mode="updates"):
    print(step)
```

**LangSmith** shows the same thing as a web page, with the cost and time of each step. It sends your prompts to their servers, so check that's fine first.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What are the three parts of a graph?", answer: "State (the notepad), nodes (the boxes) and edges (the arrows)." },
    { ask: "What does a node return?", answer: "Only the fields it changed." },
    { ask: "Two boxes run at once and both add notes. What do you need?", answer: "A reducer, such as operator.add, that says how to join them." },
    { ask: "What does thread_id do?", answer: "It says which saved chat to carry on." },
    { ask: "Why must nothing important come before interrupt()?", answer: "The box runs again from its first line after the answer, so it would happen twice." },
  ]}
/>

**Watch it explained:** [Agentic AI Complete Course](https://www.youtube.com/watch?v=Zy7EXDONlTY&t=23427s) (freeCodeCamp.org, over 24 hours). LangGraph starts at 6:30:27, saving chats is at 12:43:49, and asking a person first is at 17:50:27.

**Go deeper:** the [LangGraph docs](https://docs.langchain.com/oss/python/langgraph/overview).
