---
sidebar_label: Browser Console Scripting
title: Browser Console Scripting
description: Paste-and-run scripts for any web page - save a table, copy every link, speed up a video, remove a pop-up and more.
tags: [javascript, devtools, browser, scripting, automation, dom]
---

import { Choose } from "@site/src/components/Diagrams"

Every browser has a **console**: a place to type commands to the page you're looking at. You can save a table, speed up a video or remove a pop-up, without installing anything.

It's like writing on a printed copy. Refresh, and you get a clean one. The website itself doesn't change, unless you click something that saves.

## Run a Script

<div className="lead">

A console script can do anything you can do on that site, so only paste code you understand.

</div>

1. Press `F12`, then click **Console**. On a Mac, press `Cmd+Option+J` in Chrome.
2. Paste the script and press **Enter**.
3. If Chrome warns you about pasting, type `allow pasting` first.

A bad script can take over your account. Be extra careful if a stranger tells you to paste something.

<Choose
  rows={[
    { when: "Save a table as a spreadsheet", pick: "Script 1" },
    { when: "Copy every link", pick: "Script 2" },
    { when: "Load a page that keeps growing", pick: "Script 3" },
    { when: "Make a video faster than 2x", pick: "Script 4" },
    { when: "Get rid of a pop-up", pick: "Script 5" },
    { when: "Dark mode, or change the words", pick: "Scripts 6 and 7" },
    { when: "Tick every box, or see a password", pick: "Scripts 8 and 9" },
    { when: "Look into a page I'm building", pick: "Scripts 10 to 12" },
    { when: "Move saved data to another site", pick: "Script 13" },
  ]}
  caption="What do you want to do?"
/>

## Get Things Out of a Page

<div className="lead">

These save a table, copy the links, or load the rest of a long page so you can.

</div>

<details>
<summary>1. Save a Table as a Spreadsheet</summary>

Downloads the first table as a CSV file, which Excel and Google Sheets open.

```js
(() => {
  const table = document.querySelectorAll("table")[0] // [1] is the second table
  if (!table) return console.error("There's no table on this page.")
  const cell = (el) => `"${el.innerText.trim().replaceAll('"', '""')}"`
  const rows = [...table.rows].map((row) => [...row.cells].map(cell).join(","))
  const link = document.createElement("a")
  link.href = URL.createObjectURL(new Blob(["\uFEFF" + rows.join("\n")], { type: "text/csv" }))
  link.download = "table.csv"
  link.click()
  console.log(`Saved ${rows.length} rows.`)
})()
```

</details>

<details>
<summary>2. Copy Every Link</summary>

```js
(() => {
  const links = [...new Set([...document.links].map((a) => a.href))]
  copy(links.join("\n"))
  console.log(`Copied ${links.length} links.`)
})()
```

For links to the same site only, add `.filter((href) => href.startsWith(location.origin))` after `.map(...)`.

</details>

<details>
<summary>3. Keep Scrolling Down</summary>

For pages that load more as you go. It stops after 20 times.

```js
(() => {
  let left = 20
  window.stopScrolling = () => clearInterval(timer)
  const timer = setInterval(() => {
    window.scrollTo(0, document.documentElement.scrollHeight)
    if (--left === 0) window.stopScrolling()
  }, 1500)
})()
```

To stop early, run `stopScrolling()`.

</details>

## Change How a Page Looks or Plays

<div className="lead">

Only you see these changes, and a refresh undoes them.

</div>

<details>
<summary>4. Set Any Video Speed</summary>

Many players stop at 2x. The browser goes up to 16x.

```js
document.querySelectorAll("video").forEach((video) => (video.playbackRate = 2.5))
```

If nothing happens, the video may be inside a frame. Right-click near it, choose **Inspect**, and run it again.

</details>

<details>
<summary>5. Remove a Pop-Up</summary>

1. Right-click the pop-up and choose **Inspect**.
2. In the panel, click lines until the whole pop-up is highlighted.
3. Go back to the console and run this. `$0` means "the thing I just clicked":

```js
$0.remove()
document.documentElement.style.overflow = document.body.style.overflow = "auto"
```

The second line lets you scroll again.

</details>

<details>
<summary>6. Dark Mode for Any Page</summary>

Flips the colours, then flips pictures back. Run it again to turn it off.

```js
(() => {
  const old = document.getElementById("my-dark-mode")
  if (old) return old.remove()
  const style = document.createElement("style")
  style.id = "my-dark-mode"
  style.textContent = `
    html { background: white; filter: invert(1) hue-rotate(180deg); }
    img, video, canvas { filter: invert(1) hue-rotate(180deg); }
  `
  document.head.append(style)
})()
```

</details>

<details>
<summary>7. Edit the Words on a Page</summary>

Good for trying out text, or tidying a page before a screenshot. Run it again to stop.

```js
document.designMode = document.designMode === "on" ? "off" : "on"
```

</details>

## Fill in Forms

<div className="lead">

These work on forms the browser can see, but nothing is sent until you press the button.

</div>

<details>
<summary>8. Tick Every Box</summary>

```js
document.querySelectorAll('input[type="checkbox"]:not(:checked):not(:disabled)').forEach((box) => box.click())
```

To untick them all, use `:checked` in place of `:not(:checked)`. Look at what you ticked before you save.

</details>

<details>
<summary>9. Show a Hidden Password</summary>

For checking what your browser filled in. Make sure nobody can see your screen.

```js
document.querySelectorAll('input[type="password"]').forEach((input) => (input.type = "text"))
```

</details>

<details>
<summary>Typing Into a React Page</summary>

On sites built with React, setting `input.value` looks right, but the site doesn't notice. This does it the way real typing would:

```js
(() => {
  const input = document.querySelector("#my-input")
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set
  setValue.call(input, "new text")
  input.dispatchEvent(new Event("input", { bubbles: true }))
})()
```

</details>

## For Pages You're Building

<div className="lead">

These help you find what's wrong with a page, or see how it's made.

</div>

<details>
<summary>10. Find Broken Pictures</summary>

Puts a red line around each one.

```js
(() => {
  const broken = [...document.images].filter((img) => img.complete && img.src && !img.naturalWidth)
  broken.forEach((img) => (img.style.outline = "3px solid red"))
  console.table(broken.map((img) => ({ picture: img.src })))
})()
```

Scroll through the page first, because pictures further down may not have loaded yet.

</details>

<details>
<summary>11. See What a Site Has Saved</summary>

```js
console.table({ ...localStorage })
console.table({ ...sessionStorage })
```

You can also see it, and change it, in the **Application** tab.

</details>

<details>
<summary>12. Click Anything to See Its Font and Colours</summary>

Press `Escape` to stop.

```js
(() => {
  const inspect = (event) => {
    event.preventDefault()
    event.stopPropagation()
    const { fontFamily, fontSize, fontWeight, color, backgroundColor } = getComputedStyle(event.target)
    console.table({ fontFamily, fontSize, fontWeight, color, backgroundColor })
  }
  const stop = (event) => {
    if (event.key !== "Escape") return
    document.removeEventListener("click", inspect, true)
    document.removeEventListener("keydown", stop)
    console.log("Stopped.")
  }
  document.addEventListener("click", inspect, true)
  document.addEventListener("keydown", stop)
})()
```

</details>

<details>
<summary>13. Move Saved Data to Another Site or Extension</summary>

Each site keeps its own saved data (`localStorage`). If you rename your site, or reinstall your extension, the new one starts empty.

**On the old page**, run this. It copies a ready-made script:

```js
copy(`Object.entries(${JSON.stringify({ ...localStorage })}).forEach(([key, value]) => localStorage.setItem(key, value))`)
```

**On the new page**, paste it, press Enter and refresh.

- **Don't share what it copies.** It can include what keeps you signed in.
- **For an extension**, open the console on the extension's own page, such as its options page.
- Data an extension keeps in `chrome.storage` isn't included.

</details>

## When It Doesn't Work

<div className="lead">

It's usually a refresh that cleared it, or a frame that hides the part you want.

</div>

<Choose
  rows={[
    { when: "It worked, then it was gone", pick: "You refreshed", why: "For something permanent, use Tampermonkey or an extension" },
    { when: "It can't find the thing on the page", pick: "It's inside a frame", why: "Choose the frame in the menu that says top, above the console" },
    { when: "Blocked by CORS", pick: "Open that site and run it there", why: "A page can't freely read other sites" },
    { when: "copy is not defined", pick: "Run it in the console itself", why: "copy and $0 only exist there" },
  ]}
  caption="What happened?"
/>
