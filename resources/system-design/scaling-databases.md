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

<Flow
  caption="Try them in this order. Many apps never need the last one."
  steps={[
    { value: "1", title: "Index", note: "Find things faster" },
    { value: "2", title: "Cache", note: "Ask less often" },
    { value: "3", title: "Copies", note: "More places to read from" },
    { value: "4", title: "Split", note: "Each machine holds a part" },
  ]}
/>

## If You Only Remember Five Things

1. **An index is like the index of a book.** Jump to the page instead of reading everything.
2. **Indexes make reading faster and saving a bit slower.** Don't add them everywhere.
3. **Copies (replication) help with reading.** Splitting (sharding) helps with saving.
4. **Sharding is the last resort**, because everything gets harder afterwards.
5. **When machines lose contact, you choose:** stop and be right, or carry on and maybe be out of date.

## 1. Index

<Compare
  caption="Finding bob@example.com in a million rows."
  items={[
    { title: "No index", text: "Row 1? No.\nRow 2? No.\n... up to 1,000,000 rows", note: "A sequential scan", level: "bad" },
    { title: "With an index", text: "Look up \"bob\" in a sorted list.\nGo straight to the row.", note: "An index scan", level: "good" },
  ]}
/>

<Choose
  caption="The id (primary key) already has one."
  rows={[
    { when: "I often search by this column", pick: "Add an index", why: "WHERE" },
    { when: "I often join tables with it", pick: "Add an index", why: "PostgreSQL doesn't do this for you" },
    { when: "I often sort by it", pick: "Add an index", why: "ORDER BY" },
    { when: "It only has a few values, such as yes or no", pick: "Skip it", why: "It barely narrows things down" },
    { when: "The table is tiny", pick: "Skip it", why: "Reading it all is already fast" },
  ]}
/>

<details>
<summary>An index on two columns</summary>

```sql
CREATE INDEX ON orders (user_id, created_at);
```

**The order matters.** It works like a phone book sorted by last name, then first name. You can find all the Smiths, or John Smith, but it's no help finding everyone called John.

So this index helps with `user_id`, or with `user_id` and `created_at` together. It doesn't help much with `created_at` alone.

</details>

<details>
<summary>Is my query using the index?</summary>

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
<summary>Why isn't my index working?</summary>

Often because the query changes the column. `WHERE LOWER(email) = 'x'` can't use a normal index on `email`. Index the changed version instead:

```sql
CREATE INDEX ON users (LOWER(email));
```

</details>

<details>
<summary>Kinds of index in PostgreSQL</summary>

| Kind | For |
| --- | --- |
| **B-tree** | Nearly everything. The default. |
| **GIN** | Things with many parts: lists, JSON, searching text |
| **GiST** | Shapes, distances, date ranges |
| **Hash** | Exact matches only. Rarely needed. |

</details>

## 2. Copies (Replication)

**One original, several photocopies.** Changes go to the original (the *leader*) and are passed on. Anyone can read from a copy.

<Flow
  caption="More copies means more people can read at once. If the leader dies, a copy takes over."
  steps={[
    { title: "Save something" },
    { title: "Leader", note: "The only one that accepts changes" },
    { title: "Copies", note: "Get the change, and answer the reads" },
  ]}
/>

**Should the leader wait until the copies have it?**

- **Wait** (synchronous): safer, slower.
- **Don't wait** (asynchronous): faster, but a crash at the wrong moment can lose the newest changes. Copies may also be slightly behind.

You may also see several leaders. That's good across continents, but two people can change the same thing at once, and someone has to settle it.

## 3. Splitting (Sharding)

**One phone book becomes A to M and N to Z.** Each machine holds only its part, so saving gets shared out too.

<Choose
  caption="How to decide what goes where. A 'hot' shard is one that gets far more work than the rest."
  rows={[
    { when: "By range: A to M, N to Z", pick: "Simple", why: "But one part can get hot" },
    { when: "By a formula (hash)", pick: "Evenly spread", why: "But 'everything from March' has to ask every machine" },
    { when: "By a lookup table", pick: "Flexible", why: "But that table must never go down" },
    { when: "By region: Europe, America", pick: "Close to people", why: "But regions can be uneven" },
  ]}
/>

**Why it's a last resort:** questions that need data from several machines become slow and awkward.

## 4. The CAP Theorem

Two bank machines lose contact with each other. You try to take money out. What should they do?

<Compare
  caption="You can't have both while they're cut off. The rest of the time, you mostly can."
  items={[
    { title: "Refuse", text: "\"Sorry, try again later.\"", note: "Always right, not always working. Called CP. Good for money.", level: "ok" },
    { title: "Carry on", text: "\"Here you go\", using what it last knew.", note: "Always working, not always right. Called AP. Good for like counts.", level: "ok" },
  ]}
/>

The letters: **C**onsistency (everyone sees the latest), **A**vailability (you always get an answer) and **P**artition tolerance (it survives machines losing contact).

People say "pick two of three", but lost connections *will* happen, so P isn't optional. The real choice is **C or A**.

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    {
      ask: "What is the cheapest thing to try first?",
      answer: "An index.",
    },
    {
      ask: "What do indexes cost you?",
      answer: "Saving gets a bit slower, and they take up space.",
    },
    {
      ask: "Copies or splitting: which helps when there's too much saving?",
      answer: "Splitting (sharding). Copies help with reading.",
    },
    {
      ask: "Two machines lose contact. What choice does CAP force?",
      answer: "Stop and be right, or carry on and maybe be out of date.",
    },
  ]}
/>

## Extra Details

<details>
<summary>ACID: what databases promise</summary>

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
<summary>Terms you may run into</summary>

| Term | Meaning |
| --- | --- |
| **Primary and replica** | The leader and its copies. Older books say master and slave. |
| **Partition** | Machines that can't reach each other. Confusingly, also another word for a shard. |
| **Selectivity** | How much a search narrows things down |
| **Nested loop, hash join, merge join** | Ways the database matches up two tables. Nested loops can be slow on big ones. |

</details>

**Choosing one in the first place?** See the [Database Selection Guide](./database-selection-guide.md).
