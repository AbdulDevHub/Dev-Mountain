---
title: Tabs
description: Show several versions of the same thing in one place, and remember which one the reader picked.
tags: [docusaurus, mdx, reference]
---

import Tabs from "@theme/Tabs"
import TabItem from "@theme/TabItem"

<div className="lead">

Tabs hold several versions of the same thing, such as the steps for Windows and for Mac. The reader sees one at a time.

</div>

<Tabs groupId="system">
  <TabItem value="windows" label="Windows">

Press `Win` + `Shift` + `S` to take a screenshot.

  </TabItem>
  <TabItem value="mac" label="Mac">

Press `Cmd` + `Shift` + `4` to take a screenshot.

  </TabItem>
</Tabs>

## How to Write Them

The two imports go at the top of the page, under the settings.

```md
import Tabs from "@theme/Tabs"
import TabItem from "@theme/TabItem"

<Tabs groupId="system">
  <TabItem value="windows" label="Windows">

Press `Win` + `Shift` + `S`.

  </TabItem>
  <TabItem value="mac" label="Mac">

Press `Cmd` + `Shift` + `4`.

  </TabItem>
</Tabs>
```

- **`groupId`** remembers the choice. Pick Mac once, and every group called `system` shows Mac.
- **`default`** on a `TabItem` opens that one first. Without it, the first tab opens.
- **Keep the blank lines** round the text, or the formatting inside may not work.

**Don't hide anything important in the second tab.** Many people only read the first one.
