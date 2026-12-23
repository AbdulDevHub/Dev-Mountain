---
id: transactions-and-indexes
title: "Inside a Database: Transactions and Indexes"
sidebar_label: Transactions and Indexes
description: "How a database keeps many people from tripping over each other, and how B+ trees find one row among millions."
tags: [databases, transactions, acid, indexes, concurrency]
---

import { Choose, Compare, Flow, Nodes } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Two hard jobs happen inside every database. **Transactions** let many people change things at once without making a mess. **Indexes** find one row among millions without reading them all.

## If You Only Remember Five Things

1. **A transaction is all or nothing.** Money leaves one account *and* reaches the other, or neither happens.
2. **Running at the same time should give the same result as taking turns.** That's *serializable*.
3. **Locks make people wait. Deadlock is two people waiting for each other.** The database cancels one, so your code must be ready to try again.
4. **An index is like the index of a book:** quick to look up, but every edit must update it.
5. **B+ trees are wide and shallow,** so finding any row takes about 3 or 4 steps.

## 1. ACID: The Four Promises

| Letter | Promise | Without it |
|---|---|---|
| **Atomic** | All of it happens, or none of it | The money leaves and never arrives |
| **Consistent** | Your rules still hold afterwards | A balance below zero |
| **Isolated** | People working at once don't see each other's half-done work | Two people book the last seat |
| **Durable** | Once saved, it survives a crash | "Payment received", then gone |

```sql
BEGIN;
UPDATE account SET balance = balance - 50 WHERE id = 1;
UPDATE account SET balance = balance + 50 WHERE id = 2;
COMMIT;      -- or ROLLBACK to undo it all
```

## 2. What Goes Wrong Without Isolation

<Compare
  caption="All three come from two transactions touching the same row, with at least one of them writing."
  items={[
    { level: "bad", title: "Dirty read", text: "I read your change.\nYou undo it.", note: "I used a value that never existed" },
    { level: "bad", title: "Unrepeatable read", text: "I read 5.\nYou write 6.\nI read 6.", note: "It changed under me" },
    { level: "bad", title: "Lost update", text: "We both read 5.\nWe both write 6.", note: "Two sales, one counted" },
  ]}
/>

**Is this order of steps safe?** Draw a circle for each transaction. Two steps **conflict** if they touch the same thing and at least one writes. Draw an arrow from whoever went first. **If there's no loop, it's safe:** it matches some order of taking turns. A loop means each had to go before the other, which is impossible.

### Locks

- **Shared lock:** I'm reading. Others may read too.
- **Exclusive lock:** I'm writing. Everyone else waits.

Locking and unlocking around each step isn't enough, because someone can sneak in between. **Two-phase locking** fixes that: first only collect locks, then only release them. The strict version holds its write locks until the very end, which also prevents dirty reads.

**Deadlock:** I hold A and want B. You hold B and want A. We wait forever, so the database cancels one of us. To see fewer of them, always lock things in the same order and keep transactions short.

<details>
<summary>Isolation levels: how careful should it be?</summary>

More safety means more waiting or more retries.

| Level | Stops | Still possible |
|---|---|---|
| **Read committed** | Dirty reads | Values changing between two reads |
| **Repeatable read** | Values changing too | New rows appearing (in the standard) |
| **Serializable** | Everything | Nothing, but be ready to retry |

PostgreSQL, SQL Server and Oracle start at read committed. MySQL's InnoDB starts at repeatable read. Many databases also keep old versions of rows (**MVCC**), so readers and writers don't block each other.

**For counters and stock, you often don't need a higher level.** Do it in one step: `UPDATE item SET stock = stock - 1 WHERE id = 7 AND stock > 0`.

</details>

## 3. Indexes

Without an index, finding one email means reading every row. An index keeps the emails **sorted**, each with a pointer to its row.

<Nodes
  caption="Looking for 42: between 30 and 60 at the top, so take the middle branch. Real pages hold hundreds of values, not three."
  width={460}
  height={190}
  nodes={[
    { id: "root", x: 230, y: 30, label: "30 | 60", on: true },
    { id: "a", x: 80, y: 120, label: "5 12 21" },
    { id: "b", x: 230, y: 120, label: "30 42 55", on: true },
    { id: "c", x: 380, y: 120, label: "60 71 88" },
  ]}
  edges={[["root", "a"], ["root", "b"], ["root", "c"], ["a", "b"], ["b", "c"]]}
/>

This is a **B+ tree**, the usual kind.

- **Wide and shallow.** With 200 branches per page, 3 levels already cover 8 million rows.
- **All the data is at the bottom,** and those pages are linked. So "everything from 30 to 70" means: find 30, then walk right.
- **It keeps itself balanced.** A full page splits in two and passes a value up. A page less than half full borrows from its neighbour, or merges with it.

<Choose
  caption="Which kind?"
  rows={[
    { when: "Ranges, sorting, 'starts with'", pick: "B+ tree", why: "And exact matches. The default." },
    { when: "Exact matches only", pick: "Hash index", why: "No order, so no ranges" },
  ]}
/>

### When to Add One

| Good idea | Bad idea |
|---|---|
| Columns you search, join or sort by often | Small tables |
| Columns with many different values | Yes/no columns |
| Foreign keys | Tables that are written constantly and rarely read |

**Order matters with two columns.** An index on `(last_name, first_name)` is like a phone book: great for the last name, or for both, useless for the first name alone.

**Clustered index:** the rows themselves are stored in this order. There can only be one, like the page order of a book.

**Always check** with `EXPLAIN` in front of your query. It shows whether the index is used.

For databases that outgrow one machine, see [Scaling Databases](./scaling-databases.md).

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "What do the letters in ACID stand for?", answer: "Atomic, consistent, isolated, durable." },
    { ask: "What is a lost update?", answer: "Two people read the same value, both change it, and one change overwrites the other." },
    { ask: "How do you test whether a mix of steps is safe?", answer: "Draw an arrow for each conflict, from whoever went first. No loop means it's safe." },
    { ask: "What is a deadlock, and what happens?", answer: "Two transactions each wait for a lock the other holds. The database cancels one, and you try again." },
    { ask: "Why not index every column?", answer: "Every insert, update and delete has to update every index, and they take up space." },
  ]}
/>
