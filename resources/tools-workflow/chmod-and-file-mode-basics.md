---
id: chmod-and-file-mode-basics
title: "Chmod Fundamentals"
sidebar_label: Chmod & File Permissions
description: File permissions on Linux in plain words, with a calculator for the numbers, and when chmod works on a Windows computer.
tags: [permissions, chmod, linux, cli, security, sysadmin]
---

import { Choose, Compare, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

On Linux and Mac, every file has a guest list: who can read it, who can change it and who can run it. `chmod` ("change mode") edits that list.

<Flow
  steps={[
    { title: "rwx", value: "You", note: "Read, write and run" },
    { title: "r-x", value: "Your Group", note: "Read and run" },
    { title: "r--", value: "Everyone Else", note: "Read only" },
  ]}
  caption="How to read rwxr-xr--: three people, three letters each"
/>

## If You Only Remember Four Things

1. **`chmod +x script.sh`** makes a script runnable. You'll use this one most.
2. **Read is 4, write is 2, run is 1.** Add them up for each person.
3. **`600` for secrets, `644` for files, `755` for folders and scripts.**
4. **Never fix a problem with `777`.** It lets anyone on the computer change the file.

## 1. Work Out the Number

<div className="lead">

Each person gets one digit, made by adding up what they may do: read is 4, write is 2 and run is 1.

</div>

<Flow
  caption="chmod 754: you, your group, then everyone else"
  steps={[
    { title: "You", value: "4 + 2 + 1 = 7", note: "Read, write and run" },
    { title: "Your Group", value: "4 + 1 = 5", note: "Read and run" },
    { title: "Everyone Else", value: "4", note: "Read only" },
  ]}
/>

<div className="stack">

| Number | Who can do what | Use it for |
| --- | --- | --- |
| `644` | You can change it, and everyone can read it | Normal files |
| `755` | You can change it, and everyone can read and run it | Scripts and folders |
| `600` | Only you can read or change it | Secrets, such as an SSH key |
| `700` | Only you can read, change or run it | A private script or folder |

</div>

<Choose
  rows={[
    { when: "A script I want to run", pick: "chmod +x script.sh" },
    { when: "A normal file", pick: "chmod 644 file" },
    { when: "A folder", pick: "chmod 755 folder" },
    { when: "An SSH key or .env file", pick: "chmod 600 file", why: "SSH refuses a key that others can read" },
  ]}
  caption="What are you setting?"
/>

## 2. Folders Are a Bit Different

<div className="lead">

On a folder, `x` means "go into it", so nobody can open what's inside without it.

</div>

<div className="stack">

| Letter | On a file | On a folder |
| --- | --- | --- |
| `r` read | See what's in it | List what's in it |
| `w` write | Change it | Add, rename and delete things in it |
| `x` run | Run it | Go into it |

</div>

**Deleting a file depends on the folder's `w`**, not the file's.

## 3. Letters Instead of Numbers

<div className="lead">

Letters change one thing and leave the rest alone, which is safer than a number when you only want one change.

</div>

```bash
chmod u+x script.sh     # you can also run it
chmod g-w file.txt      # your group can no longer change it
chmod o=r file.txt      # everyone else can read it, and only that
```

- **Who:** `u` you, `g` group, `o` others, `a` all
- **What:** `+` add, `-` take away, `=` set exactly

<details>
<summary>Whole Folders, and the First Letter in a Listing</summary>

`chmod -R` changes a folder and everything in it. A number is risky here, because files and folders need different ones. A capital `X` gives "run" only to folders, and to files that already have it:

```bash
chmod -R u=rwX,go=rX my-folder
```

In `ls -l`, one more letter comes before the nine: `-` is a file, `d` is a folder and `l` is a link.

</details>

## 4. Chmod or Chown?

<div className="lead">

`chmod` changes the rules, and `chown` changes the owner. If the file belongs to someone else, you need the second one.

</div>

<Compare
  items={[
    { title: "chmod", text: "Changes what people can do", note: "chmod 644 file.txt" },
    { title: "chown", text: "Changes who the owner is", note: "sudo chown your-username file.txt" },
  ]}
  caption="Two commands that are easy to mix up"
/>

**Still "Permission denied" after `chmod`?** Run `ls -l` and look at the owner. If it isn't you, `chown` is what you need.

## 5. Does It Work on Windows?

<div className="lead">

Only inside Linux, such as WSL or a server. Windows has its own permission system.

</div>

<Choose
  rows={[
    { when: "A Linux server or Docker container", pick: "Yes" },
    { when: "WSL, in your Linux home folder", pick: "Yes" },
    { when: "WSL, in /mnt/c", pick: "Not by default", why: "Those are Windows files" },
    { when: "Git Bash", pick: "Mostly no", why: "It runs without an error, but often changes nothing" },
    { when: "PowerShell or CMD", pick: "No", why: "Windows uses icacls instead" },
  ]}
  caption="Where are you typing?"
/>

**Need a script to be runnable for Linux users, from Windows?** Tell Git instead:

```bash
git update-index --chmod=+x script.sh
```

Then commit it. The file has to be in Git already.

A Windows listing such as `-a---` is something else: see [Windows File Attributes](./windows-file-attributes.md).

## Quick Check

<QuickCheck
  questions={[
    { ask: "What does 640 let people do?", answer: "You can read and change it, your group can read it, and everyone else gets nothing." },
    { ask: "Your script says Permission denied. What do you try first?", answer: "chmod +x script.sh" },
    { ask: "Why does a folder need x?", answer: "On a folder, x means you can go into it. Without it, you can't open the files inside." },
    { ask: "Why is 777 a bad fix?", answer: "Anyone on the computer can then change the file, including replacing it with something harmful." },
  ]}
/>
