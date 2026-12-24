---
id: data-engineering
title: Data Engineering
sidebar_label: Data Engineering
description: "How data gets from an app's database to a report you can trust: pipelines, ETL and ELT, dbt, Airflow, and a tiny pipeline that runs on your computer."
tags: [data-engineering, etl, sql, dbt, airflow, python]
---

import { Choose, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

**Data engineering** is plumbing for data. Data sits in many places, and people need it clean and in one place. A data engineer builds the pipes, called **pipelines**, and makes sure nothing leaks.

<Flow
  play
  caption="An online shop's data, every night."
  steps={[
    { title: "Sources", note: "The shop's database, payments, ads" },
    { title: "Load", note: "Copy it all to one place" },
    { title: "Clean", note: "Fix copies, gaps and names" },
    { title: "Test", note: "Stop if something looks wrong" },
    { title: "Use", note: "Reports, dashboards and AI" },
  ]}
/>

## If You Only Remember Six Things

1. **Keep the raw data.** If a later step has a mistake, fix it and run it again.
2. **Don't run big reports on the app's own database.** They slow it down for customers, so copy the data to a **warehouse** first.
3. **ELT is the usual order now:** load first, then clean it inside the warehouse.
4. **Every step must be safe to run twice.** Steps fail, and you will run them again.
5. **Test the data as well as the code.** Wrong numbers don't show an error.
6. **Start small.** One script on a timer is fine until it isn't.

## 1. Where Data Lives

<div className="lead">

The app's database is built for many small jobs. A warehouse is built for a few huge questions.

</div>

<div className="stack">

| Place | Good at | Example |
| --- | --- | --- |
| App database | Finding or changing one order, fast | PostgreSQL |
| Warehouse | Adding up millions of orders | BigQuery, Snowflake |
| Data lake | Cheaply keeping files of any kind | Amazon S3 |
| On your computer | Practising, and small data | DuckDB |

</div>

A warehouse stores each *column* together instead of each row. To add up prices, it reads only the prices.

## 2. ETL or ELT?

<div className="lead">

Both have the same three steps: **extract** (take it out), **transform** (clean it) and **load** (put it in). Only the order changes.

</div>

<Choose
  caption="When do you clean?"
  rows={[
    { when: "The normal case", pick: "ELT", why: "Load it raw, then clean it with SQL. You can always start again from the raw copy" },
    { when: "Private details must never be stored", pick: "ETL", why: "Remove them before loading" },
  ]}
/>

And how often?

- **Batch:** a pile at a time, such as every night. Simple, and enough for most reports.
- **Streaming:** each event as it happens. Harder to run, so save it for things like spotting fraud.

## 3. Build a Tiny Pipeline

<div className="lead">

Python loads the raw orders, and **dbt** cleans, tests and adds them up. It all runs on your computer.

</div>

**dbt** runs your SQL files in the right order. Each file is one `select`, called a **model**, and becomes one table.

```bash
mkdir shop && cd shop
uv init --bare --python 3.12
uv add dbt-duckdb
mkdir models
```

**Step 1: load the raw data.** One order is in there twice, and one has no price.

```python title="load.py"
import duckdb

db = duckdb.connect("shop.duckdb")
db.sql("create schema if not exists raw")
db.sql("""
create or replace table raw.orders as
select * from (values
    (1, timestamp '2026-12-01 09:00', 4.5, 2),
    (1, timestamp '2026-12-01 09:00', 4.5, 2),
    (2, timestamp '2026-12-01 10:00', 12.0, 1),
    (3, timestamp '2026-12-02 10:00', null, 1),
    (4, timestamp '2026-12-02 11:00', 12.0, 3)
) t(order_id, ordered_at, price, quantity)
""")
```

**Step 2: tell dbt about the project.**

```yaml title="dbt_project.yml"
name: shop
version: "1.0"
profile: shop
model-paths: ["models"]
models:
  shop:
    +materialized: table
```

```yaml title="profiles.yml"
shop:
  target: dev
  outputs:
    dev: { type: duckdb, path: shop.duckdb }
```

**Step 3: clean it, then add it up.**

```sql title="models/clean_orders.sql"
select distinct
    order_id,
    cast(ordered_at as date) as order_date,
    price,
    quantity
from {{ source('raw', 'orders') }}
where price is not null
```

```sql title="models/daily_sales.sql"
select
    order_date,
    sum(price * quantity) as sales
from {{ ref('clean_orders') }}
group by order_date
```

**Step 4: say where the raw data is, and what must be true.**

```yaml title="models/schema.yml"
sources:
  - name: raw
    schema: raw
    tables:
      - name: orders

models:
  - name: clean_orders
    columns:
      - name: order_id
        data_tests: [unique, not_null]
```

**Step 5: run it.**

```bash
uv run python load.py
uv run dbt build --profiles-dir .
```

You get a `daily_sales` table: **21** for December 1 and **36** for December 2.

- **`source()`** is raw data that something else loaded, and **`ref()`** is another model. That's how dbt knows the order.
- **`dbt build`** makes each table and then tests it. If a test fails, the tables that depend on it aren't built.

:::note Dropping a Row Is a Decision
The order without a price just disappears here. In real work, count such rows and tell someone, because they may be real sales.
:::

## 4. Run It Every Night

<div className="lead">

Start with a timer. Move to **Airflow** when steps depend on each other and you need to see what failed.

</div>

<Choose
  caption="What should start the pipeline?"
  rows={[
    { when: "One script, once a day", pick: "cron", why: "A timer built into Linux: 0 3 * * * means 3:00 every night" },
    { when: "The code is already on GitHub", pick: "GitHub Actions", why: "Has a timer too, and keeps the logs" },
    { when: "Many steps that wait for each other", pick: "Airflow", why: "Retries, history and a page that shows what failed" },
  ]}
/>

In Airflow, a pipeline is a **DAG**: a list of steps with arrows that never go round in a circle.

```python title="dags/shop.py"
import pendulum
from airflow.sdk import dag, task


@dag(
    schedule="0 3 * * *",
    start_date=pendulum.datetime(2026, 12, 1, tz="UTC"),
    catchup=False,
)
def shop():
    @task.bash(retries=3)
    def load():
        return "cd /opt/shop && uv run python load.py"

    @task.bash
    def build():
        return "cd /opt/shop && uv run dbt build --profiles-dir ."

    load() >> build()


shop()
```

- **`>>` means "then".** `build` waits until `load` has worked.
- **`retries=3`** tries again by itself, because networks fail now and then.
- **`catchup=False`** skips the nights it missed. With `True`, it runs each one.

## 5. Make It Safe to Run Twice

<div className="lead">

Running a step again should give the same result, not double the data. The word for this is **idempotent**.

</div>

<div className="stack">

| Way | Safe to run twice? |
| --- | --- |
| Just add the new rows | No, you get every row twice |
| Replace the whole table | Yes, and it's fine while the table is small |
| Delete one day, then add that day again | Yes, and good for big tables |
| Update the row if its ID exists, otherwise add it | Yes, this is called an **upsert** |

</div>

Do the delete and the add in one transaction, so a crash in between doesn't leave a hole.

## 6. Which Tool Does What?

<div className="lead">

Learn SQL and Python first. The tools change, but those two stay.

</div>

<div className="stack">

| Job | Tool | In plain words |
| --- | --- | --- |
| Copy data in | Airbyte, Fivetran | Ready-made connectors, so you don't write a script for each source |
| Clean it | dbt | SQL files with an order and tests |
| Run it on time | Airflow, Dagster | The timetable and the alarm |
| Huge data | Spark | Splits the work over many computers |
| Streaming | Kafka | A conveyor belt for events |
| Same setup everywhere | Docker | Packs a program with everything it needs |

</div>

## When the Numbers Look Wrong

<Choose
  caption="Check these first."
  rows={[
    { when: "The total is too high", pick: "Rows counted twice", why: "A step ran twice, or a join matched several rows" },
    { when: "The total is too low", pick: "Rows were dropped", why: "By an inner join or a filter" },
    { when: "Yesterday is missing", pick: "The pipeline didn't run", why: "Check when the newest row arrived" },
    { when: "Sales are on the wrong day", pick: "Time zones", why: "Store UTC, and convert at the end" },
  ]}
/>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What's the difference between ETL and ELT?", answer: "ETL cleans before loading. ELT loads the raw data first and cleans it in the warehouse." },
    { ask: "Why not run reports on the app's database?", answer: "Big questions slow it down for customers." },
    { ask: "What does idempotent mean?", answer: "Running it again gives the same result." },
    { ask: "How does dbt know which model to build first?", answer: "From ref(), which says which model needs which." },
    { ask: "When is Airflow worth it?", answer: "When many steps wait for each other, and you need retries and a history." },
  ]}
/>

**Watch it explained:** [Data Engineering Course for Beginners](https://www.youtube.com/watch?v=PHsC_t0j1dU) (freeCodeCamp.org, 3 hours, 2024). It builds a bigger version with Docker, PostgreSQL, dbt, Airflow and Airbyte. Its Airflow code is for an older version.

**Go deeper:** the [dbt docs](https://docs.getdbt.com/) and the [Airflow tutorial](https://airflow.apache.org/docs/apache-airflow/stable/tutorial/taskflow.html). For tables in Python, see [Pandas](../programming-languages/pandas.md), and for queries, [SQL](../programming-languages/sql.md).
