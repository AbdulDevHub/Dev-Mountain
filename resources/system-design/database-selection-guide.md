---
id: database-selection-guide
title: Database Selection Guide
sidebar_label: Database Selection Guide
description: Which kind of database to pick, in plain words, with an everyday comparison for each type and a simple way to choose.
tags: [databases, system-design, sql, nosql, redis, architecture]
---

import { Choose, Compare } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

<div className="lead">

**Use PostgreSQL** unless you have a clear reason not to. It handles most apps, and can also do JSON, text search and AI search with add-ons.

</div>

A **database** stores your app's information so it can be found again. There are several kinds because no single one is good at everything:

<Choose
  caption="Go down the list and stop at the first one that fits."
  rows={[
    { when: "I need answers instantly and can afford to lose them", pick: "In-memory", why: "Redis" },
    { when: "It's all about connections: friends of friends", pick: "Graph", why: "Neo4j" },
    { when: "Search by meaning, for AI", pick: "Vector", why: "Pinecone, or PostgreSQL with pgvector" },
    { when: "Readings over time, from sensors or servers", pick: "Time-series", why: "TimescaleDB" },
    { when: "Huge amounts of saving, all over the world", pick: "Wide-column", why: "Cassandra" },
    { when: "Every item has a different shape", pick: "Document", why: "MongoDB, Firestore" },
    { when: "Anything else", pick: "Relational (SQL)", why: "PostgreSQL" },
  ]}
/>

## If You Only Remember Three Things

1. **SQL is a set of linked spreadsheets,** strict and reliable.
2. **A document database is a folder of forms,** and each one can be different.
3. **You can use more than one.** It's very common to keep the real data in PostgreSQL, with Redis in front for speed.

## 1. SQL or Document?

<div className="lead">

Choose SQL when the data is linked and must be right. Choose a document database when its shape keeps changing.

</div>

This is the choice you'll make most often. Here is the same customer both ways:

<Compare
  caption="SQL keeps each kind of thing apart. A document keeps one person together."
  items={[
    { title: "Relational (SQL)", text: "customers: 7 | Sam\norders:    91 | customer 7 | $20\norders:    92 | customer 7 | $35", note: "Separate tables, linked by number", level: "ok" },
    { title: "Document", text: "{ name: \"Sam\",\n  orders: [\n    { total: 20 },\n    { total: 35 } ] }", note: "Everything about Sam in one place", level: "ok" },
  ]}
/>

<div className="stack">

| | SQL | Document |
|---|---|---|
| **Great at** | Money, orders, reports, linking things together | Starting quickly, changing your mind, user profiles |
| **Weak at** | Changing the structure takes planning | Questions that combine many kinds of data |
| **Examples** | PostgreSQL, MySQL, SQLite, Firebase SQL Connect | MongoDB, Firestore, Couchbase |

</div>

## 2. The Specialists

<div className="lead">

Each of these is excellent at one job. Add one next to your main database when you really have that job.

</div>

<div className="stack">

| Kind | Picture it as | Good for | Watch out |
|---|---|---|---|
| **In-memory** | A whiteboard | Logins, leaderboards, caching | Wiped if not backed up, and limited by RAM |
| **Graph** | A web of string on a wall | Social networks, catching fraud | A new query language to learn |
| **Vector** | A map where similar things sit close | AI search ([RAG](../ai-systems/rag-fundamentals.md)) | Often an add-on to PostgreSQL is enough |
| **Time-series** | A heart monitor | Sensors, server stats, share prices | Only useful for data over time |
| **Wide-column** | A warehouse in every country | Enormous amounts of saving | Hard to run |

</div>

<details>
<summary>More Examples of Each</summary>

- **In-memory:** Redis, Memcached
- **Graph:** Neo4j, Amazon Neptune
- **Vector:** Pinecone, Milvus
- **Time-series:** InfluxDB, TimescaleDB
- **Wide-column:** Cassandra, ScyllaDB

</details>

<details>
<summary>Terms You May Run Into</summary>

| Term | Meaning |
|---|---|
| **Schema** | The agreed structure: which columns exist and what goes in them |
| **Join** | Combining two tables, such as customers with their orders |
| **NoSQL** | Everything that isn't the table kind |
| **Transaction** | Several changes that all happen, or none do |
| **Migration** | Changing the structure of a database that's already in use |

</details>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    {
      ask: "You're not sure which database to use. What's the default?",
      answer: "PostgreSQL. It handles most apps, and add-ons cover a lot of the rest.",
    },
    {
      ask: "SQL or document: which is like linked spreadsheets?",
      answer: "SQL. A document database is more like a folder of forms.",
    },
    {
      ask: "Why put Redis in front of PostgreSQL?",
      answer: "For speed. Redis answers from memory, and PostgreSQL keeps the real data safe.",
    },
  ]}
/>

**Next:** when one database isn't enough, see [Scaling Databases](./scaling-databases.md).
