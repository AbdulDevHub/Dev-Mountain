---
title: Alerts
description: The five coloured boxes, when to use each one, and how to give a box your own title.
tags: [docusaurus, markdown, reference]
---

<div className="lead">

An alert is a coloured box for something the reader must not miss. Put `:::` and a type above the text, and `:::` below it.

</div>

```md
:::tip

Run it once a week.

:::
```

:::tip

Run it once a week.

:::

## Which Colour

:::note

`note` is for something good to know.

:::

:::tip

`tip` is for a better or faster way.

:::

:::info

`info` is for background.

:::

:::warning

`warning` is for something that may go wrong. Older pages call it `caution`.

:::

:::danger

`danger` is for something you can't undo.

:::

## Your Own Title

```md
:::danger[This Deletes Everything]

There is no way back.

:::
```

:::danger[This Deletes Everything]

There is no way back.

:::

**One or two on a page is plenty.** When everything is in a box, people stop reading the boxes. Leave the blank lines in, or the formatting inside may not work.
