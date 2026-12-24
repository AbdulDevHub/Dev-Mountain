---
id: copying-network-requests-for-ai
title: Copying Network Requests for AI
sidebar_label: Copying Network Requests
description: How to copy a web request from your browser so an AI assistant can help you debug it, and what to remove first.
tags: [ai, devtools, curl, har, debugging, network]
---

import { Flow, Choose } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

When a website misbehaves, the answer is usually in the messages between your browser and the server. Your browser can record them all, and you can copy one for an AI to read.

<Flow
  play
  caption="Open the developer tools first, then reload, or there is nothing recorded."
  steps={[
    { title: "Press F12", note: "Opens developer tools" },
    { title: "Network tab", note: "Then reload the page" },
    { title: "Right-click", note: "The request that failed (often red)" },
    { title: "Copy", note: "Pick a format below" },
    { title: "Clean it", note: "Remove secrets, then paste" },
  ]}
/>

:::warning Remove secrets first
Copied requests often include your **login cookie**, which can let someone into your account without a password. Delete anything beside `Cookie`, `Authorization`, `token`, `password` or `key` before you paste.
:::

## Which One Do I Copy?

<div className="lead">

Start with **Copy as cURL**, which is enough most of the time.

</div>

<Choose
  caption="What do you want the AI to look at?"
  rows={[
    { when: "One request is failing", pick: "Copy as cURL", why: "The address, headers and data you sent, as one command" },
    { when: "I only need what was sent or returned", pick: "Payload or Response tab", why: "Payload is what you sent. Response is what came back." },
    { when: "The whole page is slow or confusing", pick: "Copy all as HAR", why: "A log of every request. Pick the sanitized version if offered." },
  ]}
/>

cURL leaves out the reply, so copy the **Response** tab as well when the reply is the problem.

**On Windows**, choose **Copy as cURL (bash)** for Git Bash or **(cmd)** for Command Prompt. If you're pasting it to an AI, either one works.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    {
      ask: "Which copy option do you start with?",
      answer: "Copy as cURL. It has the address, headers and data you sent, which is enough most of the time.",
    },
    {
      ask: "What must you remove before pasting?",
      answer: "Anything secret: cookies, Authorization, tokens, passwords and keys.",
    },
    {
      ask: "What does cURL leave out?",
      answer: "The reply. Copy the Response tab too if that's where the problem is.",
    },
  ]}
/>
