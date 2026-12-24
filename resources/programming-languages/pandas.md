---
title: "Pandas: Tables in Python"
sidebar_label: Pandas
description: "Load, clean, filter, group and join tables in Python with Pandas 3, using one small sales table from start to finish."
tags: [python, pandas, numpy, data-analysis, csv, cheatsheet]
---

import { Choose, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

**Pandas** is a spreadsheet you drive with code. You load a table, fix what's wrong with it, ask it questions and save the answer. Unlike a spreadsheet, you can run the same steps again tomorrow on new data.

<Flow
  play
  caption="Nearly every job goes in this order. Expect to spend most of your time on cleaning."
  steps={[
    { title: "Load", note: "From CSV, Excel or a database" },
    { title: "Look", note: "What's in it? What's missing?" },
    { title: "Clean", note: "Fix gaps, copies and wrong types" },
    { title: "Ask", note: "Filter, group, join" },
    { title: "Show", note: "A chart or a new file" },
  ]}
/>

## If You Only Remember Six Things

1. **A table is a DataFrame, and one column is a Series.**
2. **Look first:** `df.head()`, then `df.info()`.
3. **`df[test]` keeps the rows where the test is true.**
4. **Never loop over rows.** Do the whole column at once: `df["price"] * df["count"]`.
5. **Most things give you a new table.** Save it, or it's gone: `df = df.dropna()`.
6. **`groupby` is a pivot table:** split into groups, then work something out for each one.

:::note Which Version?
This page is for **Pandas 3**. Older tutorials show a few things that no longer work, listed in [Old Code](#8-old-code-that-breaks-in-pandas-3).
:::

## 1. Load and Look

<div className="lead">

Read the file, then check three things: the size, the types and the gaps.

</div>

```bash
uv add pandas matplotlib
uv add openpyxl   # only for Excel files
uv add pyarrow    # only for Parquet files
```

This little table is used on the whole page:

```csv title="sales.csv"
date,shop,item,price,count
2026-12-01,Toronto,Tea,4.5,10
2026-12-01,Ottawa,Tea,4.5,3
2026-12-02,Toronto,Mug,12.0,2
2026-12-02,Ottawa,Mug,,1
2026-12-03,Toronto,Tea,4.5,8
2026-12-03,Toronto,Tea,4.5,8
```

```python
import pandas as pd

df = pd.read_csv("sales.csv", parse_dates=["date"])

df.head()       # the first 5 rows
df.shape        # (6, 5): 6 rows, 5 columns
df.info()       # the type of each column, and how many are filled in
df.describe()   # average, smallest, largest
df["shop"].value_counts()   # how often each one appears
```

<div className="stack">

| To read | Use |
| --- | --- |
| CSV | `pd.read_csv("file.csv")` |
| Excel | `pd.read_excel("file.xlsx", sheet_name="May")` |
| A database | `pd.read_sql(query, connection)` |
| A big file you'll reuse | `pd.read_parquet("file.parquet")` |

</div>

Each has a partner for saving, such as `df.to_csv("new.csv", index=False)`. Without `index=False` you get an extra column of row numbers.

## 2. Pick Rows and Columns

<div className="lead">

Write a test in square brackets to pick rows. Use `.loc` when you want rows and columns together.

</div>

```python
df["item"]                      # one column
df[["item", "price"]]           # two columns: note the double brackets

df[df["price"] > 5]             # rows that pass the test
df[(df["shop"] == "Toronto") & (df["count"] > 5)]
df[df["item"].isin(["Tea", "Mug"])]

df.loc[df["count"] > 5, "item"] # rows by a test, then a column
df.iloc[0]                      # the first row, by position
df.sort_values("count", ascending=False)
```

- **Use `&`, `|` and `~`** for and, or and not. Put **brackets round each test**, or you get a confusing error.
- **`.loc` goes by name, and `.iloc` by position.** `.loc["a":"c"]` includes `c`, but `.iloc[0:3]` leaves out 3.

## 3. Clean It

<div className="lead">

Look for four problems: gaps, copies, wrong types and values that can't be true.

</div>

```python
df.isna().sum()                 # gaps in each column: price has 1
df.duplicated().sum()           # rows that are exact copies: 1

df = df.drop_duplicates()
averages = df.groupby("item")["price"].transform("mean")
df["price"] = df["price"].fillna(averages)
```

The last line fills the missing mug price with the average mug price.

<Choose
  caption="A gap is information too. Ask why it's empty before you fill it."
  rows={[
    { when: "Only a few rows, and you don't need them", pick: "df.dropna()" },
    { when: "Empty really means zero", pick: "fillna(0)" },
    { when: "A typical value will do", pick: "fillna with the average", why: "Use the median if a few values are huge" },
    { when: "A daily reading that was skipped", pick: "ffill()", why: "Repeats the last one" },
  ]}
/>

**Wrong types:** a number column that contains one word is read as text. Turn it back, and anything impossible becomes a gap:

```python
raw = pd.Series(["4.5", "n/a", "12"])
pd.to_numeric(raw, errors="coerce")   # 4.5, NaN, 12.0

names = pd.Series([" toronto", "Toronto "])
names.str.strip().str.title()         # Toronto, Toronto
```

`NaN` means "not a number", and it's how Pandas shows a gap.

## 4. Make New Columns

<div className="lead">

Write the sum once, and it happens on every row.

</div>

```python
df["total"] = df["price"] * df["count"]
df["weekday"] = df["date"].dt.day_name()

df["size"] = "small"
df.loc[df["total"] >= 24, "size"] = "big"
```

This is called **vectorized** code. Behind it is NumPy, which does the whole column in fast compiled code, often more than 100 times quicker than a Python loop.

- **`.dt`** is for dates, and **`.str`** is for text.
- **Change values with `.loc[rows, column]`**, all in one pair of brackets.

## 5. Group It

<div className="lead">

Split the table into groups, work something out for each, and get one row back per group.

</div>

<Flow
  play
  caption="Total sales for each shop."
  steps={[
    { title: "Split", note: "Toronto rows, Ottawa rows" },
    { title: "Work out", note: "Add up each pile" },
    { title: "Combine", note: "One row for each shop" },
  ]}
/>

```python
df.groupby("shop")["total"].sum()
# Ottawa      25.5
# Toronto    105.0

df.groupby("shop", as_index=False).agg(
    sales=("total", "sum"),
    orders=("total", "size"),
    best=("total", "max"),
)

df.pivot_table(index="shop", columns="item", values="total", aggfunc="sum")
```

- **`agg`** works out several things at once, and you choose the column names.
- **`transform`** gives back one value for *every row* instead of one per group. That's how the cleaning step filled the gap.

## 6. Join Two Tables

<div className="lead">

`merge` matches rows by a shared column, like a join in SQL.

</div>

```python
shops = pd.DataFrame({
    "shop": ["Toronto", "Ottawa"],
    "manager": ["Ana", "Ben"],
})

df.merge(shops, on="shop", how="left", validate="many_to_one")
```

- **`how="left"`** keeps every row of the first table. The default, `inner`, silently drops rows without a match.
- **`validate="many_to_one"`** stops with an error if a shop is listed twice. Without it, your sales would be counted twice.
- **To put tables under each other,** use `pd.concat([january, february])`.

New to joins? See [SQL](./sql.md).

## 7. Draw It

<div className="lead">

`.plot` is enough for a quick look.

</div>

```python
import matplotlib.pyplot as plt

daily = df.groupby("date")["total"].sum()
daily.plot(kind="line", title="Sales per Day")
plt.savefig("sales.png")
```

<Choose
  caption="Which chart?"
  rows={[
    { when: "Something changing over time", pick: "line" },
    { when: "Comparing a few groups", pick: "bar" },
    { when: "How values are spread out", pick: "hist" },
    { when: "Are two numbers related?", pick: "scatter" },
    { when: "Finding odd values", pick: "box", why: "They show up as lone dots" },
  ]}
/>

## 8. Old Code That Breaks in Pandas 3

<div className="lead">

Changing a table through two pairs of brackets no longer does anything. Use `.loc`.

</div>

<div className="stack">

| Old way | Now |
| --- | --- |
| Old: `df["size"][df["total"] > 5] = "big"` | Now: `df.loc[df["total"] > 5, "size"] = "big"` |
| Old: `df.fillna(method="ffill")` | Now: `df.ffill()` |
| Old: text columns have the type `object` | Now: they have the type `str` |
| Old: `.copy()` to silence `SettingWithCopyWarning` | Now: not needed, because that warning is gone |

</div>

A piece you cut from a table now always acts like a copy. Changing it never changes the original.

<details>
<summary>NumPy in One Minute</summary>

NumPy is the engine underneath. An **array** is a list where everything has the same type, which is why it's so fast.

```python
import numpy as np

a = np.array([[1, 2, 3], [4, 5, 6]])

a.shape          # (2, 3): 2 rows, 3 columns
a * 10           # every number times 10
a[a > 2]         # [3 4 5 6]
a[0, 1]          # 2: row 0, column 1
a.sum(axis=0)    # [5 7 9]: down each column
a.mean(axis=1)   # [2. 5.]: along each row
```

`axis=0` goes down, and `axis=1` goes across.

</details>

<details>
<summary>Jupyter Notebook Shortcuts</summary>

A **notebook** is a page of code boxes that you run one at a time, with the result under each. Press `Esc` first, then:

| Key | What it does |
| --- | --- |
| `A` / `B` | New box above / below |
| `M` / `Y` | Turn it into text / code |
| `D` `D` | Delete the box |
| `Z` | Undo |
| `Shift` + `Enter` | Run, and go to the next one |

Boxes remember the order you *ran* them, not the order on the page. Before you share one, use **Restart and Run All** to check that it works from top to bottom.

</details>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What are the first two things to run on a new table?", answer: "head() to see it, and info() for the types and the gaps." },
    { ask: "How do you keep only the rows where price is over 5?", answer: "df[df[\"price\"] > 5]" },
    { ask: "You ran df.dropna() and nothing changed. Why?", answer: "It gives you a new table. Save it with df = df.dropna()." },
    { ask: "What's the difference between .loc and .iloc?", answer: ".loc goes by name and .iloc goes by position." },
    { ask: "After a merge, you have fewer rows. What happened?", answer: "The default join drops rows without a match. Use how=\"left\"." },
  ]}
/>

**Watch it explained** (freeCodeCamp.org): [Data Analysis with Python](https://www.youtube.com/watch?v=r-uOLxNrNk8) is over 4 hours, from 2020, so check it against section 8. [A longer course](https://www.youtube.com/watch?v=GPVsHOlRBBI) with the same topics takes almost 10 hours.

**Go deeper:** the [official 10-minute guide](https://pandas.pydata.org/docs/user_guide/10min.html).
