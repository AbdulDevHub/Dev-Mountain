---
title: MCP Fundamentals
sidebar_label: MCP
description: What the Model Context Protocol is in plain words, how it plugs AI into other apps, and how to build a tiny server in Python.
tags: [mcp, ai-agents, tools, python]
---

import { Flow, Compare, Choose } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

**MCP** (Model Context Protocol) is a standard way to plug an AI into other apps, such as your calendar, files or GitHub. Think of **USB**: before it, every gadget needed its own cable, and now one plug fits everything.

<Flow
  play
  caption="The AI app only needs to know MCP. The server deals with each service's quirks."
  steps={[
    { title: "AI app", note: "Such as Claude Code" },
    { title: "MCP client", note: "The socket, built into the app" },
    { title: "MCP server", note: "The plug, one for each service" },
    { title: "The service", note: "GitHub, calendar, files" },
  ]}
/>

## If You Only Remember Five Things

1. **MCP is USB for AI,** with one standard plug instead of custom wiring.
2. **A server offers three things:** tools, resources and prompts. Tools are by far the most used.
3. **Servers run on your computer or on the web,** and the messages are the same.
4. **The AI app is in charge,** so a server has to ask it for anything extra.
5. **Only connect servers you trust,** because they can see and do real things.

## 1. Why It Exists

<div className="lead">

Without a standard, every AI app needs its own code for every service. With one, each service is built once.

</div>

<Compare
  caption="Connecting an AI to three airlines."
  items={[
    { title: "Without MCP", text: "Airline A: custom code\nAirline B: different custom code\nAirline C: different again", note: "Repeated for every AI app", level: "bad" },
    { title: "With MCP", text: "Airline A: MCP server\nAirline B: MCP server\nAirline C: MCP server", note: "Works in any app that speaks MCP", level: "good" },
  ]}
/>

## 2. What a Server Offers

<div className="lead">

**Tools** let the AI do things, **resources** let it read things, and **prompts** are requests you can reuse.

</div>

<div className="stack">

| Type | What it is | Who decides to use it | Travel example |
|---|---|---|---|
| **Tools** | Things it can *do* | The AI | Search flights, book a seat |
| **Resources** | Things it can *read* | The app | Your bookings, the baggage rules |
| **Prompts** | Ready-made requests | You | "Plan me a cheap trip" |

</div>

## 3. Where a Server Runs

<div className="lead">

Run it on your own computer if it's only for you, and on the web if other people need it.

</div>

<Choose
  caption="The server offers the same things either way. Only the connection changes."
  rows={[
    { when: "It's just for me, on this computer", pick: "stdio", why: "The app starts the server in the background" },
    { when: "Other people or computers need it", pick: "Streamable HTTP", why: "It runs like a website, at an address" },
  ]}
/>

## 4. Build a Tiny One

<div className="lead">

You write a normal function. Its name, description and types tell the AI how to use it.

</div>

This one gives an AI a single tool, which adds two numbers:

```python
from mcp.server import MCPServer

mcp = MCPServer("Demo")

@mcp.tool()
def add(a: int, b: int) -> int:
    """Add two numbers."""
    return a + b

if __name__ == "__main__":
    mcp.run()  # on this computer (stdio)
    # mcp.run(transport="streamable-http", port=8000)  # over the web
```

:::note Older guides look different
Version 2 of the Python kit renamed `FastMCP` to `MCPServer`. If a tutorial starts with `from mcp.server.fastmcp import FastMCP`, it was written for version 1.
:::

<details>
<summary>Adding a Resource and a Prompt</summary>

```python
@mcp.resource("greeting://{name}")
def greeting(name: str) -> str:
    """Greet someone by name."""
    return f"Hello, {name}!"

@mcp.prompt()
def summarize(text: str) -> str:
    """Summarize a piece of text in one sentence."""
    return f"Summarize the following text in one sentence:\n\n{text}"
```

</details>

## 5. When a Server Needs Something Back

<div className="lead">

A server can't freely use your files, your AI or you. If it needs one of those, it asks the app, and the app decides.

</div>

<Choose
  caption="Like a contractor in your house: they ask before opening a door."
  rows={[
    { when: "Which folders may I use?", pick: "Roots", why: "The app replies with a list" },
    { when: "Can the AI write something for me?", pick: "Sampling", why: "The app runs it, so you control the cost" },
    { when: "Can I ask the person a question?", pick: "Elicitation", why: "The app shows a small form" },
  ]}
/>

Not every app supports these three, and how they are coded has changed between versions. Check the [Python kit's docs](https://github.com/modelcontextprotocol/python-sdk) before using them.

For slow jobs, a server can also **report progress**, so you see a progress bar while you wait.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    {
      ask: "What everyday thing is MCP like, and why?",
      answer: "USB. One standard plug works everywhere, instead of custom wiring for each app.",
    },
    {
      ask: "What three things can a server offer?",
      answer: "Tools (things it can do), resources (things it can read) and prompts (ready-made requests).",
    },
    {
      ask: "The server is just for you, on your own computer. stdio or HTTP?",
      answer: "stdio. HTTP is for when other people or computers need it.",
    },
  ]}
/>

## Extra Details

<details>
<summary>MCP, RAG and Tool Calling: What's the Difference?</summary>

| | In plain words |
|---|---|
| **Tool calling** | The AI's ability to ask for something to be done |
| **MCP** | A standard plug, so those tools work in any app |
| **[RAG](./rag-fundamentals.md)** | Finding the right document for the AI to read |

They work together. An MCP server can offer a tool that does a RAG search.

</details>

<details>
<summary>Terms You May Run into</summary>

<div className="stack">

| Term | Meaning |
|---|---|
| **JSON-RPC** | The message format MCP uses: a request with a name and details, then a reply |
| **Transport** | How messages travel: stdio or HTTP |
| **stdio** | Two programs on one computer passing text to each other |
| **Stateless** | The server remembers nothing between requests. Easier to run for many people. |
| **Stateful** | The server keeps track of each connection |

</div>

</details>

**Official site:** [modelcontextprotocol.io](https://modelcontextprotocol.io)
