---
title: PowerShell
sidebar_label: PowerShell
description: "A PowerShell refresher in plain words: how commands are named, passing results along, your own shortcuts, and a lookup list."
tags: [powershell, windows, cli, sysadmin]
---

import { Choose, Compare, Flow } from "@site/src/components/Diagrams"
import { PipeFilm } from "@site/src/components/CodeFilms"
import QuickCheck from "@site/src/components/QuickCheck"

PowerShell is how you control Windows by typing. Its commands read like short instructions: a verb, a dash and a thing.

<Flow
  caption="Get-ChildItem C:\Projects -Recurse"
  steps={[
    { title: "Verb", value: "Get", note: "What to do" },
    { title: "Thing", value: "ChildItem", note: "Files and folders" },
    { title: "Where", value: "C:\\Projects" },
    { title: "Option", value: "-Recurse", note: "Inside folders too" },
  ]}
/>

## If You Only Remember Six Things

1. **Verb-Noun.** `Get-Process`, `Stop-Process`, `Start-Process`: guess, and you're often right.
2. **`|` passes things on, not text.** Each thing keeps its details, like a name and a size.
3. **`$_` means "this one"** when you go through a list.
4. **Compare with `-eq`, `-gt` and `-like`,** not `==` or `>`.
5. **`"$name"` fills in the value. `'$name'` doesn't.**
6. **Add `-WhatIf`** to see what a command would delete or change, without doing it.

## 1. Which PowerShell Do I Have?

<div className="lead">

You may have two. Windows comes with version 5.1, and version 7 is the newer one that you install yourself.

</div>

<Compare
  caption="Two versions can live on the same computer."
  items={[
    { level: "warn", title: "Windows PowerShell 5.1", text: "powershell", note: "Comes with Windows. No new features" },
    { level: "good", title: "PowerShell 7", text: "pwsh", note: "You install it. Newer, and works on Mac and Linux" },
  ]}
/>

Check with `$PSVersionTable.PSVersion`. Get version 7 with `winget install Microsoft.PowerShell`.

## 2. The Everyday Ones

<div className="lead">

Most everyday commands have a short name you may know from Linux.

</div>

<div className="stack">

| I want to... | Short | Full name |
|---|---|---|
| See what's here | `ls` | `Get-ChildItem` |
| Go somewhere | `cd` | `Set-Location` |
| Read a file | `cat` | `Get-Content` |
| Copy | `cp` | `Copy-Item` |
| Move or rename | `mv` | `Move-Item` |
| Delete | `rm` | `Remove-Item` |
| Make a folder | `mkdir` | `New-Item -ItemType Directory` |
| Find words in files | `sls` | `Select-String` |
| Clear the screen | `cls` | `Clear-Host` |

</div>

**Only the names match Linux, not the options.** `ls -la` doesn't work. Use `ls -Force` to see hidden files.

**`rm` skips the Recycle Bin.** Try `rm *.log -WhatIf` first.

## 3. Passing Things Along

<div className="lead">

On Linux, `|` passes text. Here it passes real things, so you can sort files by size without cutting up any text.

</div>

<PipeFilm shell="powershell" />

A few commands do most of the work:

<Choose
  caption="Say them out loud: where, sort, select."
  rows={[
    { when: "Keep only some", pick: "Where-Object Length -gt 1MB" },
    { when: "Put them in order", pick: "Sort-Object Length -Descending" },
    { when: "Pick the first few, or some columns", pick: "Select-Object Name, Length -First 5" },
    { when: "Do something to each one", pick: "ForEach-Object { $_.Name }", why: "$_ is the one you're on" },
    { when: "See what details a thing has", pick: "Get-Member", why: "Add it at the end" },
  ]}
/>

## 4. Comparing

<div className="lead">

PowerShell compares with a dash and a few letters, because `>` already means "save to a file".

</div>

<Choose
  caption="What are you comparing?"
  rows={[
    { when: "The same, or not", pick: "-eq  -ne" },
    { when: "Bigger, smaller", pick: "-gt  -lt" },
    { when: "At least, at most", pick: "-ge  -le" },
    { when: "Matches a pattern with *", pick: "-like \"*.log\"" },
    { when: "Matches a regex", pick: "-match \"^\\d+$\"" },
    { when: "Is it in this list?", pick: "$x -in $list" },
    { when: "And, or, not", pick: "-and  -or  -not" },
  ]}
/>

Type `5 > 3` by mistake, and you get a file called `3`.

Capitals don't matter: `"A" -eq "a"` is true. Use `-ceq` when they should.

## 5. Your Own Short Names

<div className="lead">

A function gives a long command a short name. Put it in your **profile**, a script that runs each time PowerShell opens, and it's always there.

</div>

Say you often check your public address. Make it a command:

```powershell
function myip { curl.exe checkip.amazonaws.com }
```

It's gone when you close the window. To keep it, open your profile:

```powershell
if (!(Test-Path $PROFILE)) { New-Item $PROFILE -ItemType File -Force }
notepad $PROFILE
```

Paste the function, save, and open a new window.

## 6. When It Breaks

<div className="lead">

Most errors here come from PowerShell being careful about scripts, or from quotes.

</div>

<Choose
  caption="Match the symptom."
  rows={[
    { when: "\"running scripts is disabled\"", pick: "Set-ExecutionPolicy RemoteSigned -Scope CurrentUser", why: "Lets your own scripts run" },
    { when: "My script isn't found", pick: ".\\script.ps1", why: "The .\\ means \"in this folder\"" },
    { when: "A quoted path only prints itself", pick: "& \"C:\\Program Files\\app.exe\"", why: "& means \"run this\"" },
    { when: "$name shows up as $name", pick: "Use double quotes" },
    { when: "curl acts strangely in 5.1", pick: "curl.exe", why: "There, curl is a nickname for something else" },
    { when: "[ ] in a file name breaks it", pick: "Use -LiteralPath", why: "They're seen as a pattern" },
    { when: "\"Access is denied\"", pick: "Open it as administrator" },
  ]}
/>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "How do you check that a is bigger than b?", answer: "$a -gt $b. Writing > would save to a file." },
    { ask: "What does $_ mean?", answer: "The item you're on right now, inside ForEach-Object or Where-Object." },
    { ask: "How is | different from Linux?", answer: "It passes real things with details, like a name and size. Linux passes text." },
    { ask: "How do you try a delete safely?", answer: "Add -WhatIf. It says what it would delete, and deletes nothing." },
    { ask: "Where do you put shortcuts you want to keep?", answer: "In your profile. Open it with notepad $PROFILE." },
  ]}
/>

## Look It Up

<details>
<summary>Getting Help</summary>

```powershell
Get-Help Copy-Item -Examples  # just the examples
Get-Command *process*         # every command with "process" in it
Get-Process | Get-Member      # what details does this have?
Get-Alias ls                  # what is ls short for?
Update-Help                   # download the full help
```

</details>

<details>
<summary>Files</summary>

```powershell
Get-ChildItem -Recurse -File        # every file, in folders too
New-Item notes.txt                  # an empty file
Copy-Item src backup -Recurse       # a whole folder
Remove-Item old -Recurse -Force     # a folder and all in it. No undo
Rename-Item old.txt new.txt
Test-Path notes.txt                 # does it exist?

Get-Content app.log -Tail 20 -Wait  # watch a log
Set-Content notes.txt "hello"       # replace what's in it
Add-Content notes.txt "more"        # add to the end
Select-String "error" *.log         # find words in files
(Get-Content a.txt) -replace "old", "new" | Set-Content a.txt
```

The brackets in the last one matter. They finish reading the file before writing to it.

</details>

<details>
<summary>Variables, Lists and Loops</summary>

```powershell
$name = "Sam"
$items = @("a", "b", "c")  # a list
$ages = @{ Sam = 30; Ali = 25 }  # names and values
"$name is $($ages.Sam)"    # $( ) for anything longer than a name

if ($items.Count -gt 2) { "many" } elseif ($items) { "some" } else { "none" }

foreach ($item in $items) { $item }
for ($i = 0; $i -lt 3; $i++) { $i }

switch ($name) {
  "Sam" { "Hi Sam" }
  default { "Who?" }
}
```

`@( )` is a list, and `@{ }` is names with values.

</details>

<details>
<summary>Functions and Scripts</summary>

```powershell
function Get-Square {
  param([int]$Number)
  $Number * $Number
}

Get-Square -Number 4             # 16
```

Options go after the name, with no brackets or commas. `Get-Square(4, 5)` passes one list, not two numbers.

A script is the same thing saved in a `.ps1` file. Run it with `.\script.ps1`.

</details>

<details>
<summary>Programs and Services</summary>

```powershell
Get-Process chrome
Stop-Process -Name chrome        # close it without asking
Start-Process notepad
Get-Service
Restart-Service Spooler          # as administrator
```

What has a port, such as 3000?

```powershell
Get-NetTCPConnection -LocalPort 3000 | Select-Object OwningProcess
```

</details>

<details>
<summary>Internet</summary>

```powershell
Test-Connection example.com               # ping
Test-NetConnection example.com -Port 443  # is this port open?
Resolve-DnsName example.com               # look up a domain
Invoke-RestMethod https://api.github.com  # get JSON, ready to use
Invoke-WebRequest https://example.com/a.zip -OutFile a.zip
```

</details>

<details>
<summary>About This Computer</summary>

```powershell
Get-ComputerInfo
Get-Volume  # disks, and how full
Get-CimInstance Win32_OperatingSystem
Get-WinEvent -LogName System -MaxEvents 20  # recent events
```

</details>

<details>
<summary>Saving Results</summary>

| Write this | What it does |
|---|---|
| `> file` | Saves, replacing what was there |
| `>> file` | Adds to the end |
| `2> file` | Only the errors |
| `*> file` | Everything |
| `\| Out-Null` | Throws it away |
| `\| Tee-Object file` | Saves it and shows it |
| `\| Set-Clipboard` | Copies it |
| `\| Export-Csv file.csv` | Saves a table for Excel |

</details>

<details>
<summary>Adding Modules, and Other Computers</summary>

```powershell
Find-Module *excel*
Install-Module ImportExcel -Scope CurrentUser

Enter-PSSession -ComputerName server1  # work on it
Invoke-Command -ComputerName server1 -ScriptBlock { hostname }  # one command
```

The other computer has to allow this first, with `Enable-PSRemoting`.

</details>

<details>
<summary>What the Execution Policy Is for</summary>

It stops you running a downloaded script by accident. It isn't a lock, since anyone at your computer can get around it.

- **Restricted:** no scripts. The normal setting for 5.1 on Windows 10 and 11
- **RemoteSigned:** your own scripts run, and downloaded ones must be signed. The normal setting for version 7

If you trust a downloaded script, `Unblock-File script.ps1` lets it run.

</details>

<details>
<summary>PowerShell Can Open More Than Folders</summary>

`cd HKCU:\Software` walks through the Windows registry as if it were folders, and `cd Env:\` your environment variables. `Get-PSDrive` lists them all.

</details>

**Ready-made scripts:** [Terminal Commands](./terminal-commands.md). **The older Command Prompt:** [Windows CMD Commands](./windows-cmd-commands.md). **The same on Linux:** [Linux](./linux.md).

**Go deeper:** [Microsoft's PowerShell docs](https://learn.microsoft.com/en-us/powershell/) and the [PowerShell Gallery](https://www.powershellgallery.com/).
