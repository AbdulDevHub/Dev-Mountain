---
title: Running AI on Your Own Laptop (Ollama)
sidebar_label: Ollama Local LLMs
description: A plain-language guide to running AI models on your own computer with Ollama, picking one that fits, and keeping it updated.
tags: [ollama, llm, local-ai, powershell, automation]
---

import { Flow, Tiers, Choose } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

**Ollama** is a free app that runs AI models on your own computer. It works offline, nothing leaves your machine, and there's no bill. The catch is that a laptop can only fit small models, which are less clever than ChatGPT or Claude.

<Flow
  play
  caption="The model has to fit in memory (RAM) while it runs, and that's the whole challenge."
  steps={[
    { title: "Pick a model", note: "Small enough for your RAM" },
    { title: "Download it", note: "A few gigabytes, once" },
    { title: "It loads into RAM", note: "And stays while you chat" },
    { title: "Ask away", note: "No internet needed" },
  ]}
/>

## If You Only Remember Four Things

1. **Pick a model no bigger than half your RAM.** With 16 GB, that means 8 GB or less.
2. **Smaller is faster, and bigger is smarter.** Around 5 GB is a good middle on a laptop.
3. **Models never update themselves,** so you have to download them again.
4. **"Thinking" models feel slow on a laptop,** because they write notes to themselves before answering.

## 1. The Commands You Need

<div className="lead">

One command downloads a model and starts a chat. The other three look after what you have.

</div>

```powershell
ollama run qwen2.5-coder:7b   # download if needed, then chat
ollama list                   # what you have, and how big it is
ollama pull qwen2.5-coder:7b  # update it
ollama rm qwen2.5-coder:7b    # delete it to free space
```

Type `/bye` to leave a chat.

## 2. Will It Fit?

<div className="lead">

Look at the file size. With 16 GB, up to about 7 GB is comfortable, and over 9 GB freezes the computer.

</div>

<Tiers
  caption="File sizes for a laptop with 16 GB of RAM and no separate graphics card."
  tiers={[
    { range: "Under 5 GB", title: "Fast", note: "qwen2.5-coder:7b, gemma4:e2b-it-qat", level: "good" },
    { range: "5 to 7 GB", title: "Fine", note: "A short wait, then steady", level: "ok" },
    { range: "7 to 8.5 GB", title: "Slow", note: "Close your browser first", level: "warn" },
    { range: "Over 9 GB", title: "Don't", note: "Everything freezes. gemma4:e4b is 9.6 GB.", level: "bad" },
  ]}
/>

**Do you have a different amount of RAM?** Find a model's size in the [Ollama library](https://ollama.com/library), and compare it with this rough guide:

<div className="stack">

| Your RAM | Comfortable | The most that fits |
|---|---|---|
| **8 GB** | Under 3 GB | About 4 GB |
| **16 GB** | Under 7 GB | About 8.5 GB |
| **32 GB** | Under 16 GB, but slow above 7 GB | About 24 GB |
| **64 GB** | Under 32 GB, but slow above 7 GB | About 56 GB |

</div>

Without a separate graphics card, a big model is slow even when it fits.

**It freezes** because the computer uses the disk when RAM is full, and the disk is far slower. It's like working from a filing cabinet across the room instead of your desk.

<details>
<summary>Check Your Own RAM and Graphics</summary>

```powershell
# RAM in GB
$ram = Get-CimInstance Win32_PhysicalMemory
($ram | Measure-Object Capacity -Sum).Sum / 1GB

# Graphics card
Get-CimInstance Win32_VideoController |
  Select-Object Name, AdapterRAM
```

A separate graphics card with its own memory (**VRAM**) runs models much faster. Built-in graphics, such as Intel Iris Xe, share normal RAM, so the main processor does most of the work.

</details>

## 3. Reading a Model's Name

<div className="lead">

The name tells you the family, what the model is good at, and how big it is.

</div>

For example, `qwen2.5-coder:7b` breaks down like this:

| Part | Meaning |
|---|---|
| **qwen2.5** | The family and version |
| **coder** | What it is good at |
| **7b** | 7 billion parameters, roughly its brain size. Stay at 8b or below with 16 GB. |

You may also see **q4** or **q8**, which is how much the model has been squeezed, like a JPEG photo. **q4** is the usual choice, and **q8** takes about twice the space for a small gain.

<Choose
  caption="Two styles of model that behave very differently on a laptop."
  rows={[
    { when: "I want code or a quick answer", pick: "A direct model", why: "Such as Qwen 2.5 Coder. Starts right away." },
    { when: "I have a puzzle or tricky logic", pick: "A thinking model", why: "Such as Gemma 4. Expect a long pause first." },
  ]}
/>

## 4. Keeping Models Updated

<div className="lead">

This script checks every model you have. It only looks, unless you change the first line to `$true`.

</div>

```powershell
$download = $false  # change to $true to install the updates too

$models = (Invoke-RestMethod -Uri "http://localhost:11434/api/tags").models
foreach ($model in $models) {
    $name = $model.name
    $repo, $tag = $name -split ':', 2
    if (-not $tag) { $tag = "latest" }
    if ($repo -notlike "*/*") { $repo = "library/$repo" }

    try {
        $response = Invoke-WebRequest -Method Head -ErrorAction Stop `
            -Uri "https://registry.ollama.ai/v2/$repo/manifests/$tag" `
            -Headers @{ Accept = "application/vnd.docker.distribution.manifest.v2+json" }

        if ($model.digest -eq $response.Headers["ollama-content-digest"]) {
            Write-Host "[OK] $name is up to date" -ForegroundColor Green
        } elseif ($download) {
            Write-Host "[!] Updating $name..." -ForegroundColor Yellow
            ollama pull $name
        } else {
            Write-Host "[!] $name has an update" -ForegroundColor Yellow
        }
    } catch {
        Write-Host "[X] Could not check $name (custom or private model)" -ForegroundColor Red
    }
}
```

**It knows** because every model has a fingerprint, a long code that changes whenever the model does. The script compares yours with the one online.

An update only downloads the parts that changed. A brand new version, such as `qwen3`, has a new name, so you won't get it this way.

## 5. Trying a Better Model

<div className="lead">

Every month or so, download a new one and give it the same question as your old one.

</div>

<Flow
  play
  caption="If the new one isn't clearly better, keep what you have."
  steps={[
    { title: "See what's new", note: "Check a leaderboard for small open models" },
    { title: "Check the size", note: "7.5 GB or less" },
    { title: "Test it", note: "Same question to both" },
    { title: "Keep the winner", note: "Delete the other" },
  ]}
/>

- [Arena leaderboard](https://arena.ai/leaderboard): people vote on which answers are better.
- [Ollama library](https://ollama.com/library): every model and its size.

<details>
<summary>A Fair Test to Give Both Models</summary>

The rules make it easy to see which model really follows instructions.

```powershell
$question = @'
Write a Python function called find_common that takes two lists of numbers
and returns the unique numbers found in both.
Rules: do not use set(), sort the result from high to low, and show one example.
'@

$question | ollama run qwen2.5-coder:7b
$question | ollama run gemma4:e2b-it-qat
```

</details>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    {
      ask: "You have 16 GB of RAM. How big a model should you pick?",
      answer: "8 GB or less, which is half your RAM. Around 5 GB is a good middle.",
    },
    {
      ask: "Why does the computer freeze when a model is too big?",
      answer: "RAM is full, so it uses the disk instead, which is far slower.",
    },
    {
      ask: "What does the 7b in a model's name mean?",
      answer: "7 billion parameters, roughly its brain size.",
    },
    {
      ask: "What does q4 tell you?",
      answer: "How much the model has been squeezed. q4 is the usual choice.",
    },
  ]}
/>
