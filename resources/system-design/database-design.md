---
id: database-design
title: "Database Design: Which Tables Do I Need?"
sidebar_label: Database Design
description: "Turn an idea into good tables: entities and relationships, keys, and normalization without the jargon."
tags: [databases, sql, normalization, erd, system-design]
---

import { Choose, Compare, Flow, Nodes } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Good database design comes down to one rule: **write each fact down in exactly one place.**

If a teacher's phone number is stored next to every class they teach, changing it means finding every copy. Miss one, and now the database disagrees with itself.

<Flow
  caption="From an idea to tables."
  steps={[
    { title: "List the things", note: "Students, courses" },
    { title: "Draw the links", note: "Students take courses" },
    { title: "Make tables", note: "One for each thing" },
    { title: "Check for copies", note: "Split any table that repeats facts" },
  ]}
/>

For writing the queries, see [SQL](../programming-languages/sql.md).

## If You Only Remember Five Things

1. **One table for each kind of thing.** One row for each thing.
2. **Every table needs a primary key:** a value that picks out exactly one row.
3. **Many-to-many needs a table in the middle.**
4. **Every column should describe the key, the whole key, and nothing but the key.**
5. **Let the database enforce the rules.** Code forgets, a constraint doesn't.

## 1. Things and Links

A quick sketch of the things and how they connect is called an **ER diagram** (entity-relationship).

<Nodes
  caption="A student takes many courses, and a course has many students. The grade belongs to neither: it belongs to the pair."
  width={460}
  height={110}
  nodes={[
    { id: "Student", x: 70, y: 55 },
    { id: "Enrolment", x: 230, y: 55, label: "Enrolment (grade)", on: true },
    { id: "Course", x: 390, y: 55 },
  ]}
  edges={[["Student", "Enrolment"], ["Enrolment", "Course"]]}
/>

<Choose
  caption="How to store each kind of link."
  rows={[
    { when: "One to many: a teacher has many courses", pick: "Put teacher_id in the course table", why: "The 'many' side points to the 'one'" },
    { when: "Many to many: students and courses", pick: "A table in the middle", why: "With both ids, plus facts about the pair" },
    { when: "One to one: a user has one profile", pick: "Usually one table", why: "Split only if one half is rarely needed" },
  ]}
/>

**Its own table, or just a column?** Make it a table if it has facts of its own, or if several rows share it.

## 2. Keys

| Word | Meaning |
|---|---|
| **Primary key** | The column (or columns) that picks out one row. Never empty, never repeated. |
| **Foreign key** | A column that holds another table's primary key |
| **Candidate key** | Any column that *could* be the primary key, such as an email |
| **Composite key** | A key made of two or more columns together |

**Use a made-up id** (a number or UUID) rather than an email or a name. Those change.

```sql
CREATE TABLE student (
  id    INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE
);

CREATE TABLE course (
  id    INTEGER PRIMARY KEY,
  title TEXT NOT NULL
);

CREATE TABLE enrolment (
  student_id INTEGER REFERENCES student(id) ON DELETE CASCADE,
  course_id  INTEGER REFERENCES course(id)  ON DELETE RESTRICT,
  grade      INTEGER CHECK (grade BETWEEN 0 AND 100),
  PRIMARY KEY (student_id, course_id)       -- a student enrols once per course
);
```

**When a parent row is deleted,** choose what happens to the rows that point to it:

| Choice | What happens | Use it when |
|---|---|---|
| `RESTRICT` | The delete is refused | The safe default |
| `CASCADE` | They're deleted too | They mean nothing alone |
| `SET NULL` | They stay, pointing at nothing | They still make sense |

## 3. Normalization: Removing Copies

Here is a table that repeats itself:

| student | course | teacher | teacher_phone |
|---|---|---|---|
| Ada | Databases | Lee | 555-01 |
| Bo | Databases | Lee | 555-01 |
| Ada | Art | Kim | 555-02 |

Three things go wrong:

- **Update:** Lee's phone changes, and you must fix every row.
- **Insert:** a new teacher with no students has nowhere to go.
- **Delete:** Ada drops Art, and Kim's phone number is gone.

There are two causes: **course → teacher** (the teacher depends on the course, not on the student) and **teacher → teacher_phone** (the phone depends on the teacher). Each is a **functional dependency**: know the left side, and there's only one possible right side.

<Compare
  caption="Split the table so that every arrow starts from a key."
  items={[
    { level: "bad", title: "One big table", text: "student, course,\nteacher, phone" },
    { level: "good", title: "Three small ones", text: "enrolment(student, course)\ncourse(course, teacher)\nteacher(teacher, phone)" },
  ]}
/>

### The Normal Forms

| Level | In plain words |
|---|---|
| **1NF** | One value in each box. No lists such as "red, blue". |
| **2NF** | With a two-column key, nothing depends on only half of it |
| **3NF** | No column depends on another non-key column |
| **BCNF** | Every arrow starts from a key. A slightly stricter 3NF. |

**Aim for 3NF or BCNF.** Later, you may copy something on purpose to make reading faster (**denormalizing**). Do it when you've measured a problem, and know who keeps the copies in step.

<details>
<summary>Finding the keys: attribute closure</summary>

Start with some columns. Follow every arrow you can, adding what you learn, until nothing changes. If you end up with every column, you started with a key.

```python
def closure(start, arrows):
    known = set(start)
    while True:
        new = {r for left, right in arrows if set(left) <= known for r in right} - known
        if not new:
            return known
        known |= new

arrows = [("C", "T"), ("T", "P")]          # Course -> Teacher, Teacher -> Phone
sorted(closure("SC", arrows))  # ['C', 'P', 'S', 'T']
```

Student and course together reach everything, so `SC` is a key. `C` alone never reaches `S`.

</details>

<details>
<summary>Splitting safely, and BCNF or 3NF?</summary>

- **Lossless:** joining the pieces gives back exactly the original table. This holds when the columns the two pieces share are a key of at least one of them. **You always need this.**
- **Dependency-preserving:** each rule can still be checked inside one table.

3NF can always give you both. BCNF removes slightly more repetition, but now and then a rule ends up spread over two tables. If so, stay with 3NF.

</details>

## 4. Views and Triggers

- **View:** a saved query that acts like a table. Use it to hide complicated joins, or to show people only some columns.
- **Trigger:** code that the database runs by itself when a row changes. Handy for a history log. Easy to forget it's there, so use few.

```sql
CREATE VIEW honour_roll AS
SELECT s.email, AVG(e.grade) AS average
FROM student s JOIN enrolment e ON e.student_id = s.id
GROUP BY s.id, s.email
HAVING AVG(e.grade) >= 85;
```

**Read next:** [Transactions and Indexes](./transactions-and-indexes.md).

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "What's the one rule behind good table design?", answer: "Write each fact down in exactly one place." },
    { ask: "How do you store a many-to-many link?", answer: "A table in the middle with both ids, plus any facts about the pair." },
    { ask: "What three problems come from repeated facts?", answer: "Updates can miss a copy, some facts have nowhere to go, and deleting one thing can lose another." },
    { ask: "What does 3NF mean in plain words?", answer: "Every column depends on the key, and not on some other column." },
    { ask: "Why not use an email as the primary key?", answer: "People change it, and every table that points to it would have to change too." },
  ]}
/>

## Extra Details

<details>
<summary>Relational algebra: the maths under SQL</summary>

The database turns your SQL into these small steps, then rearranges them to run faster.

| Symbol | Name | In SQL |
|---|---|---|
| σ | Select: keep some rows | `WHERE` |
| π | Project: keep some columns | `SELECT DISTINCT a, b` |
| ⋈ | Join: match rows up | `JOIN` |
| ρ | Rename | `AS` |
| ∪ ∩ − | Union, intersection, difference | `UNION`, `INTERSECT`, `EXCEPT` |
| 𝒢 | Group and add up | `GROUP BY` |

`π name (σ grade > 80 (Student ⋈ Enrolment))` means: join, keep grades above 80, show the names. In pure algebra there are never duplicate rows, but SQL keeps them unless you say `DISTINCT`.

</details>
