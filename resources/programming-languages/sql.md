---
id: sql
title: SQL
sidebar_label: SQL
description: "A plain-language SQL refresher: reading, joining and grouping data, with joins shown step by step, copy-paste queries and the common traps."
tags: [sql, databases, backend]
---

import { Flow, Choose, Compare } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"
import { JoinFilm } from "@site/src/components/CodeFilms"

SQL is how you ask a database questions. You describe **what** you want, and the database works out how to get it.

Picture a set of linked spreadsheets, where each sheet is a **table**, each line is a **row**, and an ID column ties one sheet to another. The examples use PostgreSQL, and MySQL, SQLite and the others are mostly the same.

Query not doing what you expect? Look in [Common Traps](#9-common-traps).

## If You Only Remember Six Things

1. **Reading:** `SELECT` columns `FROM` a table `WHERE` something is true.
2. **`UPDATE` or `DELETE` without `WHERE` changes every row,** so test the `WHERE` with a `SELECT` first.
3. **`JOIN` puts two tables side by side** where their IDs match.
4. **`GROUP BY` squashes rows into groups** so you can count or add them up.
5. **`WHERE` filters rows, and `HAVING` filters groups.**
6. **`NULL` means "unknown",** so check for it with `IS NULL`, never `= NULL`.

## 1. The Everyday Four

<div className="lead">

Almost everything you do is one of four things: add rows, read them, change them or delete them.

</div>

```sql
-- Add
INSERT INTO users (email, age)
VALUES ('ada@example.com', 30), ('ben@example.com', 25);

-- Read
SELECT id, email
FROM users
WHERE age > 18
ORDER BY created_at DESC
LIMIT 10;

-- Change
UPDATE users SET age = age + 1 WHERE id = 5;

-- Delete
DELETE FROM users WHERE id = 5;
```

### Filters to Copy

<div className="stack">

| You want | Write |
|---|---|
| A range, with both ends included | `WHERE age BETWEEN 18 AND 65` |
| Text that ends in something (`%` means "anything") | `WHERE email LIKE '%@example.com'` |
| Any value from a list | `WHERE status IN ('active', 'pending')` |
| Rows where a column is empty | `WHERE deleted_at IS NULL` |
| Two conditions at once, or either one | `WHERE a = 1 AND b = 2`, `WHERE a = 1 OR b = 2` |
| Newest first, then by ID | `ORDER BY created_at DESC, id ASC` |
| Page 3, with 10 rows per page | `LIMIT 10 OFFSET 20` |

</div>

## 2. Joining Tables

<div className="lead">

A join puts rows from two tables side by side, usually where an ID matches. The joins only differ in **what happens to rows with no match**.

</div>

<JoinFilm />

```sql
SELECT users.name, orders.item
FROM users
LEFT JOIN orders ON orders.user_id = users.id;
```

- **Left and right are where you write them.** The table after `FROM` is on the left, and the one after `JOIN` is on the right.
- **Plain `JOIN` means `INNER JOIN`,** so rows can quietly go missing. If you expected more rows, try `LEFT JOIN`.
- **`CROSS JOIN` doesn't match anything.** It pairs every row with every row, which is good for "all sizes in all colours".

### Find Rows With No Match

To find users who never ordered, keep every user and then look for the gaps:

```sql
SELECT users.id
FROM users
LEFT JOIN orders ON orders.user_id = users.id
WHERE orders.id IS NULL;
```

## 3. Counting and Adding Up

<div className="lead">

`GROUP BY` puts rows into piles. Then you ask one question about each pile, such as how many, how much or the biggest.

</div>

<Flow
  caption="Like sorting receipts into piles by month, then adding up each pile."
  steps={[
    { title: "All orders" },
    { title: "WHERE", note: "Throw some out first" },
    { title: "GROUP BY", note: "Make the piles" },
    { title: "COUNT or SUM", note: "One answer per pile" },
    { title: "HAVING", note: "Keep only some piles" },
  ]}
/>

```sql
SELECT status, COUNT(*) AS how_many, SUM(total) AS money
FROM orders
WHERE created_at >= '2026-01-01'
GROUP BY status
HAVING COUNT(*) > 5
ORDER BY how_many DESC;
```

**The rule that causes most errors:** every column you select must be in `GROUP BY`, or be inside one of these.

<div className="stack">

| You want | Write |
|---|---|
| How many rows | `COUNT(*)` |
| How many rows have a value | `COUNT(email)` |
| How many different values | `COUNT(DISTINCT user_id)` |
| The total or the average | `SUM(total)`, `AVG(total)` |
| The smallest or the biggest | `MIN(total)`, `MAX(total)` |

</div>

## 4. The Order It Really Runs In

<div className="lead">

You write `SELECT` first, but the database gets to it late. That's why a nickname you make in `SELECT` doesn't exist yet in `WHERE`, but works in `ORDER BY`.

</div>

| Order | Part | What it does |
|---|---|---|
| 1 | `FROM`, `JOIN` | Gets the tables and puts them together |
| 2 | `WHERE` | Throws out rows |
| 3 | `GROUP BY` | Makes the piles |
| 4 | `HAVING` | Throws out piles |
| 5 | `SELECT` | Picks the columns and names them |
| 6 | `ORDER BY` | Sorts what's left |
| 7 | `LIMIT` | Keeps the first few |

## 5. Making a Table

<div className="lead">

List the columns, say what type each one holds, and add the rules the database should enforce for you.

</div>

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,              -- counts up by itself
  email VARCHAR(255) NOT NULL UNIQUE, -- required, no repeats
  age INT CHECK (age >= 0),           -- your own rule
  created_at TIMESTAMP DEFAULT NOW()  -- filled in for you
);

CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id),   -- must be a real user
  total NUMERIC(10, 2) NOT NULL
);
```

- **Primary key:** the ID that makes each row unique.
- **Foreign key:** a column that points at another table's ID, like `orders.user_id`.

### Changing One Later

<div className="stack">

| You want to | Write |
|---|---|
| Add a column | `ALTER TABLE users ADD COLUMN nickname TEXT;` |
| Rename a column | `ALTER TABLE users RENAME COLUMN age TO years;` |
| Remove a column and its data | `ALTER TABLE users DROP COLUMN nickname;` |
| Remove the whole table | `DROP TABLE users;` |

</div>

## 6. All or Nothing: Transactions

<div className="lead">

A transaction makes several changes happen together, or not at all.

</div>

```sql
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;
```

Moving money takes two steps, and if the power went out between them, the money would disappear. Here, nothing counts until `COMMIT`. Write `ROLLBACK` instead to undo everything since `BEGIN`.

## 7. Making It Fast: Indexes

<div className="lead">

An index is like the one at the back of a book: the database jumps to the right page instead of reading every one.

</div>

```sql
CREATE INDEX idx_orders_user ON orders(user_id);

-- Is it being used?
EXPLAIN ANALYZE SELECT * FROM orders WHERE user_id = 5;
```

- **Add one to columns you often filter, join or sort by.** Each index makes saving a little slower, so don't add them everywhere.
- **Look for "Seq Scan" in the answer.** It means the whole table was read, which is fine for a small table and slow for a big one.
- **Foreign keys don't get one in PostgreSQL,** so add those yourself. Primary keys always get one, and MySQL covers foreign keys too.

More on this in [Scaling Databases](../system-design/scaling-databases.md).

## 8. Bigger Questions

<div className="lead">

Find what you're trying to do, then copy the example from the fold-outs below.

</div>

<Choose
  caption="Match the job."
  rows={[
    { when: "My query is getting long and hard to read", pick: "WITH (a CTE)", why: "Name a step, then use it like a table" },
    { when: "I want a total or rank next to each row", pick: "Window function", why: "Like GROUP BY, but the rows stay" },
    { when: "I want only the newest row per person", pick: "ROW_NUMBER" },
    { when: "Insert it, or update it if it's already there", pick: "Upsert" },
    { when: "I want different text depending on a value", pick: "CASE" },
  ]}
/>

<details>
<summary>WITH: Name a Step</summary>

```sql
WITH big_spenders AS (
  SELECT user_id, SUM(total) AS spend
  FROM orders
  GROUP BY user_id
  HAVING SUM(total) > 100
)
SELECT users.email, big_spenders.spend
FROM users
JOIN big_spenders ON users.id = big_spenders.user_id;
```

For a quick one, put the inner query right in the `WHERE`:

```sql
SELECT * FROM users
WHERE id IN (SELECT user_id FROM orders WHERE total > 100);
```

`WITH RECURSIVE` can call itself, which is how you walk a tree such as an org chart:

```sql
WITH RECURSIVE team AS (
  -- start with the boss
  SELECT id, manager_id, name FROM employees WHERE id = 1
  UNION ALL
  -- then everyone below
  SELECT e.id, e.manager_id, e.name
  FROM employees e
  JOIN team ON e.manager_id = team.id
)
SELECT * FROM team;
```

</details>

<details>
<summary>Window Functions: A Total or Rank Next to Each Row</summary>

```sql
SELECT
  name, department, salary,
  RANK() OVER (
    PARTITION BY department ORDER BY salary DESC
  ) AS dept_rank,
  AVG(salary) OVER (PARTITION BY department) AS dept_avg
FROM employees;
```

`PARTITION BY` makes the groups, and `ORDER BY` sets the order inside each one. `LAG()` and `LEAD()` work the same way, and look at the row before or after.

**The newest row per person:**

```sql
SELECT * FROM (
  SELECT *, ROW_NUMBER() OVER (
    PARTITION BY user_id ORDER BY created_at DESC
  ) AS rn
  FROM sessions
) t
WHERE rn = 1;
```

</details>

<details>
<summary>Upsert, CASE and COALESCE</summary>

```sql
-- Insert, or update if that id exists
-- (in MySQL: ON DUPLICATE KEY UPDATE)
INSERT INTO users (id, email) VALUES (1, 'ada@example.com')
ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email;

-- If / else
SELECT name,
  CASE
    WHEN age < 18 THEN 'minor'
    WHEN age < 65 THEN 'adult'
    ELSE 'senior'
  END AS age_group
FROM people;

-- The first value that isn't NULL
SELECT COALESCE(nickname, first_name, 'Unknown') FROM people;
```

</details>

<details>
<summary>Stacking Two Results: UNION, INTERSECT, EXCEPT</summary>

Both sides need the same number and type of columns. Put one of these between two `SELECT`s:

| Word | You get |
|---|---|
| `UNION` | Both, without repeats |
| `UNION ALL` | Both, with repeats. Faster. |
| `INTERSECT` | Only what's in both |
| `EXCEPT` | What's in the first but not the second (`MINUS` in Oracle) |

</details>

## 9. Common Traps

<div className="lead">

Most of these don't give you an error. You just get the wrong rows.

</div>

<Compare
  caption="NULL means unknown, and unknown = unknown isn't true. It's still unknown."
  items={[
    { level: "bad", title: "Never matches", text: "WHERE deleted_at = NULL" },
    { level: "good", title: "Works", text: "WHERE deleted_at IS NULL" },
  ]}
/>

<div className="stack">

| What happens | Why, and what to do |
|---|---|
| `WHERE COUNT(*) > 5` fails | The piles don't exist yet at that point. Use `HAVING` |
| `DISTINCT` still shows repeats | It compares the whole row, not only the first column |
| `= 'ada'` misses "Ada" | Capitals matter in PostgreSQL, so use `ILIKE` or `LOWER(name)`. They usually don't in MySQL |
| `NOT IN (...)` finds nothing | There's a `NULL` in the list. Use `NOT EXISTS` |
| A total is too high after a join | One row matched several, so it was counted several times. Add up first, then join |

</div>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What happens if you run DELETE FROM users; with no WHERE?", answer: "Every row is deleted." },
    { ask: "You want every user, including those with no orders. Which join?", answer: "A LEFT JOIN, with users on the left. A plain JOIN would drop everyone who has no orders." },
    { ask: "What's the difference between WHERE and HAVING?", answer: "WHERE filters rows before they're grouped, and HAVING filters the groups afterwards." },
    { ask: "How do you find rows where a column is empty (NULL)?", answer: "With IS NULL. Using = NULL never matches, because unknown = unknown is still unknown." },
    { ask: "Why use a transaction?", answer: "So that several changes all happen, or none do. If something breaks halfway, nothing is left half done." },
  ]}
/>

## Extra Details

<details>
<summary>ACID: The Four Promises of a Transaction</summary>

- **Atomicity:** all or nothing.
- **Consistency:** your rules, such as `NOT NULL`, always hold.
- **Isolation:** people working at the same time don't trip over each other.
- **Durability:** once saved, it survives a crash.

**Isolation has levels,** from loosest to strictest: `READ UNCOMMITTED`, `READ COMMITTED`, `REPEATABLE READ`, `SERIALIZABLE`. Stricter is safer but slower.

</details>

<details>
<summary>Normalization: Don't Write the Same Fact Twice</summary>

If a customer's address sits in every order, changing it means fixing every order. Put it in one place and point to it.

- **1NF:** one value per box, no lists.
- **2NF:** if the key is made of two columns, every other column depends on both.
- **3NF:** columns depend on the key, not on each other.

People sometimes copy data on purpose (**denormalize**) to make reading faster, mostly for reports. More in [Database Design](../system-design/database-design.md).

</details>

**Go deeper:** [SQLZoo](https://sqlzoo.net/) for practice, [Use The Index, Luke](https://use-the-index-luke.com/) for speed, and the [PostgreSQL docs](https://www.postgresql.org/docs/).
