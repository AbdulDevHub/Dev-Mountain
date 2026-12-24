---
id: home-directory-map
title: What's in My Home Directory
sidebar_label: Home Directory Map
description: What each folder in my Windows home directory belongs to, and whether it's safe to delete.
tags: [windows, powershell, environment, configuration, directory-structure]
---

import { Choose, Tiers } from "@site/src/components/Diagrams"

Your home directory is `C:\Users\your-username`. Every tool you try leaves a folder there, usually starting with a dot. This page says what each one is.

**Can I delete it?**

<Tiers
  tiers={[
    { range: ".cache, npm-cache", title: "Yes", note: "Only saved downloads. They come back when needed", level: "good" },
    { range: ".m2\\repository, .ollama\\models", title: "Yes, but it's a big download again", note: "Anything you built yourself won't come back", level: "ok" },
    { range: "Folders of tools you removed", title: "Yes, after a look inside", note: "You lose its settings and chat history", level: "ok" },
    { range: ".ssh, .claude, .gitconfig", title: "No", note: "Keys, sign-ins and settings you'd miss", level: "bad" },
  ]}
  caption="From safe to not safe"
/>

## Find Out for Yourself

<div className="lead">

Look inside first. If you still can't tell, rename the folder and see if anything breaks.

</div>

**What is this folder?** Look inside. The names usually give it away:

```powershell
ls -Force ~\.mystery
```

**What's taking the space?** This lists the ten biggest folders. It can take a few minutes:

```powershell
Get-ChildItem ~ -Directory -Force | ForEach-Object {
  $size = (Get-ChildItem $_ -Recurse -File -Force -ErrorAction SilentlyContinue |
    Measure-Object Length -Sum).Sum
  [pscustomobject]@{ GB = [math]::Round($size / 1GB, 1); Folder = $_.Name }
} | Sort-Object GB -Descending | Select-Object -First 10
```

**Not sure if it's needed?** Rename it, such as `.thing` to `.thing-old`. If nothing breaks for a week, delete it.

## Take Care With These

<div className="lead">

Never put these in a repo or send them to anyone, and back them up before you delete them.

</div>

<div className="stack">

| Name | What it is |
| --- | --- |
| `.ssh` | Keys that let you into GitHub and servers |
| `.claude` and `.claude.json` | Claude Code: sign-in, settings, skills and memory |
| `.docker`, `.copilot`, `.gemini`, `.insforge`, `.prismic` | Can hold a sign-in for that service |
| `.gitconfig` | Your Git name, email and shortcuts |

</div>

## AI Tools

<div className="lead">

Every AI tool you try makes its own folder, so this is the group that grows fastest.

</div>

<div className="stack">

| Folder | Belongs to |
| --- | --- |
| `.agents` | My own skills repo, shared between AI tools |
| `.agent` | Skills for tools that look here instead |
| `.antigravity`, `.antigravity-ide` | Google Antigravity. The first is from before version 2, and the second is the one in use |
| `.augment` | Augment Code |
| `.cagent` | Docker's tool for running AI agents |
| `.claude`, `.claude.json` | Claude Code |
| `.cline` | Cline |
| `.codeium` | Codeium, now called Windsurf |
| `.copilot` | GitHub Copilot in the terminal |
| `.gemini` | Gemini CLI. Antigravity keeps things here too |
| `.insforge` | InsForge, a backend for AI agents |
| `.kilocode` | Kilo Code |
| `.ollama` | Ollama. Holds the AI models, so it's often huge |
| `.qoder` | Qoder, from Alibaba |
| `.qwen` | Qwen's coding tool, from Alibaba |
| `.roo` | Roo Code |
| `.securecoder` | Not sure. It holds only an ignore file |
| `.trae` | Trae, from ByteDance |

</div>

## Coding Tools

<div className="lead">

Most of these hold settings or downloads for one language or editor.

</div>

<div className="stack">

| Name | Belongs to |
| --- | --- |
| `.vscode` | VS Code's **extensions**. Your settings are in `%APPDATA%\Code\User` |
| `.vscode-shared` | Also VS Code. It makes this itself |
| `.bun` | Bun, and what you installed with it |
| `.m2` | Maven: every Java library you've used. Keep `settings.xml`, which can hold passwords |
| `.nuxt`, `.nuxtrc` | Nuxt |
| `.vuerc`, `.angular-config.json` | Vue and Angular choices for new projects |
| `.yarnrc`, `.czrc` | Yarn and Commitizen settings |
| `.degit` | Copies of project templates |
| `.lemminx` | XML help in VS Code |
| `.docker` | Docker |
| `.cisco` | Cisco's VPN app |
| `.bash_history`, `.lesshst`, `.viminfo` | What you typed in Bash, less and Vim |

</div>

## Shared by Many Tools

<div className="lead">

These names come from Linux, where every program uses the same few folders.

</div>

<div className="stack">

| Folder | Holds | Delete it? |
| --- | --- | --- |
| `.config` | Settings | No |
| `.local` | Programs and their data. `.local\bin` has commands I use | No |
| `.cache` | Saved downloads | Yes |
| `.thumbnails` | Small previews of pictures | Yes |
| `npm-cache` | Old npm downloads. npm now keeps them in `AppData\Local` | Yes |
| `pip`, `pipx` | Python tools installed with them | Only if you don't use those tools |

</div>

## Windows's Own

<div className="lead">

Windows made these, so leave them alone.

</div>

They are **Documents, Downloads, Music, Videos, Contacts, Favorites, Links, Saved Games, Searches** and **3D Objects**.

- **OneDrive** and **Creative Cloud Files** are copies of your online files. Deleting something there deletes it online too.
- **source** is where Visual Studio puts projects.
- **`%AppData%`** with the percent signs is a mistake. Some program was meant to use the real `AppData` folder, and made one with that name instead. Mine is empty.

## When a New One Appears

<div className="lead">

It nearly always belongs to the last thing you installed.

</div>

<Choose
  rows={[
    { when: "It starts with a dot", pick: "A tool made it", why: "Search the web for its name" },
    { when: "I just installed something", pick: "Probably that", why: "Sort by date: ls -Force ~ | sort CreationTime" },
    { when: "I know what it is now", pick: "Add it to this page" },
  ]}
  caption="Working out what it is"
/>

This list is from July 2026, and I checked in December that these folders are still there.
