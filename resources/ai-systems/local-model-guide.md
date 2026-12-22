---
title: Running AI on Your Own Laptop (Ollama)
sidebar_label: Ollama Local LLMs
description: A plain-language guide to running AI models on your own computer with Ollama, picking one that fits, and keeping it updated.
tags: [ollama, llm, local-ai, powershell, automation]
---

import { Flow, Tiers, Choose } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"
import { ModelFit } from "@site/src/components/Playground"

**Ollama** is a free app that runs AI models on your own computer. It works offline, nothing leaves your machine, and there is no bill. The catch is that a laptop can only fit small models, which are less clever than ChatGPT or Claude.

<Flow
  caption="The model has to fit in memory (RAM) while it runs. That is the whole challenge."
  steps={[
    { title: "Pick a model", note: "Small enough for your RAM" },
    { title: "Download it", note: "A few gigabytes, once" },
    { title: "It loads into RAM", note: "And stays while you chat" },
    { title: "Ask away", note: "No internet needed" },
  ]}
/>

## If You Only Remember Four Things

1. **Pick a model no bigger than half your RAM.** With 16 GB, that means 8 GB or less.
2. **Smaller is faster, bigger is smarter.** Around 5 GB is a good middle on a laptop.
3. **Models never update themselves.** You have to download them again.
4. **"Thinking" models feel slow on a laptop.** They write notes to themselves before answering.

## 1. The Commands You Need

```powershell
ollama run qwen2.5-coder:7b   # download if needed, then chat
ollama list                   # what you have, and how big it is
ollama pull qwen2.5-coder:7b  # update it
ollama rm qwen2.5-coder:7b    # delete it to free space
```

Type `/bye` to leave a chat.

## 2. Will It Fit?

<Tiers
  caption="File sizes for a laptop with 16 GB of RAM and no separate graphics card."
  tiers={[
    { range: "Under 5 GB", title: "Fast", note: "qwen2.5-coder:7b, gemma4:e2b-it-qat", level: "good" },
    { range: "5 to 7 GB", title: "Fine", note: "A short wait, then steady", level: "ok" },
    { range: "7 to 8.5 GB", title: "Slow", note: "Close your browser first", level: "warn" },
    { range: "Over 9 GB", title: "Don't", note: "Everything freezes. gemma4:e4b is 9.6 GB.", level: "bad" },
  ]}
/>

### Try It: Will This Model Fit?

Find a model's size in the [Ollama library](https://ollama.com/library), then set it here.

<ModelFit />

**Why it freezes:** when RAM is full, the computer uses the disk instead, which is far slower. It's like working from a filing cabinet across the room instead of your desk.

<details>
<summary>Check your own RAM and graphics</summary>

```powershell
# RAM in GB
(Get-CimInstance Win32_PhysicalMemory | Measure-Object -Property Capacity -Sum).Sum / 1GB

# Graphics card
Get-CimInstance Win32_VideoController | Select-Object Name, AdapterRAM
```

A separate graphics card with its own memory (**VRAM**) runs models much faster. Built-in graphics, such as Intel Iris Xe, share normal RAM, so the main processor does most of the work.

</details>

## 3. Reading a Model's Name

Take `qwen2.5-coder:7b`:

| Part | Meaning |
|---|---|
| **qwen2.5** | The family and version |
| **coder** | What it is good at |
| **7b** | 7 billion parameters, roughly its brain size. Stay at 8b or below with 16 GB. |

You may also see **q4** or **q8**. That is how much the model has been squeezed, like a JPEG photo. **q4** is the usual choice. **q8** takes about twice the space for a small gain.

<Choose
  caption="Two styles of model that behave very differently on a laptop."
  rows={[
    { when: "I want code or a quick answer", pick: "A direct model", why: "Such as Qwen 2.5 Coder. Starts right away." },
    { when: "I have a puzzle or tricky logic", pick: "A thinking model", why: "Such as Gemma 4. Expect a long pause first." },
  ]}
/>

## 4. Keeping Models Updated

This script checks every model you have. It only looks, unless you change the first line to `$true`.

```powershell
$download = $false   # change to $true to install the updates too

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

**How it knows:** every model has a fingerprint, a long code that changes whenever the model does. The script compares yours with the one online.

An update only downloads the parts that changed. A brand new version, such as `qwen3`, has a new name, so you won't get it this way.

## 5. Trying a Better Model

Worth doing every month or so:

<Flow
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
<summary>A fair test to give both models</summary>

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

Answer from memory first, then look.

<QuickCheck
  questions={[
    {
      ask: "You have 16 GB of RAM. How big a model should you pick?",
      answer: "8 GB or less. Around 5 GB is a good middle.",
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
