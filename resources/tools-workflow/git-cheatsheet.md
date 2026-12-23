---
id: git-cheatsheet
title: Git & GitHub
sidebar_label: Git & GitHub
sidebar_position: 1
description: How Git works in plain words, with a simulator to try it, plus branches, merging, and the special files GitHub looks for.
tags: [git, github, version-control, ci-cd]
---

import { Choose, Flow } from "@site/src/components/Diagrams"
import MergeOrRebase from "@site/src/components/Diagrams/MergeOrRebase"
import { GitTrip } from "@site/src/components/Playground"
import QuickCheck from "@site/src/components/QuickCheck"
import SiteLinks from "@site/src/components/SiteLinks"

**Git** saves versions of your project, a bit like save points in a game, so you can always go back to one that worked. **GitHub** is a website that keeps a copy of those versions online, where other people can see them and work on them with you.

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

1. **A commit is a save point.** Make small ones often, so there's always a recent one to go back to.
2. **`git add` packs the box, `git commit` seals it, and `git push` posts it.**
3. **`git status`** tells you where you are, and usually what to type next.
4. **A branch is a safe place to try things**, because nothing you do there touches `main` until you bring it back.
5. **Committed work is hard to lose**, but work you never committed is easy to lose.

## 1. Try It

Press the buttons and watch the files move from one place to the next:

<GitTrip />

- **Commits live on your computer** until you push them, so you can keep working and saving without the internet.
- **Staging lets you choose what goes into a commit.** You can save two files now and leave the third for later.

If you're looking for one particular command, see [Git Commands](../terminal-shell/git-commands.md).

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

A branch is a separate line of work. You make one, try your idea on it, and bring it back into `main` if it turns out well.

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

You'll also see `git checkout -b new-menu`, which is the older way to do the same thing as `git switch -c`.

On GitHub, you usually push the branch and open a **pull request**, which is a page where people can look at the change before it's merged.

## 3. Merge or Rebase?

You start a branch, and while you're working on it, somebody else adds to `main`. Now there are two lines of work, and both commands can bring them together. The names tell you how:

- **Merge joins** your branch to `main` and leaves both lines as they were.
- **Rebase** gives your branch a **new base**. It picks up your commits and puts them down again at the end of `main`.

<MergeOrRebase />

| | Merge | Rebase |
| --- | --- | --- |
| **Your commits** | Stay exactly the same | Are copied, and the copies get new IDs |
| **Extra commit** | Usually one, to join the lines | None |
| **History afterwards** | Shows the fork, as it really happened | One straight line that's easier to read |
| **Conflicts** | You fix them all in one go | You may have to fix them commit by commit |
| **Use it when** | You're bringing finished work into `main`, or you're not sure | You're catching up with `main` on a branch only you use |

**Only rebase commits that nobody else is using.** Other people would still have the old copies, and their history would no longer match yours.

After a rebase, `main` hasn't moved yet. To finish, switch to `main` and run `git merge new-menu`. Your commits already sit at the end of `main`, so Git only has to slide `main` forward and doesn't need an extra commit. That's called a **fast-forward**.

## 4. Merge Conflicts

A conflict means both sides changed the same lines, and Git wants you to choose which version to keep. It marks the spot in the file like this:

```text
<<<<<<< HEAD
your version
=======
their version
>>>>>>> new-menu
```

1. Edit the file until it reads the way you want, which can mean keeping one version or mixing the two.
2. Delete the three marker lines.
3. Run `git add` on the file, then `git merge --continue`.

**If you'd rather back out**, `git merge --abort` puts everything back the way it was. During a rebase, the matching commands are `git rebase --continue` and `git rebase --abort`.

A rebase also swaps the two sides, so the top part is the branch you're moving onto and the bottom part is your own commit.

## 5. Files Git Should Ignore

Some files don't belong in the history, such as downloaded packages, logs and passwords. List them in a file called `.gitignore`, and Git will leave them out:

```gitignore
node_modules/
dist/
*.log
.env
```

- **Never commit `.env`**, or anything else with a password in it. If you did, change the password, because deleting the file later doesn't remove it from the history.
- **If you already committed the file**, `.gitignore` won't affect it until you run `git rm --cached file-name`.
- **You don't have to write the list yourself.** There are [ready-made ones](https://github.com/github/gitignore) for most languages.

## 6. Files GitHub Looks For

When a file has one of these names, GitHub recognizes it and does something with it:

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

**CODEOWNERS** asks these people for a review when matching files change. If you name a team, put its organization's name in front.

```text title=".github/CODEOWNERS"
*.js      @your-username
/api/     @your-org/backend-team
```

**Dependabot** opens a pull request for you when a package has an update.

```yaml title=".github/dependabot.yml"
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
```

**An issue form** asks people for the details you need, so you don't have to chase them afterwards.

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

**A Sponsor button** needs only the name of the account to support:

```yaml title=".github/FUNDING.yml"
github: [your-username]
```

</details>

## 7. GitHub Actions

Actions is a robot that runs your commands when something happens. The most common use is testing the code on every push, so you find out right away when a change breaks something.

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

In the steps, `uses` runs something another person already made, and `run` types a command as you would in a terminal.

<details>
<summary>More You Can Do</summary>

| Write | To |
| --- | --- |
| `workflow_dispatch:` under `on:` | Add a Run button |
| `schedule:` under `on:` | Run at set times |
| `needs: test` in a job | Wait for the `test` job, because jobs run side by side otherwise |
| `${{ secrets.MY_TOKEN }}` | Use a password saved in **Settings → Secrets and variables** |

You can also test on several versions at once:

```yaml
strategy:
  matrix:
    node-version: [22, 24, 26]
steps:
  - uses: actions/setup-node@v7
    with:
      node-version: ${{ matrix.node-version }}
```

**GitHub Pages** hosts a simple website for free from a repo, and you turn it on under **Settings → Pages**.

</details>

## 8. Good Habits

- **Start commit messages with a type**, such as `feat: Add login` or `fix: Stop the menu flickering`, so the history is easy to scan. The [Commit Lint Guide](./commit-lint-guide.md) lists the types.
- **Pull before you start**, so you're not working on an old copy.
- **Keep to one change per branch**, which makes pull requests easier to read and easier to undo.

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
| **Feature branches** | Each change gets a branch and a pull request, which works well for most teams |
| **Trunk-based** | Everyone makes tiny branches and merges them into `main` every day |
| **Git Flow** | There are extra branches for releases, which suits software that ships on a schedule |

</details>

**Two more things on GitHub:** if you add `/stargazers` to a repo's address, you can see who starred it, and the [Agents tab](./github-agents-tab.md) lets an AI work on a repo for you.

## Quick Check

<QuickCheck
  questions={[
    { ask: "You ran git commit. Can your teammate see it?", answer: "Not yet, because it's only on your computer until you run git push." },
    { ask: "What is the staging area for?", answer: "It lets you choose what goes into the next commit. It's the box you pack with git add." },
    { ask: "The history is one straight line, and your commits have new IDs. Was it a merge or a rebase?", answer: "A rebase. It copied your commits onto the end of main, while a merge would have left them alone and joined the two lines." },
    { ask: "Why not rebase a branch other people are using?", answer: "It gives the commits new IDs, so their copy no longer matches yours." },
    { ask: "You added .env to .gitignore, but Git still tracks it. Why?", answer: "It was already committed. Run git rm --cached .env, and change any password that was in it." },
  ]}
/>

**Go deeper:**

<SiteLinks
  sites={[
    { name: "Pro Git", icon: "git", to: "https://git-scm.com/book/en/v2", note: "The whole book, free to read online" },
    { name: "GitHub Actions Docs", icon: "github-actions", to: "https://docs.github.com/en/actions", note: "Every setting for workflows" },
  ]}
/>
