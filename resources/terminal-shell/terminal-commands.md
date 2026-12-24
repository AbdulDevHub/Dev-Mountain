---
title: Useful Terminal Commands
description: "Ready-made PowerShell commands to copy: finding files, renaming many at once, removing duplicates and packing a project for an AI."
sidebar_label: Terminal Commands (PowerShell)
tags: [powershell, windows, cli, nodejs, file-management]
---

import { Choose } from "@site/src/components/Diagrams"

Commands to copy and paste, for PowerShell on Windows. To understand how they work, see [PowerShell](./powershell.md).

<Choose
  caption="What do you need?"
  rows={[
    { when: "Rename lots of files", pick: "Section 1" },
    { when: "Find big, new or duplicate files", pick: "Section 2" },
    { when: "Give my project to an AI", pick: "Section 3" },
    { when: "Clean up a JavaScript project", pick: "Section 4" },
    { when: "Run a .sh file, or find my history", pick: "Section 5" },
  ]}
/>

:::warning[Before Anything That Deletes or Renames]
Add `-WhatIf` to the end of `Remove-Item` or `Rename-Item`. It shows what would happen and changes nothing. Take it off when the list looks right.
:::

## 1. Rename Many Files

<div className="lead">

Get the files, then pipe them to `Rename-Item`. Each command here ends with `-WhatIf`, so it only shows the new names until you take that off.

</div>

**Add words to the front of every picture here:**

```powershell
(Get-ChildItem -File | Where-Object Extension -in '.jpg', '.jpeg', '.png') |
  Rename-Item -NewName { "Holiday - $($_.Name)" } -WhatIf
```

**The same, in every folder below too:**

```powershell
(Get-ChildItem -Recurse -File -Include *.jpg, *.jpeg, *.png) |
  Rename-Item -NewName { "Holiday - $($_.Name)" } -WhatIf
```

**Swap one word for another:**

```powershell
(Get-ChildItem -File) |
  Rename-Item -NewName { $_.Name.Replace("draft", "final") } -WhatIf
```

The brackets make the list first. Without them, a file could be renamed twice.

## 2. Find Files

<div className="lead">

They mostly start the same way: `Get-ChildItem -Recurse -File` lists every file from here down, and the next part sorts or counts them.

</div>

**The 10 biggest:**

```powershell
Get-ChildItem -Recurse -File | Sort-Object Length -Descending |
  Select-Object -First 10 @{ n = "MB"; e = { [math]::Round($_.Length / 1MB, 1) } }, FullName
```

**The newest first:**

```powershell
Get-ChildItem | Sort-Object LastWriteTime -Descending
```

**How many of each type?**

```powershell
Get-ChildItem -Recurse -File |
  Group-Object Extension -NoElement |
  Sort-Object Count -Descending
```

**Draw the folders, and save the drawing:**

```powershell
tree . /F /A > tree.txt
```

`/F` adds the files, and `/A` uses plain characters.

**Empty folders:**

```powershell
Get-ChildItem -Recurse -Directory |
  Where-Object { !(Get-ChildItem -LiteralPath $_.FullName -Force) }
```

### Duplicates

This reads every file, so two copies match even with different names.

```powershell
$copies = Get-ChildItem -Recurse -File | Get-FileHash |
  Group-Object Hash | Where-Object Count -gt 1

# See them, one group at a time
$copies | ForEach-Object { $_.Group.Path; "" }

# Keep the first of each group, and delete the rest
$copies | ForEach-Object { $_.Group | Select-Object -Skip 1 } |
  ForEach-Object { Remove-Item -LiteralPath $_.Path -WhatIf }
```

**Never run this inside a code project.** Projects have identical files on purpose, such as empty ones.

## 3. Give a Project to an AI

<div className="lead">

Send the list of files when the AI only needs the shape of the project, and a zip when it needs the code.

</div>

**Just the list of files,** to paste into a chat:

```powershell
Get-ChildItem -Recurse -File |
  Where-Object FullName -notmatch '\\(node_modules|\.git|dist|build|\.next|\.cache)\\' |
  Resolve-Path -Relative | Set-Clipboard
```

It's now copied. To save it instead, end with `Out-File structure.txt`.

**The whole project as a zip,** without the bulky and secret parts:

```powershell
$skip = 'node_modules', '.git', 'dist', 'build', '.next', '.docusaurus',
  '.venv', '__pycache__', 'coverage'
$out = "$env:TEMP\project-for-ai"
Remove-Item $out -Recurse -Force -ErrorAction SilentlyContinue
$secret = '.env', '.env.*', '*.pem', '*.key', '*.pfx', '*.p12',
  'id_rsa*', 'id_ed25519*', '.npmrc', 'credentials*'
robocopy . $out /E /XD $skip /XF $secret *.zip *.log *.lock package-lock.json /NFL /NDL /NJH /NJS
Compress-Archive -Path "$out\*" -DestinationPath .\project-for-ai.zip -Force
```

- `/XD` skips folders, and `/XF` skips files
- **Look inside the zip before you upload it.** `$secret` lists the names it leaves out. A secret in any other file, or typed into your code, still goes in

## 4. Clean Up a JavaScript Project

<div className="lead">

These find mistakes and leftovers in your code. They only list them, so nothing is deleted.

</div>

```powershell
npx eslint .  # find mistakes in the code
npx knip  # find files, packages and exports you don't use
npx depcheck  # the older way to find unused packages. No longer updated
```

Read the list before you delete anything. A tool can miss something that's used in an unusual way.

**Update the package managers themselves:**

```powershell
npm install -g npm@latest pnpm@latest yarn
bun upgrade
```

If you installed pnpm or Yarn through Corepack, update them there instead.

## 5. Handy Extras

<div className="lead">

Three small jobs that are awkward to do by hand.

</div>

**Run a `.sh` file with the Bash that comes with Git:**

```powershell
& "C:\Program Files\Git\bin\bash.exe" script.sh
```

The `&` matters. Without it, PowerShell sees a piece of text and an error.

**Open every command you've ever typed:**

```powershell
notepad (Get-PSReadLineOption).HistorySavePath
```

Anything secret you typed may be in there too.

**Pictures 1280 pixels wide or less:**

```powershell
Add-Type -AssemblyName System.Drawing
Get-ChildItem -File -Recurse -Include *.jpg, *.jpeg, *.png | ForEach-Object {
  $file = $_
  try {
    $picture = [System.Drawing.Image]::FromFile($file.FullName)
    if ($picture.Width -le 1280) {
      [pscustomobject]@{ Name = $file.Name; Width = $picture.Width; Height = $picture.Height }
    }
    $picture.Dispose()  # let go of the file
  } catch {
    Write-Warning "Couldn't open $($file.Name)"
  }
}
```

**See also:** [Windows CMD Commands](./windows-cmd-commands.md) for shutdown timers and Wi-Fi passwords, [Git Commands](./git-commands.md), and [Linux](./linux.md) for the same jobs in Bash.
