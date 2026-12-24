---
id: wsl-dev-setup
title: The Ideal WSL Dev Setup (When You Need It)
sidebar_label: WSL Dev Setup
description: How to run Linux inside Windows with WSL - when it's worth it, where to keep your files, and how to use it with VS Code.
tags: [wsl, windows, linux, vscode, python, tmux]
---

import { Choose, Compare, Nest } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

WSL (Windows Subsystem for Linux) runs a real Linux computer inside Windows. You get Linux tools without giving up your Windows apps.

<Nest
  boxes={[
    {
      label: "Windows",
      note: "Your apps, your browser and VS Code",
      inside: [{ label: "WSL", note: "Linux, with its own files, its own Python and its own Node.js", on: true }],
    },
  ]}
  caption="Think of a flat inside your house: same building, separate kitchen"
/>

## If You Only Remember Four Things

1. **`wsl --install`** sets it up. **`wsl`** takes you in, and `exit` brings you back.
2. **Keep projects in Linux**, in `~/projects`. Working in `/mnt/c` is slow.
3. **Nothing is shared.** Python on Windows isn't Python in WSL, so install tools again inside.
4. **`code .` inside WSL** opens your normal VS Code, working on the Linux files.

## 1. Do You Need It?

<div className="lead">

Only if something you use needs Linux. A normal website works fine on Windows.

</div>

<Choose
  rows={[
    { when: "A tool only works on Linux", pick: "Yes" },
    { when: "Your code will run on a Linux server", pick: "Yes", why: "You'll meet problems early" },
    { when: "You use Docker Desktop", pick: "You probably have it", why: "It usually runs on WSL" },
    { when: "A normal website in Node.js or Python", pick: "Not really", why: "Windows is fine" },
  ]}
  caption="What are you doing?"
/>

## 2. Set It Up

<div className="lead">

One command installs it, and then you choose a username and password for Linux.

</div>

In PowerShell, opened **as administrator**:

```powershell
wsl --install
```

Restart if it asks. Then open **Ubuntu** from the Start menu and choose a username and password. They're only for Linux, and nothing shows while you type the password.

Bring Linux up to date:

```bash
sudo apt update && sudo apt upgrade
mkdir -p ~/projects
```

## 3. Where Files Go

<div className="lead">

Keep your projects in Linux's own folders. This one matters most, because reaching across to Windows files is slow.

</div>

<Compare
  items={[
    { title: "~/projects", text: "Linux files, used by Linux tools", note: "Fast", level: "good" },
    { title: "/mnt/c/Users/...", text: "Windows files, reached from Linux", note: "Slow for anything big. Fine for copying one file", level: "warn" },
  ]}
  caption="Keep the project on the same side as the tools"
/>

**To see Linux files in Windows**, run `explorer.exe .` inside WSL, or type `\\wsl.localhost\Ubuntu\home` in File Explorer. Pin your projects folder there for next time.

## 4. Use It With VS Code

<div className="lead">

You keep using the VS Code you have on Windows, and it works on the Linux files.

</div>

1. Install the **WSL** extension in the VS Code you already have.
2. Inside WSL, go to your project and run `code .`
3. The corner of the window says **WSL: Ubuntu**. The terminal in it is now Linux.

**Extensions:** themes and icons carry over. Others, such as Python and ESLint, need one click on **Install in WSL**.

## 5. Add Your Tools

<div className="lead">

WSL starts almost empty, so install your tools again inside it.

</div>

Python, with [uv](../programming-languages/uv-python.md):

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
```

This doesn't touch your Python on Windows.

**tmux** splits one terminal into several, and keeps them running if you close the tab by accident:

```bash
sudo apt install tmux
tmux                 # start
tmux attach          # come back later
```

Press `Ctrl+B` then `D` to leave it running. **Keep another WSL window open**, because Linux switches itself off soon after the last one closes, and tmux goes with it.

To use your mouse wheel in it, put `set -g mouse on` in `~/.tmux.conf`.

**Use Windows Terminal** to open it all. It lists Ubuntu in the `v` menu beside the tabs.

<details>
<summary>Linux Apps With Windows and Buttons</summary>

On Windows 11, Linux apps can open their own windows. There's nothing to set up:

```bash
sudo apt install x11-apps
xeyes            # a tiny test: two eyes that follow your mouse
```

They show up in the Start menu too. Microsoft has a [longer guide](https://learn.microsoft.com/en-us/windows/wsl/tutorials/gui-apps).

</details>

## 6. When It Breaks

These run in PowerShell:

<Choose
  rows={[
    { when: "Something is stuck or odd", pick: "wsl --shutdown", why: "Restarts Linux. Save your work in it first" },
    { when: "Linux apps won't open", pick: "wsl --update, then wsl --shutdown" },
    { when: "Which Linux do I have?", pick: "wsl --list --verbose" },
    { when: "Everything is slow", pick: "Move the project out of /mnt/c" },
    { when: "command not found, but it works in Windows", pick: "Install it inside WSL too" },
  ]}
  caption="What's wrong?"
/>

**Careful:** `wsl --unregister Ubuntu` deletes that Linux and every file in it.

## Quick Check

<QuickCheck
  questions={[
    { ask: "Your project installs very slowly in WSL. What do you check?", answer: "Where it is. If it's under /mnt/c, move it to ~/projects." },
    { ask: "You have Python on Windows. Is it in WSL too?", answer: "Not the same one. WSL has its own programs, so install what you need inside it." },
    { ask: "How do you open a WSL project in VS Code?", answer: "Go to its folder inside WSL and run code ." },
  ]}
/>

**On a Mac?** You don't need WSL: the Mac terminal is close to Linux already. [cmux](https://cmux.com/) is a Mac terminal made for running several AI agents side by side.
