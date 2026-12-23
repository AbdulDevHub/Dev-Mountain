---
id: sql
title: SQL
sidebar_label: SQL
description: "A plain-language SQL refresher: reading, joining and grouping data, with a join tool to try, copy-paste queries and the common traps."
tags: [sql, databases, backend]
---

import { Flow, Choose, Compare } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"
import { JoinPicker } from "@site/src/components/Playground"

SQL is how you ask a database questions. You describe **what** you want, and the database works out how to get it.

Picture a set of linked spreadsheets. Each sheet is a **table**, each line is a **row**, and an ID column ties one sheet to another.

## If You Only Remember Six Things

1. **Reading:** `SELECT` columns `FROM` a table `WHERE` something is true.
2. **`UPDATE` or `DELETE` without `WHERE` changes every row.** Test the `WHERE` with a `SELECT` first.
3. **`JOIN` puts two tables side by side** where their IDs match.
4. **`GROUP BY` squashes rows into groups** so you can count or add them up.
5. **`WHERE` filters rows. `HAVING` filters groups.**
6. **`NULL` means "unknown".** Check it with `IS NULL`, never `= NULL`.

The examples use PostgreSQL. MySQL, SQLite and the others are mostly the same.

## 1. The Everyday Four

```sql
-- Create
INSERT INTO users (email, age) VALUES ('ada@example.com', 30), ('ben@example.com', 25);

-- Read
SELECT id, email FROM users
WHERE age > 18
ORDER BY created_at DESC
LIMIT 10;

-- Update
UPDATE users SET age = age + 1 WHERE id = 5;

-- Delete
DELETE FROM users WHERE id = 5;
```

### Filters to Copy

```sql
WHERE age BETWEEN 18 AND 65            -- includes 18 and 65
WHERE email LIKE '%@example.com'       -- % means "anything"
WHERE status IN ('active', 'pending')
WHERE deleted_at IS NULL
ORDER BY created_at DESC, id ASC       -- newest first, then by id
LIMIT 10 OFFSET 20                     -- skip 20, take 10 (page 3)
```

## 2. Joining Tables

A join matches rows from two tables, usually by an ID. The only question is **what happens to rows with no match**.

### Try It

<JoinPicker />

| Join | What you get |
|---|---|
| `INNER JOIN` (or just `JOIN`) | Only rows that match on both sides |
| `LEFT JOIN` | Everything on the left, with gaps as `NULL` |
| `RIGHT JOIN` | Everything on the right, with gaps as `NULL` |
| `FULL OUTER JOIN` | Everything from both |
| `CROSS JOIN` | Every row paired with every row, no matching. Good for "all sizes in all colours". |

**A trick worth knowing:** find the rows with *no* match, such as users who never ordered.

```sql
SELECT users.id
FROM users
LEFT JOIN orders ON orders.user_id = users.id
WHERE orders.id IS NULL;
```

## 3. Counting and Adding Up

`GROUP BY` puts rows into piles. Then you ask one question about each pile: how many, how much, the biggest.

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

**Rule:** every column you select must either be in `GROUP BY` or be inside something like `COUNT`, `SUM`, `AVG`, `MIN` or `MAX`.

## 4. The Order It Really Runs In

You write `SELECT` first, but the database gets to it late:

<Flow
  caption="This explains many confusing errors."
  steps={[
    { title: "FROM, JOIN" },
    { title: "WHERE" },
    { title: "GROUP BY" },
    { title: "HAVING" },
    { title: "SELECT" },
    { title: "ORDER BY" },
    { title: "LIMIT" },
  ]}
/>

So a nickname you make in `SELECT` doesn't exist yet in `WHERE`, but you can use it in `ORDER BY`.

## 5. Making a Table

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,               -- counts up by itself
  email VARCHAR(255) NOT NULL UNIQUE,  -- required, no repeats
  age INT CHECK (age >= 0),            -- your own rule
  created_at TIMESTAMP DEFAULT NOW()   -- filled in if you leave it out
);

CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id),    -- must be a real user
  total NUMERIC(10, 2) NOT NULL
);
```

- **Primary key:** the ID that makes each row unique.
- **Foreign key:** a column that points at another table's ID, like `orders.user_id`.

## 6. All or Nothing: Transactions

Moving money takes two steps. If the power goes out between them, money disappears. A **transaction** makes both happen, or neither.

```sql
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;   -- or ROLLBACK; to undo everything since BEGIN
```

## 7. Making It Fast: Indexes

An **index** is like the index at the back of a book: jump to the page instead of reading every one.

```sql
CREATE INDEX idx_orders_user ON orders(user_id);

-- Is it being used? "Seq Scan" means it read the whole table.
EXPLAIN ANALYZE SELECT * FROM orders WHERE user_id = 5;
```

- Add one to columns you often filter, join or sort by.
- Each index makes saving a little slower, so don't add them everywhere.
- **Primary keys get one automatically. Foreign keys don't in PostgreSQL,** so add those yourself. MySQL adds them for you.

More on this in [Scaling Databases](../system-design/scaling-databases.md).

## 8. Bigger Questions

<Choose
  caption="Each one is in the fold-outs below, ready to copy."
  rows={[
    { when: "My query is getting long and hard to read", pick: "WITH (a CTE)", why: "Name a step, then use it like a table" },
    { when: "I want a total or rank next to each row", pick: "Window function", why: "Like GROUP BY, but the rows stay" },
    { when: "I want only the newest row per person", pick: "ROW_NUMBER" },
    { when: "Insert it, or update it if it's already there", pick: "Upsert" },
    { when: "I want different text depending on a value", pick: "CASE" },
  ]}
/>

<details>
<summary>WITH: name a step</summary>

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
  SELECT id, manager_id, name FROM employees WHERE id = 1   -- start with the boss
  UNION ALL
  SELECT e.id, e.manager_id, e.name                         -- then everyone below
  FROM employees e
  JOIN team ON e.manager_id = team.id
)
SELECT * FROM team;
```

</details>

<details>
<summary>Window functions: a total or rank next to each row</summary>

```sql
SELECT
  name, department, salary,
  RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS dept_rank,
  AVG(salary) OVER (PARTITION BY department) AS dept_avg
FROM employees;
```

`PARTITION BY` makes the groups and `ORDER BY` sets the order inside each one. Others worth knowing: `LAG()` and `LEAD()` look at the row before or after.

**The newest row per person:**

```sql
SELECT * FROM (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC) AS rn
  FROM sessions
) t
WHERE rn = 1;
```

</details>

<details>
<summary>Upsert, CASE, COALESCE and counting unique values</summary>

```sql
-- Insert, or update if that id exists (MySQL: ON DUPLICATE KEY UPDATE)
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

-- How many different people ordered
SELECT COUNT(DISTINCT user_id) FROM orders;
```

</details>

<details>
<summary>Stacking two results: UNION, INTERSECT, EXCEPT</summary>

Both sides need the same number and type of columns. Put one of these between two `SELECT`s:

| Word | You get |
|---|---|
| `UNION` | Both, without repeats |
| `UNION ALL` | Both, with repeats. Faster. |
| `INTERSECT` | Only what's in both |
| `EXCEPT` | What's in the first but not the second (`MINUS` in Oracle) |

</details>

## 9. Common Traps

<Compare
  caption="NULL means unknown, and unknown = unknown isn't true. It's still unknown."
  items={[
    { level: "bad", title: "Never matches", text: "WHERE deleted_at = NULL" },
    { level: "good", title: "Works", text: "WHERE deleted_at IS NULL" },
  ]}
/>

- **`DISTINCT` looks at the whole row,** not only the first column.
- **Capitals matter in PostgreSQL text comparisons,** and usually don't in MySQL.
- **`WHERE COUNT(*) > 5` fails.** Use `HAVING`.

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "What happens if you run DELETE FROM users; with no WHERE?", answer: "Every row is deleted." },
    { ask: "You want every user, including those with no orders. Which join?", answer: "LEFT JOIN, with users on the left." },
    { ask: "What's the difference between WHERE and HAVING?", answer: "WHERE filters rows before grouping. HAVING filters the groups after." },
    { ask: "How do you find rows where a column is empty (NULL)?", answer: "IS NULL. Using = NULL never matches." },
    { ask: "Why use a transaction?", answer: "So several changes all happen, or none do." },
  ]}
/>

## Extra Details

<details>
<summary>ACID: the four promises of a transaction</summary>

- **Atomicity:** all or nothing.
- **Consistency:** your rules, such as `NOT NULL`, always hold.
- **Isolation:** people working at the same time don't trip over each other.
- **Durability:** once saved, it survives a crash.

**Isolation has levels,** from loosest to strictest: `READ UNCOMMITTED`, `READ COMMITTED`, `REPEATABLE READ`, `SERIALIZABLE`. Stricter is safer but slower.

</details>

<details>
<summary>Normalization: don't write the same fact twice</summary>

If a customer's address sits in every order, changing it means fixing every order. Put it in one place and point to it.

- **1NF:** one value per box, no lists.
- **2NF:** if the key is made of two columns, every other column depends on both.
- **3NF:** columns depend on the key, not on each other.

People sometimes copy data on purpose (**denormalize**) to make reading faster, mostly for reports. More in [Database Design](../system-design/database-design.md).

</details>

**Go deeper:** [SQLZoo](https://sqlzoo.net/) for practice, [Use The Index, Luke](https://use-the-index-luke.com/) for speed, and the [PostgreSQL docs](https://www.postgresql.org/docs/).
