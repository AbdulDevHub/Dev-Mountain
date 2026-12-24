---
title: Windows CMD Commands
sidebar_label: Windows CMD Commands
description: "Handy Windows commands: shut down on a timer, find a saved Wi-Fi password, hide a folder, and make your own shortcuts."
tags: [windows, cmd, powershell, cli]
---

import { Choose, Compare } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

**CMD** (Command Prompt) is the older Windows terminal. [PowerShell](./powershell.md) can do more, but these short commands are still handy, and most work in both.

<Compare
  caption="Which window am I in? Look at the start of the line."
  items={[
    { level: "ok", title: "Command Prompt", text: "C:\\>", note: "Older and simpler" },
    { level: "good", title: "PowerShell", text: "PS C:\\>", note: "Starts with PS" },
  ]}
/>

## If You Only Remember Four Things

1. **Add `/?` to any command** to see how it works, like reading the back of the box.
2. **`shutdown /a` cancels** a timed shutdown.
3. **`explorer .`** opens the folder you're in.
4. **Hidden isn't locked.** Hiding a folder doesn't protect it.

## 1. Shut Down, Sleep or Lock

<div className="lead">

`shutdown` does most of this. `/s` shuts down, `/r` restarts, and `/t` says how many seconds to wait first.

</div>

<div className="stack">

| I want to... | Type this |
| --- | --- |
| Shut down now | `shutdown /s /t 0` |
| Shut down in an hour | `shutdown /s /t 3600` |
| Restart now | `shutdown /r /t 0` |
| Cancel a timed one | `shutdown /a` |
| Hibernate | `shutdown /h` |
| Sleep | `rundll32.exe powrprof.dll,SetSuspendState 0,1,0` |
| Lock | `rundll32.exe user32.dll,LockWorkStation` |

</div>

**Save your work first.** When a timed one runs out, Windows closes your apps without asking.

Sleep, hibernate and lock have no timer of their own, so make the window wait first, and keep it open. This one hibernates in half an hour, and `Ctrl+C` cancels it:

```batch
timeout /t 1800 /nobreak && shutdown /h
```

The `&&` works in CMD and PowerShell 7, but not in the older PowerShell.

<Choose
  caption="What's the difference?"
  rows={[
    { when: "I'll be back soon", pick: "Lock", why: "Everything keeps running" },
    { when: "I'll be back today", pick: "Sleep", why: "Quick to wake. Uses a little power" },
    { when: "Keep my windows open, but use no power", pick: "Hibernate", why: "Saves everything to the disk first" },
    { when: "Something's acting up", pick: "Restart", why: "A fresh start for Windows" },
  ]}
/>

**Get into the BIOS:** `shutdown /r /fw /t 0` restarts straight into it. Open the window as administrator, and save your work first.

## 2. Find a Saved Wi-Fi Password

<div className="lead">

Windows remembers the password of every network you've joined, and two commands show it to you.

</div>

```batch
netsh wlan show profile
netsh wlan show profile "My Wi-Fi" key=clear
```

The first lists the networks you've used. The second shows the password, next to **Key Content**.

`netsh wlan show profile * key=clear` shows them all at once. If you save that to a file, delete it afterwards: anyone who opens it can read every password.

## 3. Everyday Tricks

<div className="lead">

These short commands save you a trip through menus and websites.

</div>

<div className="stack">

| Command | What it does |
|---|---|
| `explorer .` | Opens this folder in File Explorer |
| `start https://example.com` | Opens a website |
| `systeminfo` | Everything about this computer |
| `ipconfig` | Your address on this network |
| `command /?` | Help for any command |
| `cls` | Clears the screen |

</div>

**From the internet:**

<div className="stack">

| Command | What it does |
|---|---|
| `curl checkip.amazonaws.com` | Your public address |
| `curl wttr.in/London` | The weather |
| `curl qrenco.de/https://example.com` | A QR code, drawn in the window |
| `curl -I https://example.com` | Is this site up? Look for `200` |
| `curl -sIL https://short.link/abc \| findstr /i "location"` | Where does this short link really go? |

</div>

In the older PowerShell (5.1), type `curl.exe` instead of `curl`.

## 4. Hide a Folder

<div className="lead">

This hides a folder even from people who show hidden files, because it also marks it as a system folder. It doesn't lock it.

</div>

```batch
attrib +h +s secret-folder
```

To bring it back:

```batch
attrib -h -s secret-folder
```

**Hidden isn't locked.** Anyone who types its name, or tells Windows to show system files, can open it. To really protect files, put them in a zip with a password, using a tool such as 7-Zip. For more, see [Windows File Attributes](../tools-workflow/windows-file-attributes.md).

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "How do you cancel a timed shutdown?", answer: "shutdown /a." },
    { ask: "What happens to unsaved work when a timed shutdown runs out?", answer: "It's lost. Windows closes the apps without asking." },
    { ask: "You hid a folder with attrib. Is it safe?", answer: "No. It's only out of sight. Use a password-protected zip." },
    { ask: "How do you get help for a CMD command?", answer: "Add /? after it, like attrib /?." },
  ]}
/>

## Extra Details

<details>
<summary>Do Something at an Exact Time</summary>

For later **today**, Windows can keep a list of tasks. This one shuts down at 11:30 PM:

```batch
schtasks /create /tn "TimedShutdown" /tr "shutdown /s /t 60" /sc once /st 23:30
```

To remove it:

```batch
schtasks /delete /tn "TimedShutdown"
```

**The catch:** this always means today. At 10 PM, asking for 2 AM gives a time that has already gone, so it won't run. For after midnight, count the seconds and use the timed command at the top.

</details>

<details>
<summary>Sleep Keeps Hibernating</summary>

The sleep command hibernates instead when hibernation is on. To turn hibernation off, run `powercfg /h off` as administrator. That also turns off Fast Startup, and `powercfg /h on` brings both back.

</details>

<details>
<summary>Your Own Short Names in CMD</summary>

```batch
doskey myip=curl checkip.amazonaws.com
```

This lasts until you close the window. To keep it:

1. Save your `doskey` lines in a file, such as `C:\Users\your-username\macros.cmd`. Put `@echo off` on the first line.
2. Press `Win+R`, type `regedit` and open `HKEY_CURRENT_USER\Software\Microsoft\Command Processor`.
3. Add a **String Value** called `AutoRun`, and set it to the path of your file.

It now runs every time CMD opens. In PowerShell, use a [function in your profile](./powershell.md#5-your-own-short-names) instead.

</details>

<details>
<summary>Change How the Window Looks</summary>

| Command | What it does |
|---|---|
| `color 0A` | Green on black. `color` alone resets it |
| `title My Window` | Names the window |
| `prompt Hi$G` | Changes the start of the line to `Hi>`. `prompt` alone resets it |
| `doskey /history` | What you've typed in this window |

These are for CMD only.

</details>

<details>
<summary>Encrypt Files</summary>

`cipher /e folder` locks anything you add to that folder **from now on** to your Windows account. For the files already in it, also run `cipher /e folder\*`. Use `/d` instead of `/e` to undo either one. **Windows Home doesn't have this.** If you lose the account or its key, you lose the files, so back up the key first.

</details>

<details>
<summary>Hide a Zip Inside a Picture</summary>

```batch
copy /b photo.jpg + files.zip result.jpg
```

`result.jpg` opens as a picture, and also opens in 7-Zip. It's a fun trick, not protection, and many websites strip the extra part when you upload it.

</details>

**Go deeper:** [Microsoft's list of Windows commands](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands).
