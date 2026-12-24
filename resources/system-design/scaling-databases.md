---
id: scaling-databases
title: Scaling Databases
sidebar_label: Scaling Databases
description: How to make a database faster and bigger in plain words, covering indexes, copies, splitting data up, and the CAP theorem.
tags: [databases, system-design, interview-prep, sql, postgres]
---

import { Flow, Choose, Compare } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

When an app slows down, the database is often why. There's a sensible order to fix it, from cheap and easy to a lot of work.

Already have an index, but it's still slow? Open "Is My Query Using the Index?" under [Index](#1-index).

<Flow
  play
  caption="Try them in this order. Many apps never need the last one."
  steps={[
    { value: "1", title: "Index", note: "Find things faster" },
    { value: "2", title: "Cache", note: "Ask less often" },
    { value: "3", title: "Copies", note: "More places to read from" },
    { value: "4", title: "Split", note: "Each machine holds a part" },
  ]}
/>

## If You Only Remember Five Things

1. **An index is like the index of a book,** because you jump to the page instead of reading everything.
2. **Indexes make reading faster and saving a bit slower,** so don't add them everywhere.
3. **Copies (replication) help with reading,** and splitting (sharding) helps with saving.
4. **Sharding is the last resort,** because everything gets harder afterwards.
5. **When machines lose contact, you choose:** stop and be right, or carry on and maybe be out of date.

## 1. Index

<div className="lead">

Add an index to the columns you often search, join or sort by. The id (primary key) already has one.

</div>

<Compare
  caption="Finding bob@example.com in a million rows."
  items={[
    { title: "No index", text: "Row 1? No.\nRow 2? No.\n... up to 1,000,000 rows", note: "A sequential scan", level: "bad" },
    { title: "With an index", text: "Look up \"bob\" in a sorted list.\nGo straight to the row.", note: "An index scan", level: "good" },
  ]}
/>

<Choose
  caption="Should this column have an index?"
  rows={[
    { when: "I often search by this column", pick: "Add an index", why: "WHERE" },
    { when: "I often join tables with it", pick: "Add an index", why: "PostgreSQL doesn't do this for you" },
    { when: "I often sort by it", pick: "Add an index", why: "ORDER BY" },
    { when: "It only has a few values, such as yes or no", pick: "Skip it", why: "It barely narrows things down" },
    { when: "The table is tiny", pick: "Skip it", why: "Reading it all is already fast" },
  ]}
/>

<details>
<summary>An Index on Two Columns</summary>

```sql
CREATE INDEX ON orders (user_id, created_at);
```

**The order matters.** It works like a phone book sorted by last name, then first name. You can find all the Smiths, or John Smith, but it doesn't help you find everyone called John.

So this index helps with `user_id`, or with `user_id` and `created_at` together, but not much with `created_at` alone.

</details>

<details>
<summary>Is My Query Using the Index?</summary>

Put `EXPLAIN ANALYZE` in front. It **runs the query** and shows what happened, so be careful with anything that changes data.

```sql
EXPLAIN ANALYZE
SELECT * FROM orders WHERE user_id = 42;
```

- **Seq Scan** on a big table: it read everything. You may need an index.
- **Index Scan:** it used one.
- **actual time:** how long each step really took, in milliseconds.
- **Estimated and actual rows are very different:** run `ANALYZE orders;` to refresh its guesses.

Try it before and after adding an index. A Seq Scan isn't always bad: if you want most of the table anyway, reading straight through is quicker.

</details>

<details>
<summary>Why Isn't My Index Working?</summary>

Often because the query changes the column. `WHERE LOWER(email) = 'x'` can't use a normal index on `email`. Index the changed version instead:

```sql
CREATE INDEX ON users (LOWER(email));
```

</details>

<details>
<summary>Kinds of Index in PostgreSQL</summary>

| Kind | For |
| --- | --- |
| **B-tree** | Nearly everything. The default. |
| **GIN** | Things with many parts: lists, JSON, searching text |
| **GiST** | Shapes, distances, date ranges |
| **Hash** | Exact matches only. Rarely needed. |

</details>

## 2. Copies (Replication)

<div className="lead">

Keep one original and several copies. Changes go to the original (the *leader*), and anyone can read from a copy.

</div>

<Flow
  play
  caption="More copies means more people can read at once. If the leader dies, a copy takes over."
  steps={[
    { title: "Save something" },
    { title: "Leader", note: "The only one that accepts changes" },
    { title: "Copies", note: "Get the change, and answer the reads" },
  ]}
/>

**Should the leader wait until the copies have it?**

<div className="stack">

| | Good | Bad |
|---|---|---|
| **Wait** (synchronous) | Safer | Slower |
| **Don't wait** (asynchronous) | Faster | A crash at the wrong moment can lose the newest changes, and copies may be slightly behind |

</div>

You may also see several leaders. That works well across continents, but two people can change the same thing at once, and then someone has to settle it.

## 3. Splitting (Sharding)

<div className="lead">

Give each machine only a part of the data, like splitting one phone book into A to M and N to Z. Then saving gets shared out too.

</div>

<Choose
  caption="How do you decide what goes where? A 'hot' part is one that gets far more work than the rest."
  rows={[
    { when: "By range: A to M, N to Z", pick: "Simple", why: "But one part can get hot" },
    { when: "By a formula (hash)", pick: "Evenly spread", why: "But 'everything from March' has to ask every machine" },
    { when: "By a lookup table", pick: "Flexible", why: "But that table must never go down" },
    { when: "By region: Europe, America", pick: "Close to people", why: "But regions can be uneven" },
  ]}
/>

**It's a last resort** because questions that need data from several machines become slow and awkward.

## 4. The CAP Theorem

<div className="lead">

When machines lose contact with each other, they can either stop and be right, or carry on and maybe be out of date.

</div>

Say two bank machines lose contact with each other, and you try to take money out. What should they do?

<Compare
  caption="You can't have both while they're cut off. The rest of the time, you mostly can."
  items={[
    { title: "Refuse", text: "\"Sorry, try again later.\"", note: "Always right, not always working. Called CP. Good for money.", level: "ok" },
    { title: "Carry on", text: "\"Here you go\", using what it last knew.", note: "Always working, not always right. Called AP. Good for like counts.", level: "ok" },
  ]}
/>

| Letter | Means |
|---|---|
| **C**onsistency | Everyone sees the latest |
| **A**vailability | You always get an answer |
| **P**artition tolerance | It survives machines losing contact |

People say "pick two of three", but lost connections *will* happen, so P isn't optional. The real choice is **C or A**.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    {
      ask: "What is the cheapest thing to try first?",
      answer: "An index, because it's the cheapest and easiest fix.",
    },
    {
      ask: "What do indexes cost you?",
      answer: "Saving gets a bit slower, and they take up space.",
    },
    {
      ask: "Copies or splitting: which helps when there's too much saving?",
      answer: "Splitting (sharding), because each machine saves only its own part. Copies only help with reading.",
    },
    {
      ask: "Two machines lose contact. What choice does CAP force?",
      answer: "Stop and be right, or carry on and maybe be out of date.",
    },
  ]}
/>

## Extra Details

<details>
<summary>ACID: What Databases Promise</summary>

You move $50 to a friend. ACID means it goes right:

| Letter | Promise |
| --- | --- |
| **Atomicity** | Both halves happen, or neither does |
| **Consistency** | The database's rules are never broken |
| **Isolation** | Others don't see it half done |
| **Durability** | Once it's saved, a crash can't undo it |

The C here isn't the same as the C in CAP.

</details>

<details>
<summary>Terms You May Run Into</summary>

<div className="stack">

| Term | Meaning |
| --- | --- |
| **Primary and replica** | The leader and its copies. Older books say master and slave. |
| **Partition** | Machines that can't reach each other. Confusingly, also another word for a shard. |
| **Selectivity** | How much a search narrows things down |
| **Nested loop, hash join, merge join** | Ways the database matches up two tables. Nested loops can be slow on big ones. |

</div>

</details>

**Choosing one in the first place?** See the [Database Selection Guide](./database-selection-guide.md).
