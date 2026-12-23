---
id: git-cheatsheet
title: Git & GitHub
sidebar_label: Git & GitHub
sidebar_position: 1
description: Learn Git by using it. A playground for branches, merge and rebase, a conflict to solve, fixes for when something goes wrong, and how GitHub fits in.
tags: [git, github, version-control, ci-cd]
---

import { Choose, Flow } from "@site/src/components/Diagrams"
import MergeOrRebase from "@site/src/components/Diagrams/MergeOrRebase"
import GitPlayground from "@site/src/components/GitPlayground"
import { ConflictDemo, GitTrip } from "@site/src/components/Playground"
import QuickCheck from "@site/src/components/QuickCheck"
import SiteLinks from "@site/src/components/SiteLinks"

**Git** saves versions of your project, a bit like save points in a game, so you can always go back to one that worked. **GitHub** is a website that keeps a copy of those versions online, where other people can see them and work on them with you.

If something has already gone wrong, go straight to [When Something Goes Wrong](#5-when-something-goes-wrong). If you only need a command, look it up in [Git Commands](../terminal-shell/git-commands.md).

## If You Only Remember Five Things

1. **A commit is a save point.** Make small ones often, so there's always a recent one to go back to.
2. **`git add` packs the box, `git commit` seals it, and `git push` posts it.**
3. **A branch is only a label on a commit.** It moves along when you commit, and committing on one branch never moves another.
4. **Merge joins two lines of work, and rebase moves yours to a new base.** If you're not sure which one to use, merge.
5. **Committed work is hard to lose**, but work you never committed is easy to lose. When you're confused, run `git status` before anything else.

## 1. Save Your Work

Every change makes the same trip, from your files to GitHub:

<Flow
  steps={[
    { title: "Edit", value: "Your Files", note: "Change things as usual" },
    { title: "git add", value: "Staged", note: "Pack what you want to save" },
    { title: "git commit", value: "Your Commits", note: "Seal the box and label it" },
    { title: "git push", value: "GitHub", note: "Post a copy online" },
  ]}
  caption="The four places your work can be"
/>

Press the buttons and watch the files move from one place to the next:

<GitTrip />

- **Commits live on your computer** until you push them, so you can keep working and saving without the internet.
- **Staging lets you choose what goes into a commit.** You can save two files now and leave the third for later.

### Files Git Should Ignore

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

It helps to know how little a branch really is. **Each commit remembers the commit before it, and a branch is only a label that points at one of them.** When you commit, the label you're on moves to the new commit, and all the others stay where they are. Making a branch copies nothing, so it takes no time at all.

<GitPlayground title="Practise Commits and Branches" goals={["save", "branch"]} />

These are the three commands you'll use the most:

```bash
git switch -c new-menu    # make a branch and move to it
git switch main           # go back
git merge new-menu        # bring the work into main
```

You'll also see `git checkout -b new-menu`, which is the older way to do the same thing as `git switch -c`. The word **HEAD** means "you are here", and it's usually the branch you're on.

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

Now do both yourself, starting from the same place each time:

<GitPlayground title="Practise Merge and Rebase" goals={["merge", "rebase"]} />

## 4. Merge Conflicts

A conflict means both sides changed the same lines, and Git wants you to decide what the result should be. It stops halfway and marks the spot in the file:

- Between `<<<<<<< HEAD` and `=======` is the version from the branch you're on.
- Between `=======` and `>>>>>>> new-menu` is the version you're bringing in.

To solve it, edit the file until it reads the way you want, delete the three marker lines, and tell Git you're done with `git add` and `git merge --continue`. The answer is often a mix of both versions, as it is here:

<ConflictDemo />

**You can always back out.** `git merge --abort` puts everything back the way it was before the merge.

<details>
<summary>Conflicts During a Rebase</summary>

A rebase puts your commits down one at a time, so it can stop more than once. After each fix, run `git add` on the file and then `git rebase --continue`, or call it all off with `git rebase --abort`.

The two sides are also swapped. The top part is the branch you're moving onto, and the bottom part is your own commit.

</details>

## 5. When Something Goes Wrong

Almost everything in Git can be undone, as long as it was committed. Run `git status` first, and then find your problem here:

<Choose
  caption="The commands that get you out of trouble."
  rows={[
    { when: "I'm lost, and I don't know what's going on", pick: "git status", why: "It says where you are, and often what to type next" },
    { when: "I'm stuck halfway through a merge or a rebase", pick: "git merge --abort", why: "For a rebase, it's git rebase --abort" },
    { when: "I committed to the wrong branch", pick: "git branch new-menu, then git reset --hard HEAD~1, then git switch new-menu", why: "If you have other edits, run git stash first, because the reset throws them away" },
    { when: "My push was rejected", pick: "git pull --rebase, then git push", why: "GitHub has commits that you don't have yet" },
    { when: "I pushed something that's broken", pick: "git revert with the commit's ID, then git push", why: "It adds a commit that undoes the bad one, so nobody else's history changes" },
    { when: "Git says I'm in a \u0022detached HEAD\u0022", pick: "git switch -c my-work", why: "You're on a commit without a branch, and this gives it one" },
    { when: "A commit has disappeared", pick: "git reflog", why: "Find its ID in the list, then run git branch rescue with that ID" },
    { when: "Git opened a strange editor", pick: "Press i, type a message, press Esc, then type :wq and press Enter", why: "That's Vim, waiting for a commit message. If there's one already, :wq is enough" },
    { when: "I committed a password", pick: "Change the password", why: "Deleting the file later doesn't remove it from the history" },
    { when: "I want to undo something else", pick: [{ name: "The Undo Picker", to: "/resources/terminal-shell/git-commands#undo-something" }], why: "Say what you did, and it gives you the command" },
  ]}
/>

It's calmer to practise these before you need them:

<GitPlayground title="Practise Getting Out of Trouble" goals={["wrong", "rejected", "undo", "lost"]} />

## 6. Work Together on GitHub

On a shared project, you don't usually merge your own branch right away. You open a **pull request**, which is a page that says "here's my branch, please bring it into `main`". Other people can read the change, comment on it and test it first.

<Flow
  steps={[
    { title: "Branch", note: "git switch -c new-menu, then commit" },
    { title: "Push", note: "git push -u origin new-menu" },
    { title: "Pull Request", note: "Open it on GitHub and say what changed" },
    { title: "Review", note: "People comment, and tests run" },
    { title: "Merge", note: "Then delete the branch" },
  ]}
  caption="The life of a pull request"
/>

If somebody asks for changes, commit them on the same branch and push again. The pull request updates itself.

When it's ready, GitHub offers up to three ways to merge it, and you've already met two of them:

<Choose
  caption="Which merge button?"
  rows={[
    { when: "Keep every commit, and show where the branch joined", pick: "Create a merge commit", why: "This is a normal merge that always adds the extra commit" },
    { when: "Turn the whole branch into one tidy commit", pick: "Squash and merge", why: "Good when the branch is full of small \u0022fix typo\u0022 commits" },
    { when: "Keep every commit, in one straight line", pick: "Rebase and merge", why: "Your commits are copied onto main with new IDs" },
  ]}
/>

**After a squash, start a new branch for your next idea.** `main` now has one new commit instead of yours, so Git doesn't know that the old branch was merged. That's also why it may refuse `git branch -d` when you delete your copy, and ask for `-D` instead.

## 7. Set Up Your Repo

### Files GitHub Looks For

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

### GitHub Actions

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
    { ask: "What happens to main when you commit on new-menu?", answer: "Nothing. A branch is a label, and only the one you're on moves when you commit." },
    { ask: "Your push was rejected. Should you force it?", answer: "No, because that would wipe out what somebody else pushed. Run git pull --rebase to bring their work in, then push again." },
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
