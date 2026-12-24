---
id: system-design-fundamentals
title: System Design Fundamentals
sidebar_label: System Design Fundamentals
description: How big apps handle millions of people, in plain words with pictures, plus a step-by-step way to answer a system design interview question.
tags: [system-design, interview-prep]
---

import { Flow, Choose, Compare, Bars } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

**System design** is about what happens when an app grows from ten users to ten million. Think of a small café that gets famous: you add staff, someone to seat people, food prepared in advance, and a ticket rail for orders. Big apps use the same tricks.

Have an interview soon? Go to [Answering an Interview Question](#7-answering-an-interview-question).

<Flow
  play
  caption="Most big apps look like this. Every piece is there to solve one problem."
  steps={[
    { title: "Person", note: "Opens the app" },
    { title: "Load balancer", note: "Seats them: picks a server" },
    { title: "Servers", note: "The staff" },
    { title: "Cache", note: "Prepared in advance: common answers" },
    { title: "Database", note: "The storeroom: everything, but slower" },
  ]}
/>

## If You Only Remember Five Things

1. **Start simple.** Add a piece only when you can name the problem it fixes.
2. **More machines beat a bigger machine**, in the long run.
3. **Cache what people ask for often,** because it's usually the biggest win.
4. **Put slow work in a queue** and answer straight away.
5. **Everything is a trade-off.** Interviews test whether you can explain yours.

## 1. Handling More People

<div className="lead">

You can buy a bigger machine or add more machines. Most apps start with a bigger one and add more later.

</div>

<Compare
  caption="More machines are more work, but one of them can fail without anyone noticing."
  items={[
    { title: "A bigger machine", text: "Simple\nHas a limit\nIf it dies, everything stops", note: "Vertical scaling", level: "ok" },
    { title: "More machines", text: "More complicated\nAlmost no limit\nIf one dies, the rest carry on", note: "Horizontal scaling", level: "good" },
  ]}
/>

## 2. Load Balancer

<div className="lead">

A load balancer is like the host at a restaurant door. It sends each person to a server with space, and stops using one that breaks.

</div>

<Choose
  caption="How should it pick a server? Round robin is the usual starting point."
  rows={[
    { when: "All servers are the same", pick: "Round robin", why: "Take turns" },
    { when: "Some servers are stronger", pick: "Weighted round robin", why: "They get more turns" },
    { when: "Some requests take much longer", pick: "Least connections", why: "Pick the least busy" },
    { when: "The same person must return to the same server", pick: "IP hash", why: "Until servers are added or removed" },
    { when: "People are all over the world", pick: "By location", why: "The nearest one" },
  ]}
/>

It checks for broken servers with a regular *health check*. The load balancer could break too, so there's normally a second one on standby. That only helps if something notices the failure and sends people to the spare.

## 3. Cache

<div className="lead">

A cache keeps popular answers close by, like keeping milk in your fridge instead of going to the shop each time.

</div>

<Flow
  play
  caption="The usual way, called cache-aside. The next person gets it from the cache."
  steps={[
    { title: "Check the cache", note: "There? Done, very fast" },
    { title: "Not there", note: "Called a miss" },
    { title: "Ask the database", note: "Slower" },
    { title: "Save a copy", note: "For next time" },
  ]}
/>

**The catch** is that the copy can be out of date. So you give it an expiry time, like the date on milk, which is called its **TTL** (time to live).

A **CDN** is a cache for images, video and files, with copies in cities around the world so they load from nearby.

<details>
<summary>What Happens When Something Is Saved?</summary>

<div className="stack">

| Way | In plain words | Good and bad |
| --- | --- | --- |
| **Write-through** | Save to both at once | Always matches, but slower |
| **Write-behind** | Save to the cache now, the database soon | Fast, but a crash can lose data |
| **Write-around** | Save to the database only | Good for things rarely read again |

</div>

</details>

<details>
<summary>What Gets Thrown Out When It's Full?</summary>

- **LRU:** whatever was used longest ago. The usual choice.
- **LFU:** whatever is used least often.
- **FIFO:** whatever has been there longest.

</details>

<details>
<summary>How Files Get Onto a CDN</summary>

- **Pull:** it fetches a file the first time someone asks. Simple, but that first person waits.
- **Push:** you send files ahead of time. Nobody waits, but you manage it yourself.

</details>

## 4. Queues: Do It Later

<div className="lead">

If the person doesn't have to wait for the result, put the job in a queue and answer straight away.

</div>

It's like dropping off dry cleaning. You get a ticket and leave, and they do the work when they can.

<Flow
  play
  caption="You see 'Thanks!' at once. The email goes out a few seconds later."
  steps={[
    { title: "You order", note: "Tap the button" },
    { title: "Server", note: "Adds a job, replies \"Thanks!\"" },
    { title: "Queue", note: "Jobs wait their turn" },
    { title: "Worker", note: "Sends the email" },
  ]}
/>

<Choose
  caption="Can the person carry on without the result?"
  rows={[
    { when: "Emails, reports, resizing photos", pick: "Use a queue", why: "It can also try again if something fails" },
    { when: "A sudden rush of requests", pick: "Use a queue", why: "Work through them at a steady pace" },
    { when: "Is this password right?", pick: "Do it now", why: "They're waiting for the answer" },
  ]}
/>

<details>
<summary>BullMQ Notes</summary>

**BullMQ** is a queue for Node.js.

- It can retry failed jobs and wait longer each time (*backoff*).
- You can limit how many jobs run at once, so you don't overload another service.
- It's built on Redis, which keeps data in memory. Check the saving settings if a job must survive a crash.

</details>

## 5. Rate Limiting: Not Too Fast

<div className="lead">

A rate limit is a bouncer who counts. It stops one person, or one broken program, from using up everything.

</div>

<Choose
  caption="Token bucket is the most common. You earn tokens over time, and each request spends one."
  rows={[
    { when: "A normal API, where short bursts are fine", pick: "Token bucket", why: "Saved-up tokens allow a burst" },
    { when: "It must come out at a steady pace", pick: "Leaky bucket", why: "Like water dripping from a hole" },
    { when: "Simple is good enough", pick: "Fixed window", why: "Such as 100 each minute, then reset" },
    { when: "Strict limits, such as login attempts", pick: "Sliding window", why: "Always looks at the last 60 seconds" },
  ]}
/>

<details>
<summary>The Hole in Fixed Windows</summary>

With "100 per minute", someone can send 100 at 12:00:59 and 100 more at 12:01:00. That's 200 in about a second without breaking the rule, and a sliding window closes that gap.

It can store the time of every request (exact, uses more memory) or estimate from this window and the last (cheaper, close enough).

</details>

## 6. Proxies: The Middle Person

<div className="lead">

A **forward proxy** protects who's *asking*, and a **reverse proxy** protects who's *answering*.

</div>

<div className="stack">

| | Stands in front of | Used to |
|---|---|---|
| **Forward proxy** | The people | Block websites at a company, for example |
| **Reverse proxy** | The servers | Hide them, handle HTTPS and spread the load. Nginx is a common one |

</div>

## 7. Answering an Interview Question

<div className="lead">

There's no single right answer. They want to hear you weigh up the choices, so go through the same steps every time.

</div>

<Flow
  play
  caption="The same order every time."
  steps={[
    { title: "Ask", note: "What must it do? How many people?" },
    { title: "Estimate", note: "Rough numbers only" },
    { title: "API", note: "What can you call?" },
    { title: "Data", note: "What's stored, and where?" },
    { title: "Draw it", note: "The big boxes" },
    { title: "Zoom in", note: "One hard part, then what breaks first" },
  ]}
/>

### Example: A Link Shortener

*Turn a long link into a short one, such as `sho.rt/abc123`.*

**1. Ask.** Make short links, and send visitors to the right place quickly. Far more people click links than make them.

**2. Estimate.** Say 100 million new links a month.

<Bars
  caption="Clicks are about 100 times more common, so this design is all about fast reading. That means a cache."
  bars={[
    { label: "New links", value: 40, display: "40 a second" },
    { label: "Clicks", value: 4000, display: "4,000 a second" },
  ]}
/>

**3. API.** `POST /shorten` makes a link. `GET /abc123` sends you on to the real one.

**4. Data.** One simple table: the short code, the long link and the date. PostgreSQL is fine.

**5. Draw it.**

<Flow
  caption="Popular links never reach the database."
  steps={[
    { title: "Click" },
    { title: "Load balancer" },
    { title: "Server" },
    { title: "Cache", note: "Redis. Usually found here" },
    { title: "Database", note: "Only if it's not" },
  ]}
/>

**6. Zoom in: how do you make the short code?**

<Compare
  caption="Neither is perfect. Say which you'd pick, and why."
  items={[
    { title: "Random letters", text: "x7Kp2Qa", note: "Nobody can guess the next one, but you must check it isn't taken", level: "ok" },
    { title: "Count up", text: "1, 2, 3... written with letters and digits", note: "Never clashes, but shows how many links you have", level: "ok" },
  ]}
/>

**What breaks first?** Reading does, so add copies of the database. After that it's making codes, so give each server its own range of numbers.

**Next:** when the database itself is the problem, see [Scaling Databases](./scaling-databases.md). For two bigger examples, see the [hotel booking app](./booking-system-case-study.md) and the [chat app](./chat-app-case-study.md).

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    {
      ask: "What does a load balancer do?",
      answer: "Sends each request to a server that has room, and skips ones that are broken.",
    },
    {
      ask: "What is the catch with a cache?",
      answer: "The copy can be out of date, so give it an expiry time.",
    },
    {
      ask: "Which work belongs in a queue?",
      answer: "Slow work nobody has to wait for, such as sending an email.",
    },
    {
      ask: "What is the first thing to do with a system design question?",
      answer: "Ask what it must do and how many people will use it.",
    },
  ]}
/>

## Extra Details

<details>
<summary>Consistent Hashing</summary>

**The problem:** you spread data over 4 servers using a formula with "4" in it. When you add a fifth, the formula changes, and almost everything is suddenly on the wrong server.

**The fix:** picture the servers as points on a clock face. Each piece of data gets a spot on the clock too, and belongs to the next server going clockwise. Adding a server only moves the data just before it, and everything else stays put.

It's used in caches and in databases that are split over many machines.

</details>

<details>
<summary>Terms You May Run Into</summary>

| Term | Meaning |
| --- | --- |
| **Single point of failure** | One piece that stops everything if it breaks |
| **Eventual consistency** | Everyone sees the update, just not at the same moment |
| **Synchronous, asynchronous** | Wait for it, or carry on without waiting |
| **SSL/TLS termination** | One machine unlocks the HTTPS traffic, so the rest don't have to |

</details>

**Watch it explained:** [System Design Course](https://www.youtube.com/watch?v=C842vFY5kRo) (freeCodeCamp.org). Load balancing starts at 17:48, designing APIs at 31:47, and logins at 1:24:14.
