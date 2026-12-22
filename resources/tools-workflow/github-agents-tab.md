---
title: GitHub Agents Tab
sidebar_label: GitHub Agents Tab
description: What the Agents tab on a GitHub repo does, how to start and steer Copilot, Claude and Codex coding agent sessions, and what they cost.
tags: [github, ai, agents, copilot, workflow]
---

The **Agents** tab sits next to Code, Issues and Pull requests on a GitHub repo (added January 2026). It is where you hand a task to a cloud coding agent, watch it work, and pick up the pull request it opens. It only shows up once the **Copilot coding agent** is enabled for that repo. Details below are as of November 2026 and the feature is still changing, so check the linked docs.

## What You Can Do There

- **Start a task**: open the repo, click **Agents**, type what you want done, and pick the agent under the prompt box.
- **Pick an agent**: GitHub Copilot, **Claude** (built on the Claude Agent SDK) or **OpenAI Codex**. Claude and Codex are in public preview and run on your Copilot plan; enabling one installs its GitHub App.
- **Watch the session**: the log groups tool calls, shows command output and expandable diffs, and lists token usage, run time and which tests and linters ran.
- **Steer or stop**: send follow-up instructions mid-run (Copilot only; costs AI credits) or press **Stop**, which keeps any commits already pushed.
- **Review the result**: the agent pushes to a branch and opens a PR. Commits are authored by the agent with you as co-author.
- **Move elsewhere**: **Continue in Copilot CLI** gives a command to resume the session in your terminal; sessions also open in the GitHub app, mobile and github.com.
- **Tidy up**: archive old sessions (they cannot be deleted) or share a session link.

## Costs and Plans

- Each session uses **GitHub Actions minutes** and **Copilot AI credits**.
- Copilot Pro, Pro+ and Max users turn the agents on in their own Copilot settings; on Business and Enterprise an org or enterprise admin controls it.

## Custom Agents

Custom agents are Markdown files with YAML frontmatter (a name, a description and instructions) that you can share at repo, org or enterprise level. Pick one from the agent menu to run a task with your own rules. Repo-wide instructions for Copilot go in `.github/copilot-instructions.md`.

## Official Docs

- [Introducing the Agents tab](https://github.blog/changelog/2026-01-26-introducing-the-agents-tab-in-your-repository) (GitHub changelog)
- [Manage agent sessions](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/manage-agents)
- [Track Copilot sessions](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/coding-agent/track-copilot-sessions)
- [Third-party agents (Claude, Codex)](https://docs.github.com/en/copilot/concepts/agents/about-third-party-agents)
- [Custom agents](https://docs.github.com/en/copilot/concepts/agents/cloud-agent/about-custom-agents)
- [Agents panel](https://github.blog/changelog/2025-08-19-agents-panel-launch-copilot-coding-agent-tasks-anywhere-on-github): start tasks from any github.com page

:::tip Related
See [Git & GitHub](./git-cheatsheet.md) and [Agent Skills](../ai-systems/agent-skills.md).
:::
