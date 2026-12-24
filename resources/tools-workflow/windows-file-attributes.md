---
id: windows-file-attributes
title: "Windows File Attributes (the 'd-r--' Mode Column)"
sidebar_label: Windows File Attributes
description: What the letters in PowerShell's Mode column mean (d----, d-r--, -a---), and how to change them.
tags: [windows, powershell, file-attributes, cli, sysadmin]
---

import { Choose, Compare } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Run `ls` in PowerShell and each file starts with something like `-a---`. Those letters are **attributes**: small on/off switches that Windows keeps for each file.

They're sticky notes, not locks. They describe a file, but they don't decide who can open it.

## If You Only Remember Four Things

1. **Each letter is a switch.** A letter means on, and a dash means off.
2. **`-a---` is a normal file**, and `d----` is a normal folder.
3. **`d-r--` on Downloads is fine.** Read-only does almost nothing on a folder.
4. **These aren't permissions.** Who can open a file is a separate setting.

## 1. Read the Letters

<div className="lead">

Each place in `-a---` is one switch. A letter means it's on, and a dash means it's off.

</div>

| You see | It means |
| --- | --- |
| `-a---` | A normal file |
| `d----` | A normal folder |
| `d-r--` | One of Windows's own folders, such as Downloads |
| `-ar--` | A file that programs refuse to change |
| `-a-h-` | A hidden file |

What each letter stands for:

<div className="stack">

| Letter | Name | In plain words |
| --- | --- | --- |
| `d` | Directory | It's a folder |
| `l` | Link | It points to somewhere else. Takes the place of the `d` |
| `a` | Archive | It changed since the last backup. Nearly every file has this |
| `r` | Read-only | Programs refuse to change it. Mostly ignored on folders |
| `h` | Hidden | Left out of normal lists. `ls -Force` shows it |
| `s` | System | Windows treats it as its own, and hides it better |

</div>

**Why is Downloads read-only?** Windows uses that switch on its own folders to remember things like their special icon. You can still add and delete files.

## 2. Change Them

<div className="lead">

`attrib` flips the switches: `+` turns one on, and `-` turns it off.

</div>

<Choose
  rows={[
    { when: "See a file's switches", pick: "attrib notes.txt" },
    { when: "Hide it", pick: "attrib +h notes.txt" },
    { when: "Show it again", pick: "attrib -h notes.txt" },
    { when: "Stop accidental changes", pick: "attrib +r notes.txt" },
    { when: "Allow changes again", pick: "attrib -r notes.txt", why: "Try this when a file won't save" },
    { when: "List hidden files too", pick: "ls -Force" },
  ]}
  caption="What do you want to do?"
/>

<details>
<summary>The PowerShell Way</summary>

```powershell
(Get-Item notes.txt).Attributes  # see them as words
Set-ItemProperty notes.txt -Name IsReadOnly -Value $true
Get-ChildItem -Hidden            # only the hidden ones
```

To clear read-only on every file inside a folder, use `attrib -r "my-folder\*" /s`.

</details>

## 3. So What Does Control Access?

<div className="lead">

Windows permissions do. Three different systems look alike in a terminal, and only two of them can keep someone out.

</div>

<Compare
  items={[
    { title: "Attributes", text: "-a---", note: "Sticky notes. Anyone who can edit the file can change them", level: "warn" },
    { title: "Windows permissions", text: "Properties → Security", note: "The real lock on Windows. Set for each person", level: "good" },
    { title: "Linux permissions", text: "-rw-r--r--", note: "The real lock on Linux, changed with chmod", level: "good" },
  ]}
  caption="Sticky notes and locks"
/>

For the Linux ones, see [chmod](./chmod-and-file-mode-basics.md).

<details>
<summary>See and Change Windows Permissions</summary>

The list of who can do what is called an **ACL** (access control list).

```powershell
icacls my-folder                                    # see who has access
icacls my-folder /grant "other-username:(OI)(CI)R"  # let someone read everything in it
icacls my-folder /remove "other-username"           # take that person off the list
```

`(OI)(CI)` means "and everything inside". `R` is read, `M` is change and `F` is full control.

Never remove your own name, because you can lock yourself out. Try it on a test folder first.

</details>

## Quick Check

<QuickCheck
  questions={[
    { ask: "What is -a---?", answer: "An ordinary file. The a only means it changed since the last backup." },
    { ask: "Downloads shows d-r--. Can you still save files there?", answer: "Yes. Read-only does almost nothing on a folder." },
    { ask: "You hide a file with attrib +h. Is it private?", answer: "No. Anyone can list it with ls -Force and open it." },
    { ask: "A file refuses to save. Which switch might be on?", answer: "Read-only. Turn it off with attrib -r." },
  ]}
/>
