---
title: Agent Skills Library
description: What agent skills are in plain words, how they load, how to install them, and where to find good ones, including my own Agent Skills Factory.
tags: [ai, agents, agent-skills, tooling, automation]
---

import { Flow, Choose } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

A **skill** is a folder of written instructions that teaches an AI agent to do one job well. Think of a recipe card: the agent already knows how to cook, and the card tells it how *you* want this dish made.

<Flow
  caption="The agent only opens a card when it needs it, so you can have many without slowing it down."
  steps={[
    { title: "Skim the titles", note: "Name and short description of each skill" },
    { title: "You ask", note: "\"Commit my changes\"" },
    { title: "Find a match", note: "The commit skill fits" },
    { title: "Open it", note: "Now it reads the full instructions" },
    { title: "Do the job", note: "Your way" },
  ]}
/>

## If You Only Remember Three Things

1. **A skill is just a folder with a `SKILL.md` file in it.** Plain text, sometimes with scripts.
2. **The description matters most.** It is all the agent sees when deciding whether to use the skill.
3. **Read a skill before installing it.** Your agent will follow whatever it says.

The same skill works in Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI and others.

## Installing One

```bash
# See what a repo offers and choose
npx skills@latest add AbdulDevHub/Agent-Skills-Factory

# Just one skill
npx skills add vercel-labs/agent-skills --skill react-best-practices
```

<details>
<summary>Install for every project, without questions</summary>

`-g` means global (every project), `-a` picks the agent, and `-y` answers yes to everything.

```bash
npx skills add <owner>/<repo> -g -a claude-code -y
```

</details>

## My Skills

From **[Agent Skills Factory](https://github.com/AbdulDevHub/Agent-Skills-Factory)**, my open-source collection:

<Choose
  caption="The most used ones. The full list is in the repo."
  rows={[
    { when: "I have a rough idea", pick: "probe-my-brain", why: "Asks questions, then writes a plan" },
    { when: "I'm starting a new project", pick: "setup-agent-context", why: "Writes the notes an agent needs" },
    { when: "I want to design or fix a page", pick: "omni-ui", why: "Designs, polishes and reviews web UI" },
    { when: "This text sounds like AI", pick: "humanizer", why: "Makes it sound like a person" },
    { when: "I want people to find my site", pick: "web-seo-optimization", why: "Search and social previews" },
    { when: "I want to save my changes", pick: "gitmoji-commit", why: "Writes a tidy commit message" },
    { when: "I'm done for the day", pick: "polish-push", why: "Final checks, then publishes" },
  ]}
/>

See the [full skill list](https://github.com/AbdulDevHub/Agent-Skills-Factory#skills) and the [skills by other people](https://github.com/AbdulDevHub/Agent-Skills-Factory/blob/main/External%20Skills.md) that I use.

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    {
      ask: "What is a skill, in plain words?",
      answer: "A folder with a SKILL.md file that tells an agent how to do one job your way.",
    },
    {
      ask: "How does the agent decide whether to use a skill?",
      answer: "From its description. That's all it sees before opening the skill.",
    },
    {
      ask: "What should you do before installing someone else's skill?",
      answer: "Read it. Your agent will follow whatever it says.",
    },
  ]}
/>

## Finding More

- [skills.sh](https://skills.sh): search public skills and see what's popular.
- [anthropics/skills](https://github.com/anthropics/skills): official examples from Anthropic.
- [agentskills.io](https://agentskills.io): the rules for how a skill is written.
- [vercel-labs/skills](https://github.com/vercel-labs/skills): the install tool used above.

## Skills Worth Knowing

### Security

| Skill | Use it for |
|---|---|
| **`/security-review`** (built into Claude Code) | A quick check of what you just changed |
| **[Cloudflare security-audit](https://github.com/cloudflare/security-audit-skill)** | A deep check of the whole project before going public. Uses a lot of tokens. |

<details>
<summary>Install and extra notes</summary>

```bash
npx skills add https://github.com/cloudflare/security-audit-skill --skill security-audit
```

- Both work on any code, not only websites.
- `/security-review` can also run on pull requests as a [GitHub Action](https://github.com/anthropics/claude-code-security-review). That needs a paid API key and is only safe on pull requests you trust.

</details>

### 3D and Blender

**[blender-skills](https://github.com/kevinbadi/blender-skills)** lets Claude Code control Blender: photos into 3D models, spinning product shots, camera moves and see-through video. It needs Blender 5, a Meshy API key and ffmpeg.
