---
title: Terminal Themes & Configuration
sidebar_label: Terminal Themes & Configuration
description: How I set up Windows Terminal with Oh My Posh, the three themes I tried, and where the PowerShell profile lives.
tags: [powershell, windows, terminal, themes]
---

import { Flow } from "@site/src/components/Diagrams"

How to make Windows Terminal look good, and how mine is set up.

<Flow
  steps={[
    { title: "Windows Terminal", value: "The Window", note: "Font, colours and size" },
    { title: "PowerShell", value: "The Shell", note: "Runs what you type" },
    { title: "Oh My Posh", value: "The Prompt", note: "Draws the line before your cursor" },
  ]}
  caption="Three separate things, each with its own settings"
/>

## Set It Up

<div className="lead">

You need a font with icons in it, a program that draws the prompt, and one line in your profile that starts it.

</div>

**1. Install Oh My Posh** and a font that has the little icons:

```powershell
winget install JanDeDobbeleer.OhMyPosh --source winget
```

Open a new terminal, then:

```powershell
oh-my-posh font install JetBrainsMono
```

**2. Choose the font.** In Windows Terminal, press `Ctrl+,`, then go to **Defaults → Appearance → Font face** and pick **JetBrainsMono Nerd Font**.

**3. Turn on a theme.** Your **profile** is a script that runs every time PowerShell opens. Open it:

```powershell
if (!(Test-Path $PROFILE)) { New-Item $PROFILE -Force }
notepad $PROFILE
```

Add this line, save, and open a new terminal:

```powershell
oh-my-posh init pwsh --config tokyo | Invoke-Expression
```

**Seeing empty boxes instead of icons?** The font in step 2 isn't set.

## Themes I Tried

<div className="lead">

Swap `tokyo` for the name you like. There are [many more](https://ohmyposh.dev/docs/themes).

</div>

### Tokyo

The one I use: `tokyo`. Shows the date, memory, battery and how long each command took.

<img
  src="/terminal-themes/Tokyo.png"
  alt="Tokyo theme: a two-line prompt with the date, memory, battery and Git branch in brackets"
  style={{ maxWidth: "100%", borderRadius: "8px" }}
/>

### Blue Owl

`blue-owl`. Shorter, with the time on the right and a red label when a command fails.

<img
  src="/terminal-themes/Blue Owl.png"
  alt="Blue Owl theme: a blue prompt with the Git branch in yellow and the time on the right"
  style={{ maxWidth: "100%", borderRadius: "8px" }}
/>

### Unicorn

`unicorn`. Shows the full folder path, with a unicorn where you type.

<img
  src="/terminal-themes/Unicorn.png"
  alt="Unicorn theme: a blue folder path, the Git branch in orange and a unicorn before the cursor"
  style={{ maxWidth: "100%", borderRadius: "8px" }}
/>

## My Settings

<div className="lead">

I use dark, soft colours and a font that has the little icons.

</div>

| Setting | Mine |
| --- | --- |
| Color scheme | Catppuccin Mocha (added by hand, it isn't built in) |
| Font | JetBrainsMono Nerd Font, size 12 |
| Line height | 1.2 |

My profile has one more line, which makes folder names bright blue in PowerShell 7:

```powershell
$PSStyle.FileInfo.Directory = "`e[94m"
```

<img
  src="/terminal-themes/Terminal Configuration.png"
  alt="Windows Terminal appearance settings beside a PowerShell window and the profile script"
  style={{ maxWidth: "100%", borderRadius: "8px" }}
/>

## Keep the Profile Out of Documents

<div className="lead">

PowerShell looks for your profile in Documents, which may be inside OneDrive. You can keep the real file somewhere else and leave a pointer behind.

</div>

**The simple way** is a profile with one line in it. First, move the real one:

```powershell
New-Item -ItemType Directory "$HOME\AppData\Local\PowerShell" -Force
Move-Item $PROFILE "$HOME\AppData\Local\PowerShell\profile.ps1"
```

Then leave a line in the old place that runs it:

```powershell
Set-Content $PROFILE '. "$HOME\AppData\Local\PowerShell\profile.ps1"'
```

**From now on, edit the file in `AppData`, and don't delete it.** `$PROFILE` only points to it.

<details>
<summary>What I Did: A Symbolic Link</summary>

A symbolic link is a shortcut that programs treat as the real file. Move the profile as above, then run this instead of the last command. It needs a terminal opened **as administrator**, or Developer Mode turned on in Windows.

```powershell
New-Item -ItemType SymbolicLink -Path $PROFILE -Target "$HOME\AppData\Local\PowerShell\profile.ps1"
```

Check where it points:

```powershell
Get-Item $PROFILE | Select-Object FullName, LinkType, Target
```

```text
AppData\Local\PowerShell\profile.ps1                        the real file
Documents\PowerShell\Microsoft.PowerShell_profile.ps1       a link to it
```

</details>

<details>
<summary>Hide the PowerShell Folder</summary>

This hides the folder in Documents, whichever way you chose:

```powershell
attrib +h +s (Split-Path $PROFILE)
```

To bring it back:

```powershell
attrib -h -s (Split-Path $PROFILE)
```

`ls -Force` still shows hidden folders. More in [Windows File Attributes](../tools-workflow/windows-file-attributes.md).

</details>
