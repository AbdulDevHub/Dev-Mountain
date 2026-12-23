---
id: git-cheatsheet
title: Git & GitHub
sidebar_label: Git & GitHub
sidebar_position: 1
description: How Git works in plain words, with a simulator to try it, plus branches, merging, and the special files GitHub looks for.
tags: [git, github, version-control, ci-cd]
---

import { Choose, Compare, Flow } from "@site/src/components/Diagrams"
import { GitTrip } from "@site/src/components/Playground"
import QuickCheck from "@site/src/components/QuickCheck"

**Git** saves versions of your project, like save points in a game. **GitHub** is a website that keeps a copy of them online.

<Flow
  steps={[
    { title: "Edit", value: "Your Files", note: "Change things as usual" },
    { title: "git add", value: "Staged", note: "Pack what you want to save" },
    { title: "git commit", value: "Your Commits", note: "Seal the box and label it" },
    { title: "git push", value: "GitHub", note: "Post a copy online" },
  ]}
  caption="Every change makes the same trip"
/>

## If You Only Remember Five Things

1. **A commit is a save point.** Make small ones, often.
2. **`git add` packs the box, `git commit` seals it, `git push` posts it.**
3. **`git status`** tells you where you are and usually what to type next.
4. **A branch is a safe place to try things** without touching `main`.
5. **Committed work is hard to lose.** Work you never committed is easy to lose.

## 1. Try It

Press the buttons and watch the files move:

<GitTrip />

- **Commits live on your computer** until you push, so you can work offline.
- **Staging lets you choose.** You can save two files now and leave the third for later.

Looking for a command? See [Git Commands](../terminal-shell/git-commands.md).

<details>
<summary>The Proper Names</summary>

| Name | In plain words |
| --- | --- |
| **Repository** (repo) | The project and all its history, kept in a hidden `.git` folder |
| **Working directory** | The files you see and edit |
| **Staging area** (index) | The box you pack before a commit |
| **HEAD** | "You are here": the commit you're on |
| **Remote** | Another copy of the repo. `origin` is the usual name for the one on GitHub |
| **Clone** | A full copy of a repo, history included |

</details>

## 2. Branches

A branch is a separate line of work. Make one, try your idea, then bring it back if it's good.

```mermaid
gitGraph
  commit id: "Start"
  branch new-menu
  commit id: "Add menu"
  commit id: "Fix menu"
  checkout main
  commit id: "Fix typo"
  merge new-menu id: "Merge"
```

```bash
git switch -c new-menu    # make a branch and move to it
git switch main           # go back
git merge new-menu        # bring the work into main
```

You'll also see `git checkout -b new-menu`. That's the older way, and it does the same thing.

On GitHub, you usually push the branch and open a **pull request**: a page where people can look at the change before it's merged.

## 3. Merge or Rebase?

Both bring two lines of work together. They leave a different history behind.

<Compare
  items={[
    { title: "Merge", text: "Ties the two lines together, usually with an extra commit", note: "Shows what really happened. Always safe", level: "good" },
    { title: "Rebase", text: "Replays your commits as if you had started from the latest main", note: "A tidy straight line, but your commits get new IDs", level: "warn" },
  ]}
  caption="Not sure? Merge"
/>

**Only rebase commits that nobody else is using.** Their copy would still have the old ones.

## 4. Merge Conflicts

A conflict means two people changed the same lines, and Git wants you to choose. It marks the spot:

```text
<<<<<<< HEAD
your version
=======
their version
>>>>>>> new-menu
```

1. Edit the file until it reads the way you want.
2. Delete the three marker lines.
3. Run `git add` on the file, then `git merge --continue`.

**Want to back out?** `git merge --abort` puts everything back. In a rebase, use `git rebase --continue` or `git rebase --abort`.

During a rebase the two sides are swapped: the top part is the branch you're moving onto, and the bottom part is your commit.

## 5. Files Git Should Ignore

List them in a file called `.gitignore`:

```gitignore
node_modules/
dist/
*.log
.env
```

- **Never commit `.env`** or anything with a password in it. If you did, change the password. Deleting the file later doesn't remove it from the history.
- **Already committed the file?** `.gitignore` won't affect it until you run `git rm --cached file-name`.
- [Ready-made lists](https://github.com/github/gitignore) exist for most languages.

## 6. Files GitHub Looks For

Give a file one of these names, and GitHub does something with it:

<Choose
  rows={[
    { when: "Explain the project", pick: "README.md", why: "Shown on the repo's front page" },
    { when: "Let others use the code", pick: "LICENSE", why: "Without one, nobody else has permission to reuse it" },
    { when: "Tell people how to help", pick: "CONTRIBUTING.md", why: "Linked when someone opens an issue or pull request" },
    { when: "Say how to report a security problem", pick: "SECURITY.md", why: "Shown in the Security tab" },
    { when: "Set rules for behaviour", pick: "CODE_OF_CONDUCT.md" },
    { when: "Ask the right person for a review", pick: ".github/CODEOWNERS" },
    { when: "Fill in new issues and pull requests", pick: ".github/ISSUE_TEMPLATE/", why: "And .github/pull_request_template.md" },
    { when: "Keep packages up to date", pick: ".github/dependabot.yml" },
    { when: "Run tests on every push", pick: ".github/workflows/", why: "This is GitHub Actions" },
    { when: "Show a Sponsor button", pick: ".github/FUNDING.yml" },
  ]}
  caption="What do you want GitHub to do?"
/>

<details>
<summary>Examples to Copy</summary>

**CODEOWNERS**: asks these people for a review when matching files change. A team needs its organization's name in front.

```text title=".github/CODEOWNERS"
*.js      @your-username
/api/     @your-org/backend-team
```

**Dependabot**: opens a pull request when a package has an update.

```yaml title=".github/dependabot.yml"
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
```

**Issue form**: asks for what you need to know.

```yaml title=".github/ISSUE_TEMPLATE/bug_report.yml"
name: Bug Report
description: Tell us what went wrong
body:
  - type: textarea
    id: what-happened
    attributes:
      label: What happened?
    validations:
      required: true
```

**Sponsor button**

```yaml title=".github/FUNDING.yml"
github: [your-username]
```

</details>

## 7. GitHub Actions

Actions is a robot that runs your commands when something happens, such as testing every push.

<Flow
  steps={[
    { title: "Trigger", value: "on", note: "A push, a pull request, a time or a button" },
    { title: "Job", value: "jobs", note: "A fresh computer starts up" },
    { title: "Steps", value: "steps", note: "Your commands run in order" },
    { title: "Result", note: "A green tick or a red cross" },
  ]}
  caption="What happens in a workflow"
/>

```yaml title=".github/workflows/test.yml"
name: Test

on:
  push:
    branches: [main]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: npm test
```

`uses` runs a step someone else made, and `run` types a command.

<details>
<summary>More You Can Do</summary>

| Write | To |
| --- | --- |
| `workflow_dispatch:` under `on:` | Add a Run button |
| `schedule:` under `on:` | Run at set times |
| `needs: test` in a job | Wait for the `test` job. Jobs run side by side otherwise |
| `${{ secrets.MY_TOKEN }}` | Use a password saved in **Settings → Secrets and variables** |

Test on several versions at once:

```yaml
strategy:
  matrix:
    node-version: [22, 24, 26]
steps:
  - uses: actions/setup-node@v7
    with:
      node-version: ${{ matrix.node-version }}
```

**GitHub Pages** hosts a simple website for free from a repo. Turn it on under **Settings → Pages**.

</details>

## 8. Good Habits

- **Start commit messages with a type**: `feat: Add login`, `fix: Stop the menu flickering`. See the [Commit Lint Guide](./commit-lint-guide.md).
- **Pull before you start**, so you're not working on an old copy.
- **One change per branch** keeps pull requests easy to read.

<details>
<summary>First-Time Setup and Ways Teams Work</summary>

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git config --global init.defaultBranch main
git config --global core.editor "code --wait"
git config --global alias.lg "log --oneline --graph --all"   # now git lg works
```

| Way of working | In plain words |
| --- | --- |
| **Feature branches** | Each change gets a branch and a pull request. Good for most teams |
| **Trunk-based** | Tiny branches, merged into `main` every day |
| **Git Flow** | Extra branches for releases. For software that ships on a schedule |

</details>

**On GitHub:** add `/stargazers` to a repo's address to see who starred it. The [Agents tab](./github-agents-tab.md) lets an AI work on a repo.

## Quick Check

<QuickCheck
  questions={[
    { ask: "You ran git commit. Can your teammate see it?", answer: "Not yet. It's only on your computer until you run git push." },
    { ask: "What is the staging area for?", answer: "Choosing what goes into the next commit. It's the box you pack with git add." },
    { ask: "Why not rebase a branch other people are using?", answer: "It gives the commits new IDs, so their copy no longer matches yours." },
    { ask: "You added .env to .gitignore, but Git still tracks it. Why?", answer: "It was already committed. Run git rm --cached .env, and change any password that was in it." },
  ]}
/>

**Go deeper:** [Pro Git](https://git-scm.com/book/en/v2) (free book) and the [GitHub Actions docs](https://docs.github.com/en/actions).
