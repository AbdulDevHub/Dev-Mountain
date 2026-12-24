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

Does your call only fail in the browser? Go to [CORS](#cors-it-only-fails-in-the-browser).

<Flow
  play
  caption="One request, one response."
  steps={[
    { title: "Your app", note: "GET /orders/42" },
    { title: "API", note: "The waiter" },
    { title: "Server", note: "Finds order 42" },
    { title: "Reply", note: "200 OK, and the order" },
  ]}
/>

## If You Only Remember Four Things

1. **The address is a thing, and the verb is what to do with it,** as in `DELETE /orders/42`.
2. **4xx means you made a mistake, and 5xx means the server did.**
3. **Pick REST** unless you have a good reason not to.
4. **Asking twice shouldn't charge someone twice.**

## 1. The Verbs

<div className="lead">

The address says **what**, and the verb says **what to do with it**.

</div>

<div className="stack">

| I want to... | Verb | Example |
| --- | --- | --- |
| Read | `GET` | `GET /orders/42` |
| Create | `POST` | `POST /orders` |
| Replace all of it | `PUT` | `PUT /orders/42` |
| Change part of it | `PATCH` | `PATCH /orders/42` |
| Delete | `DELETE` | `DELETE /orders/42` |

</div>

Create, read, update and delete are often called **CRUD**.

**After the `?` you say how you want it:** `/orders?status=paid&sort=date&limit=20`. The path picks the thing, and the part after the `?` filters, sorts and limits it.

## 2. The Reply Codes

<div className="lead">

The first digit tells you most of it: 2 worked, 3 look elsewhere, 4 your mistake, 5 the server's mistake.

</div>

<Tiers
  caption="The ones you'll see most in each group."
  tiers={[
    { range: "2xx", title: "It worked", note: "200 OK, 201 Created", level: "good" },
    { range: "3xx", title: "Look elsewhere", note: "301 Moved for good", level: "ok" },
    { range: "4xx", title: "Your mistake", note: "401 Not logged in, 403 Not allowed, 404 Not found", level: "warn" },
    { range: "5xx", title: "Our mistake", note: "500 Something broke", level: "bad" },
  ]}
/>

## 3. REST, GraphQL or gRPC?

<div className="lead">

Pick REST unless you have a good reason not to. It's simple, and everyone knows it.

</div>

<Choose
  caption="Who will call your API?"
  rows={[
    { when: "Most APIs, especially public ones", pick: "REST", why: "The usual choice" },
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

The catch is that GraphQL is more work to set up, and harder to cache. How it works is in [GraphQL](./graphql.md).

## 4. Rules of a Good API

<div className="lead">

A good API is safe to call twice, doesn't break old apps, and stops one user from swamping the rest.

</div>

### Safe to Repeat (Idempotent)

Your phone loses signal while you're paying. The app tries again because it can't tell whether the payment went through, and you don't want to pay twice.

**Idempotent** means that doing it twice has the same effect as once. It's like a lift button, where pressing it five times still brings one lift.

- **`GET`, `PUT` and `DELETE`** should already work this way. `GET` should also never change anything.
- **`POST` doesn't.** For payments, send a unique code with each one so the server can spot a repeat. That's called an **idempotency key**.

### Don't Break Old Apps (Versioning)

When a change would break existing apps, add `/v2/products` and leave `/v1/products` working.

### Set a Speed Limit (Rate Limiting)

This stops one user from slowing everyone else down. The ways to do it are in [System Design Fundamentals](./system-design-fundamentals.md#5-rate-limiting-not-too-fast).

### Never Send Everything (Pagination)

A list with a million orders would choke the app and the server. Send one page at a time, with a limit that people can't raise forever:

<div className="stack">

| Way | Looks like | Good to know |
| --- | --- | --- |
| Page number | `?page=3&limit=20` | Simple, but slow far down, and items shift when new ones arrive |
| Cursor | `?after=order_812&limit=20` | "Carry on after this one". Best for long lists that change |

</div>

### Who Are You, and May You?

- **Authentication** is who you are, and a failure is `401`. **Authorization** is what you may do, and a failure is `403`.
- **Check both on every request,** also when the button is hidden in the app. More in [Learn Cybersecurity](../security-privacy/learn-cybersecurity.md).

### CORS: "It Only Fails in the Browser"

Browsers stop a page on `site-a.com` from reading replies from `site-b.com`, unless site B says it's allowed. Site B says so with its **CORS** settings.

So if a call works in the terminal but fails in the browser, this is probably why. **Fix it on the server you're calling**, not in your page. CORS isn't a login, though. Other programs can still call your API, so it needs its own checks.

## Quick Check

Try to answer each one from memory before you look.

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
      answer: "CORS. The server has to say that your page is allowed, so fix it there.",
    },
    {
      ask: "When is GraphQL a better fit than REST?",
      answer: "When different apps need different parts of the same data.",
    },
  ]}
/>

## Extra Details

<details>
<summary>Terms You May Run Into</summary>

| Term | Meaning |
| --- | --- |
| **Endpoint** | One address you can call, such as `/orders` |
| **Payload** | The data you send or get back |
| **JSON** | The usual text format for that data |
| **Over-fetching** | Getting more than you needed |
| **Under-fetching** | Needing several trips to get everything |
| **Protocol Buffers** | The compact format gRPC uses |

</details>
