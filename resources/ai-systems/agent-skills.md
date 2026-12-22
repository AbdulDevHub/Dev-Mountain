---
title: Agent Skills Library
description: What Agent Skills (SKILL.md folders) are, how to install them, and where to find good ones, including my own Agent Skills Factory.
tags: [ai, agents, agent-skills, tooling, automation]
---

An **Agent Skill** is a folder with a `SKILL.md` file (plus optional scripts and references) that teaches an AI coding agent how to do one job well. The agent reads the short description up front and loads the full instructions only when the task needs them. The format is open, so the same skill works in Claude Code, OpenAI Codex, Cursor, GitHub Copilot, Gemini CLI and others.

## My skill directory

**[Agent Skills Factory](https://github.com/AbdulDevHub/Agent-Skills-Factory)**: my open-source skills, MIT licensed.

```bash
npx skills@latest add AbdulDevHub/Agent-Skills-Factory
```

| Skill | What it does |
| --- | --- |
| `probe-my-brain` | Asks about what is unclear, then turns a rough idea into an approved build plan |
| `setup-agent-context` | Scaffolds `AGENTS.md` plus a `context/` folder for any codebase |
| `gitmoji-commit` | Commits staged files as `🐛 fix: ...` gitmoji + conventional commits |
| `polish-push` | End-of-day polish: SEO check, README refresh, commit and push |
| `humanizer` | Removes AI writing patterns from prose |
| `web-seo-optimization` | Meta tags, Open Graph, JSON-LD, sitemap and robots.txt for web apps |
| `omni-ui` | Designs, polishes and audits web UI |

See the [full skill list](https://github.com/AbdulDevHub/Agent-Skills-Factory#skills) and the [External Skills](https://github.com/AbdulDevHub/Agent-Skills-Factory/blob/main/External%20Skills.md) table of third-party skills I use, with their source repos and install commands.

## Finding more skills

- [agentskills.io](https://agentskills.io): the open `SKILL.md` specification.
- [skills.sh](https://skills.sh): searchable directory and leaderboard of public skills.
- [vercel-labs/skills](https://github.com/vercel-labs/skills): the `npx skills` CLI for installing skills into any agent.
- [anthropics/skills](https://github.com/anthropics/skills): Anthropic's official example skills (documents, design, testing).

## Skills Worth Knowing

### Security

- **Built-in `/security-review`** (Claude Code): a quick check of what you changed. Nothing to install. The same check also runs on pull requests as a [GitHub Action](https://github.com/anthropics/claude-code-security-review), but that needs a paid API key and is only safe on trusted PRs.
- **[Cloudflare security-audit-skill](https://github.com/cloudflare/security-audit-skill)**: a deep, multi-agent audit of the whole repo with verified findings. It uses a lot of tokens, so keep it switched off and run it before launching something public.

```bash
npx skills add https://github.com/cloudflare/security-audit-skill --skill security-audit
```

They don't replace each other: one is a quick diff check, the other a full audit. Both work on any code, not only websites (C, CLIs, extensions, mobile, AI apps).

### 3D and Blender

- **[blender-skills](https://github.com/kevinbadi/blender-skills)**: Claude Code skills that drive Blender through the `blender-mcp` addon: photo-to-3D models (Meshy), turntables, camera moves and transparent ProRes video. Needs Blender 5, a Meshy API key and ffmpeg; copy the skills into `.claude/skills/`.

## Install basics

```bash
# One skill from a repo
npx skills add vercel-labs/agent-skills --skill react-best-practices

# Globally, for Claude Code only, no prompts
npx skills add <owner>/<repo> -g -a claude-code -y
```
