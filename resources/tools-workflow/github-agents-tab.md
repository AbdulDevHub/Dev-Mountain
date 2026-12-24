---
title: GitHub Agents Tab
sidebar_label: GitHub Agents Tab
description: How to give a coding task to an AI on GitHub itself, what happens next, and what it costs.
tags: [github, ai, agents, copilot, workflow]
---

import { Choose, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

The **Agents** tab on a GitHub repo lets you hand a job to an AI. It works on GitHub's computers, so you can close your laptop, and it comes back with a pull request.

<Flow
  steps={[
    { title: "You ask", note: "Say what you want in a sentence or two" },
    { title: "It works", note: "On its own branch, on GitHub's computers" },
    { title: "Pull request", note: "It shows you what it changed" },
    { title: "You decide", note: "Merge it, ask for changes or close it" },
  ]}
  caption="Like leaving a note for a colleague and finding the work done"
/>

## If You Only Remember Three Things

1. **It never changes `main` by itself.** You get a pull request to check.
2. **You need a paid Copilot plan**, and each job uses some of it up.
3. **Small, clear jobs work best.** "Fix the broken link in the footer" beats "Improve the site".

## 1. Start a Job

<div className="lead">

You describe the job in plain words and choose which AI does it.

</div>

1. Open the repo and click **Agents**.
2. Type what you want done.
3. Choose who does it: **Copilot**, **Claude** or **Codex**.

**Can't see the tab, or Claude and Codex?** Turn them on in your Copilot settings, under cloud agent. In a company, an admin does this. Claude and Codex are still a public preview.

## 2. While It Works

<div className="lead">

You can watch, steer or stop it, and nothing reaches `main` until you say so.

</div>

<Choose
  rows={[
    { when: "See what it's doing", pick: "Open the session", why: "It lists each command and change" },
    { when: "Change its mind", pick: "Send a message", why: "Copilot only" },
    { when: "Call it off", pick: "Stop", why: "Work it already pushed stays on the branch" },
    { when: "Carry on in my terminal", pick: "Continue in Copilot CLI" },
    { when: "Clear old jobs away", pick: "Archive", why: "You can't delete them" },
  ]}
  caption="What do you want to do?"
/>

## 3. What It Costs

<div className="lead">

Each job uses two things from your plan: **GitHub Actions minutes** for the computer it runs on, and **AI credits** for the thinking.

</div>

## 4. Give It Your Rules

<div className="lead">

Write your rules in a file in the repo, and the AI reads them at the start of each job.

</div>

- **For every Copilot job in the repo:** write them in `.github/copilot-instructions.md` or `AGENTS.md`.
- **For one kind of job:** make a **custom agent**, a Markdown file with a name, a description and instructions. You can then pick it from the menu.

[Agent Skills](../ai-systems/agent-skills.md) are a similar idea for Claude Code.

## Quick Check

<QuickCheck
  questions={[
    { ask: "Can the agent break your main branch?", answer: "Not by itself. It works on its own branch, and nothing reaches main until you merge the pull request." },
    { ask: "You press Stop halfway. Is the work gone?", answer: "Anything it already pushed is still on its branch." },
    { ask: "Which is the better job to give it: \u0022clean up the code\u0022 or \u0022add a test for the login form\u0022?", answer: "The test. It's small, clear and easy for you to check." },
  ]}
/>

## Look It Up

This feature changes often, and this page was last checked in December 2026.

- [Manage your jobs](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/manage-agents)
- [Claude and Codex on GitHub](https://docs.github.com/en/copilot/concepts/agents/about-third-party-agents)
- [Custom agents](https://docs.github.com/en/copilot/concepts/agents/cloud-agent/about-custom-agents)
- [When the tab was added](https://github.blog/changelog/2026-01-26-introducing-the-agents-tab-in-your-repository)
