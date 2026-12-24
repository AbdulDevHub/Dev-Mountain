---
title: Python Scripts
description: Ready-to-run Python scripts, starting with one that joins a PDF's pages into a single long page.
tags: [python, scripts, automation, pdf, utilities]
---

import { Compare } from "@site/src/components/Diagrams"

Small scripts to save and run. They use [uv](../programming-languages/uv-python.md), which installs what a script needs by itself.

## Join a PDF Into One Long Page

<div className="lead">

This turns a PDF into one long page, which is good for notes and slides you'd rather scroll through without page breaks.

</div>

<Compare
  items={[
    { title: "Before", text: "Page 1, gap, page 2, gap, page 3", note: "White space at the top and bottom of each", level: "warn" },
    { title: "After", text: "One long page", note: "The gaps are gone. You can still select and search the text", level: "good" },
  ]}
  caption="What it does"
/>

Save this as `join_pdf.py`:

```python title="join_pdf.py"
# /// script
# dependencies = ["pymupdf"]
# ///
"""Join every page of a PDF into one long page, without the blank gaps."""

import sys
from pathlib import Path

import pymupdf

GAP = 12  # space between pages. 72 is one inch
BLANK = 245  # lighter than this counts as blank. 255 is pure white


def content_rows(page):
    """Where the content starts and ends on a page, or None if it's blank."""
    picture = page.get_pixmap(colorspace="GRAY")
    pixels, row = picture.samples, picture.stride
    rows = [y for y in range(picture.height) if min(pixels[y * row : (y + 1) * row]) < BLANK]
    return (rows[0], rows[-1] + 1) if rows else None


source = Path(sys.argv[1])
target = Path(sys.argv[2]) if len(sys.argv) > 2 else source.with_name(f"{source.stem}_joined.pdf")
if target.resolve() == source.resolve():
    sys.exit("Choose a different name for the new file.")

old = pymupdf.open(source)
old.bake()  # keep highlights, comments and filled-in forms
pages = []
for page in old:
    page.remove_rotation()
    if rows := content_rows(page):
        pages.append((page, *rows))
if not pages:
    sys.exit("Every page looks blank.")

margin = pages[0][1]  # keep the first page's top margin, and match it at the end
width = max(page.rect.width for page, _, _ in pages)
height = 2 * margin + sum(end - start for _, start, end in pages) + GAP * (len(pages) - 1)

new = pymupdf.open()
long_page = new.new_page(width=width, height=height)
y = margin
for page, start, end in pages:
    size = pymupdf.Rect(0, y, page.rect.width, y + end - start)
    long_page.show_pdf_page(size, old, page.number, clip=pymupdf.Rect(0, start, page.rect.width, end))
    y += end - start + GAP

new.save(target, garbage=3, deflate=True)
print(f"Joined {len(pages)} pages into {target}")
if height > 14400:
    print("It's longer than 200 inches, so some PDF apps may cut it off. Browsers are fine.")
```

Then run it:

```bash
uv run join_pdf.py notes.pdf
```

You get `notes_joined.pdf`, and the original isn't touched. To choose the name, add it at the end: `uv run join_pdf.py notes.pdf long.pdf`.

<div className="stack">

| If | Change |
| --- | --- |
| Pages look squashed together | Make `GAP` bigger |
| Gaps are still there, as in a scan with a grey background | Make `BLANK` smaller, such as 200 |
| Faint text gets cut off at the edges | Make `BLANK` bigger, such as 252 |

</div>

**Page numbers and footers stay**, because the script can't tell them from the rest of the page. Highlights and filled-in forms stay too, but you can't edit them any more, and links stop working.
