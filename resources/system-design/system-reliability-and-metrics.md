---
id: system-reliability-and-metrics
title: System Reliability, Metrics, and Production Architecture
sidebar_label: Reliability & Metrics
description: How to tell whether a system is good and stays up, in plain words, covering uptime, speed, backups and what happens when things break.
tags: [system-design, interview-prep]
---

import { Flow, Choose, Compare, Bars } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

It isn't enough for an app to work on your laptop. This page is about keeping it working for real people, and the words used to say **how well** it does.

## If You Only Remember Five Things

1. **Things will break,** and good systems expect it.
2. **Never have only one** of anything that matters.
3. **Latency is how long one takes, and throughput is how many get done.**
4. **An SLO is your goal, and an SLA is a promise with a penalty.**
5. **99% uptime still means more than three days down each year.**

## 1. From Your Laptop to Real People

<div className="lead">

Every change goes through automatic tests and a practice copy before real people see it.

</div>

<Flow
  play
  caption="And around again. Tests and releases run automatically, called CI/CD."
  loop="Fix it and release again"
  steps={[
    { title: "Write code" },
    { title: "Automatic tests", note: "GitHub Actions, Jenkins" },
    { title: "Practice copy", note: "Called staging" },
    { title: "Live", note: "Called production" },
    { title: "Watch it", note: "Alerts tell you before users do" },
  ]}
/>

**When something breaks:**

- **If it's on fire,** release a small, quick fix (a **hotfix**), then do it properly later.
- **If it can wait,** read the logs and recreate the problem on the practice copy. Don't experiment on the live one.

**Useful tools:** Sentry collects errors, and PM2 keeps Node apps running.

## 2. How Often Is It Up?

<div className="lead">

**Availability** is the share of time it's working. 99% sounds great until you count the hours.

</div>

<Bars
  caption="Time down in a year. The last bar is too thin to draw to scale."
  bars={[
    { label: "99%", value: 5256, display: "3.65 days" },
    { label: "99.9%", value: 526, display: "8.8 hours" },
    { label: "99.99%", value: 52.6, display: "53 minutes" },
    { label: "99.999%", value: 5.26, display: "5 minutes" },
  ]}
/>

People call these "two nines", "three nines" and so on. Each extra nine costs a lot more.

## 3. Fast, or a Lot?

<div className="lead">

**Latency** is how long your trip takes. **Throughput** is how many cars pass each hour.

</div>

<Compare
  caption="You can have one without the other, so know which one you need."
  items={[
    { title: "Latency", text: "A sports car: gets 2 people there fast", note: "Matters when someone is waiting", level: "ok" },
    { title: "Throughput", text: "A bus: slower, but moves 50 people", note: "Matters for big jobs, such as processing a million records", level: "ok" },
  ]}
/>

<details>
<summary>How They're Measured</summary>

- **Latency** is in milliseconds. **p99 under 300 ms** means 99 of every 100 requests finish within 300 ms. That's more honest than an average, which hides the slow ones.
- **Throughput** is per second: requests (**RPS**), database queries (**QPS**) or bytes (**BPS**).

</details>

## 4. Goals and Promises

<div className="lead">

An **SLO** is the goal your team sets for itself. An **SLA** is what you promise customers, and breaking it costs you.

</div>

<Compare
  caption="Make your own goal stricter than your promise, so you notice trouble first."
  items={[
    { title: "SLO: our goal", text: "\"We aim for 99.95%\"", note: "Service level objective. Inside the team.", level: "ok" },
    { title: "SLA: our promise", text: "\"99.9%, or you get money back\"", note: "Service level agreement. In a contract.", level: "ok" },
  ]}
/>

## 5. Surviving a Failure

<div className="lead">

Have a spare of anything that matters, so one failure doesn't stop everything.

</div>

Three words here sound the same, so think of a plane:

<Choose
  caption="Redundancy is what you add. Fault tolerance is what you get. Reliability is the goal."
  rows={[
    { when: "It has a second engine", pick: "Redundancy", why: "Spare parts, ready to go" },
    { when: "It keeps flying when one fails", pick: "Fault tolerance", why: "It copes, maybe a bit slower" },
    { when: "It arrives safely, year after year", pick: "Reliability", why: "The result you want" },
  ]}
/>

## 6. Is This a Good Design?

<div className="lead">

Ask whether it can grow, be understood, avoid waste and survive a part breaking.

</div>

1. **Can it grow?** (scalability)
2. **Can someone else understand and fix it?** (maintainability)
3. **Is it wasteful?** (efficiency)
4. **What happens when part of it breaks?** (planning for failure)

Underneath, almost every system does three things: it **moves** data, **stores** data and **changes** data.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    {
      ask: "What's the difference between latency and throughput?",
      answer: "Latency is how long one takes. Throughput is how many get done.",
    },
    {
      ask: "SLO or SLA: which one is a promise with a penalty?",
      answer: "The SLA, because it's in a contract. The SLO is only your own goal.",
    },
    {
      ask: "Roughly how long can a 99.9% system be down in a year?",
      answer: "About 8.8 hours.",
    },
    {
      ask: "What does redundancy mean?",
      answer: "Having a spare ready to take over.",
    },
  ]}
/>

**Next:** [System Design Fundamentals](./system-design-fundamentals.md) has the building blocks.
