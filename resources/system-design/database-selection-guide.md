---
id: database-selection-guide
title: Database Selection Guide
sidebar_label: Database Selection Guide
description: Which kind of database to pick, in plain words, with an everyday comparison for each type and a simple way to choose.
tags: [databases, system-design, sql, nosql, redis, architecture]
---

import { Choose, Compare } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

A **database** stores your app's information so it can be found again. There are several kinds because no single one is good at everything.

:::tip Short answer
**Use PostgreSQL** unless you have a clear reason not to. It handles most apps, and can also do JSON, text search and AI search with add-ons.
:::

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

1. **SQL is a set of linked spreadsheets.** Strict and reliable.
2. **Document is a folder of forms.** Each can be different.
3. **You can use more than one.** PostgreSQL for the real data with Redis in front for speed is very common.

## 1. SQL or Document?

This is the choice you'll make most often.

<Compare
  caption="The same customer, stored two ways."
  items={[
    { title: "Relational (SQL)", text: "customers: 7 | Sam\norders:    91 | customer 7 | $20\norders:    92 | customer 7 | $35", note: "Separate tables, linked by number", level: "ok" },
    { title: "Document", text: "{ name: \"Sam\",\n  orders: [\n    { total: 20 },\n    { total: 35 } ] }", note: "Everything about Sam in one place", level: "ok" },
  ]}
/>

| | SQL | Document |
|---|---|---|
| **Great at** | Money, orders, reports, linking things together | Starting quickly, changing your mind, user profiles |
| **Weak at** | Changing the structure takes planning | Questions that combine many kinds of data |
| **Examples** | PostgreSQL, MySQL, SQLite, Firebase SQL Connect | MongoDB, Firestore, Couchbase |

## 2. The Specialists

| Kind | Picture it as | Good for | Watch out |
|---|---|---|---|
| **In-memory** | A whiteboard | Logins, leaderboards, caching | Wiped if not backed up, and limited by RAM |
| **Graph** | A web of string on a wall | Social networks, catching fraud | A new query language to learn |
| **Vector** | A map where similar things sit close | AI search ([RAG](../ai-systems/rag-fundamentals.md)) | Often an add-on to PostgreSQL is enough |
| **Time-series** | A heart monitor | Sensors, server stats, share prices | Only useful for data over time |
| **Wide-column** | A warehouse in every country | Enormous amounts of saving | Hard to run |

<details>
<summary>More examples of each</summary>

- **In-memory:** Redis, Memcached
- **Graph:** Neo4j, Amazon Neptune
- **Vector:** Pinecone, Milvus
- **Time-series:** InfluxDB, TimescaleDB
- **Wide-column:** Cassandra, ScyllaDB

</details>

<details>
<summary>Terms you may run into</summary>

| Term | Meaning |
|---|---|
| **Schema** | The agreed structure: which columns exist and what goes in them |
| **Join** | Combining two tables, such as customers with their orders |
| **NoSQL** | Everything that isn't the table kind |
| **Transaction** | Several changes that all happen, or none do |
| **Migration** | Changing the structure of a database that's already in use |

</details>

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    {
      ask: "You're not sure which database to use. What's the default?",
      answer: "PostgreSQL.",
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
