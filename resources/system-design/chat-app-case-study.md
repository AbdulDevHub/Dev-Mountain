---
id: chat-app-case-study
title: "Case Study: A Chat App"
sidebar_label: Chat App Case Study
description: "Design an app like WhatsApp step by step: messages that arrive at once, phones that are offline, groups, photos and the two ticks."
tags: [system-design, interview-prep, websockets]
---

import { Flow, Choose, Bars } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

A chat app is a post office that never closes. If you're home, the letter is handed to you at once. If you're out, it waits in your box, and it must never get lost.

<Flow
  play
  caption="Ana writes to Ben, and Ben is online."
  steps={[
    { title: "Ana's phone", note: "Sends the message" },
    { title: "Ana's server", note: "Puts it somewhere safe first" },
    { title: "Lookup", note: "Which server is Ben on?" },
    { title: "Ben's server", note: "Passes it on" },
    { title: "Ben's phone", note: "Says \"got it\"" },
  ]}
/>

It follows the steps from [Answering an Interview Question](./system-design-fundamentals.md#7-answering-an-interview-question).

## If You Only Remember Five Things

1. **Keep a line open** to every phone, so the server can speak first.
2. **Remember who is on which server,** or you can't find them.
3. **Save first, then deliver.** A saved message can always be sent again.
4. **Offline people have an inbox.** It empties when they come back.
5. **Photos never go through the chat servers.** Only a link does.

## 1. Ask and Estimate

<div className="lead">

Messages are tiny, but there are a huge number of them, and nearly all of the work is writing.

</div>

What must it do? One-to-one and group chats, offline delivery, photos, ticks and "last seen". For an app with 500 million daily users who send 20 messages each:

<Bars
  caption="Plan for the busiest moment, not the average. New Year's Eve is worse still."
  bars={[
    { label: "Average", value: 115, display: "115,000 a second" },
    { label: "Busy hour", value: 400, display: "about 400,000 a second" },
  ]}
/>

At about 1 KB each, that's 10 TB of new messages a day. So one database won't do, and you should ask how long messages must be kept.

## 2. Keep a Line Open

<div className="lead">

Normal web requests only work when the phone asks. Chat needs the server to speak first, so use a **WebSocket**, a line that stays open both ways.

</div>

<Choose
  caption="How does a new message reach the phone?"
  rows={[
    { when: "Ask every few seconds (polling)", pick: "Wasteful", why: "The answer is nearly always \"nothing new\"" },
    { when: "Ask, and the server waits to answer (long polling)", pick: "OK as a backup", why: "But it reconnects after every message" },
    { when: "One line that stays open (WebSocket)", pick: "Best for chat", why: "Instant, both ways" },
  ]}
/>

An open line belongs to one server. So keep a fast shared list, usually in Redis, that says "Ben is on server 7". When a server dies, its phones connect to another one and the list is updated.

## 3. When Ben Is Offline

<div className="lead">

The message waits in Ben's inbox, and his phone gets a notification. When he opens the app, the inbox is sent and emptied.

</div>

The inbox is kept in Redis, a very fast store in memory, with a copy in the database in case Redis stops.

<Flow
  play
  caption="Nothing is removed from the inbox until the phone says it has it."
  steps={[
    { title: "Not on any server", note: "So he's offline" },
    { title: "Inbox", note: "The message waits here" },
    { title: "Notification", note: "Sent by Apple or Google" },
    { title: "Ben opens the app", note: "Gets everything waiting" },
    { title: "\"Got it\"", note: "Now it leaves the inbox" },
  ]}
/>

**Saving takes a queue too.** The chat server puts each message in a queue such as Kafka, and workers write them to the database in batches. That way a busy moment makes saving slower, but never loses anything.

**What if "got it" gets lost?** The message is sent again, so Ben's phone may get it twice. Every message has its own ID, and the phone ignores one it already has.

### The Two Ticks

<div className="stack">

| Tick | What happened |
| --- | --- |
| **Sent** ✓ | Your server has it safely |
| **Delivered** ✓✓ | Their phone said "got it" |
| **Read** ✓✓ in colour | They opened the chat |

</div>

Each tick is just a small message going back the other way.

## 4. Groups

<div className="lead">

Save the message once, then deliver it to each member separately. Sending one thing to many people is called **fan-out**.

</div>

<Flow
  play
  caption="Members are handled at the same time, not one after another."
  steps={[
    { title: "One message", note: "Saved once" },
    { title: "Who's in the group?", note: "Look up the members" },
    { title: "Online members", note: "Sent straight away" },
    { title: "Offline members", note: "Into their inboxes" },
  ]}
/>

That's why groups have a size limit. One message to 100 people is up to 100 deliveries. For a channel with a million followers, let people fetch new posts when they look.

## 5. Photos and Videos

<div className="lead">

The phone uploads the photo straight to file storage. The chat message only carries the link.

</div>

1. The phone asks for permission to upload.
2. The server sends back a link that works for a few minutes. This is a **pre-signed URL**.
3. The phone uploads the photo straight to storage, such as Amazon S3.
4. The message goes out with the photo's address, and Ben downloads it from a **CDN**, a set of copies kept in cities around the world.

Your chat servers never touch the big file, so they stay fast.

## 6. Where Everything Is Kept

<Choose
  caption="Match the storage to the data."
  rows={[
    { when: "Messages", pick: "Cassandra or DynamoDB", why: "Made for endless writing over many machines" },
    { when: "People and groups", pick: "SQL database", why: "Small, and linked together" },
    { when: "Who's online, and on which server", pick: "Redis", why: "Changes all the time, and can be rebuilt" },
    { when: "Photos and videos", pick: "File storage and a CDN" },
  ]}
/>

**How to split the messages:** keep each chat together, so opening it asks one machine. A very busy group can overload that machine, so it needs splitting further, into a few numbered parts. Also start a new part each month, or an old chat grows for ever.

<details>
<summary>What the Course Does Instead</summary>

It splits by person and saves each message twice, once with the sender and once with the receiver. Opening your own chats is quick, but it doubles the writing. Either is a fair answer if you say what it costs.

</details>

## 7. Private Messages

<div className="lead">

With **end-to-end encryption**, only the two phones can read a message. The servers pass on a locked box.

</div>

Each phone makes a pair of keys. The public one locks, and anyone may have it. The private one unlocks, and never leaves the phone. Ana's phone gets Ben's public key and locks the message with it.

**What it costs you:** the server can't search messages, and a new phone can't read old ones unless they're copied over. Real apps use the Signal protocol, which also keeps changing the keys. Never invent your own.

## 8. What Breaks First?

<div className="lead">

Ask of every box: what if this stops for ten minutes? The answer should be "slower", never "lost".

</div>

<div className="stack">

| If this stops | Then |
| --- | --- |
| **A chat server** | Phones connect to another one, and ask for what they missed |
| **Redis** | Read waiting messages from the database, and fill Redis again from there |
| **The queue** | Write messages to a file on the server's disk, and send them on later |
| **One message keeps failing** | Put it aside in a **dead-letter queue**, so it can't block the rest |

</div>

- **Come back slowly:** phones should wait a random moment before connecting again. A million at once would knock the next server over.
- **New features:** hide them behind a switch (a **feature flag**), turn it on for 1% of people, and watch.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "Why a WebSocket and not normal requests?", answer: "The server needs to send a message without being asked, and the open line lets it." },
    { ask: "Ben is on a different server from Ana. How does the message find him?", answer: "A shared list in Redis says which server holds Ben's line." },
    { ask: "What does the second tick mean?", answer: "The other phone has confirmed it got the message." },
    { ask: "Ben gets the same message twice. How is that handled?", answer: "Each message has an ID, so the phone ignores the copy." },
    { ask: "How does a photo get sent?", answer: "The phone uploads it straight to storage. The chat message only has the link." },
  ]}
/>

**Before this:** [Designing a Hotel Booking App](./booking-system-case-study.md).

**Watch it explained:** [Design Software Systems Like a Senior Engineer](https://www.youtube.com/watch?v=soTfFFIQQ8U&t=6780s) (freeCodeCamp.org). The chat app starts at 1:53:00. The numbers here are from the course.
