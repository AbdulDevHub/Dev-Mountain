---
id: api-design-fundamentals
title: API Design Fundamentals
sidebar_label: API Design
description: What an API is in plain words, how requests and status codes work, when to use REST, GraphQL or gRPC, and the rules of a good one.
tags: [system-design, interview-prep]
---

import { Flow, Choose, Tiers, Compare } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

An **API** is how one program asks another for something. Think of a waiter: you order from the menu, they go to the kitchen, and they bring back your food. You never need to know how the kitchen works.

<Flow
  caption="One request, one response."
  steps={[
    { title: "Your app", note: "GET /orders/42" },
    { title: "API", note: "The waiter" },
    { title: "Server", note: "Finds order 42" },
    { title: "Reply", note: "200 OK, and the order" },
  ]}
/>

## If You Only Remember Four Things

1. **The address is a thing, the verb is what to do with it.** `DELETE /orders/42`.
2. **4xx means you made a mistake. 5xx means the server did.**
3. **Pick REST** unless you have a good reason not to.
4. **Asking twice shouldn't charge someone twice.**

## 1. The Verbs

| I want to... | Verb | Example |
| --- | --- | --- |
| Read | `GET` | `GET /orders/42` |
| Create | `POST` | `POST /orders` |
| Replace all of it | `PUT` | `PUT /orders/42` |
| Change part of it | `PATCH` | `PATCH /orders/42` |
| Delete | `DELETE` | `DELETE /orders/42` |

Create, read, update and delete are often called **CRUD**.

## 2. The Reply Codes

<Tiers
  caption="The first digit tells you most of it."
  tiers={[
    { range: "2xx", title: "It worked", note: "200 OK, 201 Created", level: "good" },
    { range: "3xx", title: "Look elsewhere", note: "301 Moved for good", level: "ok" },
    { range: "4xx", title: "Your mistake", note: "401 Not logged in, 403 Not allowed, 404 Not found", level: "warn" },
    { range: "5xx", title: "Our mistake", note: "500 Something broke", level: "bad" },
  ]}
/>

## 3. REST, GraphQL or gRPC?

<Choose
  caption="Three styles of API."
  rows={[
    { when: "Most APIs, especially public ones", pick: "REST", why: "Simple, and everyone knows it" },
    { when: "Phone and web need different parts of the same data", pick: "GraphQL", why: "You list exactly what you want" },
    { when: "My own servers talking to each other, fast", pick: "gRPC", why: "Small and quick, but people can't read it" },
  ]}
/>

<Compare
  caption="You want a user's name and their latest post."
  items={[
    { title: "REST", text: "GET /users/7\nGET /users/7/posts", note: "A set menu: may take two trips and bring extras", level: "ok" },
    { title: "GraphQL", text: "{ user(id: 7) {\n    name\n    posts(last: 1) { title }\n} }", note: "Order by the item: one trip, only what you asked for", level: "ok" },
  ]}
/>

GraphQL is more work to set up and harder to cache.

## 4. Rules of a Good API

### Safe to Repeat (Idempotent)

Your phone loses signal while paying. Did it go through? The app tries again, and you don't want to pay twice.

**Idempotent** means doing it twice has the same effect as once. Like a lift button: pressing it five times still brings one lift.

- `GET`, `PUT` and `DELETE` should already work this way. `GET` should also never change anything.
- `POST` doesn't. For payments, send a unique code with each one so the server can spot a repeat (an **idempotency key**).

### Don't Break Old Apps (Versioning)

When a change would break existing apps, add `/v2/products` and leave `/v1/products` working.

### Set a Speed Limit (Rate Limiting)

Stop one user from swamping everyone else. The ways to do it are in [System Design Fundamentals](./system-design-fundamentals.md).

### CORS: "It Only Fails in the Browser"

Browsers stop a page on `site-a.com` from reading replies from `site-b.com`, unless site B says it's allowed. Site B does that with **CORS** settings.

If a call works in the terminal but fails in the browser, this is probably why. **Fix it on the server you're calling**, not in your page.

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    {
      ask: "You get a 404, then a 500. Whose mistake is each one?",
      answer: "4xx is a mistake in the request. 5xx is the server's.",
    },
    {
      ask: "What does idempotent mean?",
      answer: "Doing it twice has the same effect as doing it once.",
    },
    {
      ask: "A call works in the terminal but fails in the browser. What's the likely cause?",
      answer: "CORS. Fix it on the server you're calling.",
    },
    {
      ask: "When is GraphQL a better fit than REST?",
      answer: "When different apps need different parts of the same data.",
    },
  ]}
/>

## Extra Details

<details>
<summary>Terms you may run into</summary>

| Term | Meaning |
| --- | --- |
| **Endpoint** | One address you can call, such as `/orders` |
| **Payload** | The data you send or get back |
| **JSON** | The usual text format for that data |
| **Over-fetching** | Getting more than you needed |
| **Under-fetching** | Needing several trips to get everything |
| **Protocol Buffers** | The compact format gRPC uses |

</details>
