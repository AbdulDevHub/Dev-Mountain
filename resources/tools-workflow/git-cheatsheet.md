---
id: git-cheatsheet
title: Git & GitHub
sidebar_label: Git & GitHub
sidebar_position: 1
description: Git in plain words. How saving works, what a branch is, merge or rebase, how to fix a mistake, how pull requests work on GitHub, and submodules or subtrees.
tags: [git, github, version-control, ci-cd]
---

import { Choose, Compare, Flow } from "@site/src/components/Diagrams"
import GitFilm from "@site/src/components/GitFilm"
import QuickCheck from "@site/src/components/QuickCheck"
import SiteLinks from "@site/src/components/SiteLinks"

**Git** saves versions of your project, so you can always go back to one that worked. **GitHub** keeps a copy of those versions online, where other people can work on them with you.

Something broken right now? Go to [When Something Goes Wrong](#5-when-something-goes-wrong). Only need a command? Look in [Git Commands](../terminal-shell/git-commands.md).

## If You Only Remember Five Things

1. **A commit is a save point.** Make small ones often, so there's always a recent one to go back to.
2. **Saving takes three commands.** `git add` chooses the changes, `git commit` saves them, and `git push` sends them to GitHub.
3. **A branch is a label on a commit.** Work on one branch never moves another.
4. **Merge joins two lines of work, and rebase moves yours to the end of the other.** If you're not sure, merge.
5. **Committed work is hard to lose, and uncommitted work is easy to lose.** When you're confused, run `git status` before anything else.

## 1. Save Your Work

<div className="lead">

Git doesn't save anything until you tell it to. You choose the changes, save them with a message, and send them to GitHub.

</div>

<Flow
  play
  steps={[
    { title: "Your Files", note: "You change something" },
    { title: "Staged", value: "git add", note: "Chosen for the next save" },
    { title: "Your Commits", value: "git commit", note: "Saved on your computer" },
    { title: "GitHub", value: "git push", note: "Saved online too" },
  ]}
  caption="The trip every change makes"
/>

```bash
git add menu.txt
git commit -m "Add prices"
git push
```

Until you push, your commits exist only on this computer. You can keep saving without the internet and send them all later.

**Why choose first?** You may have changed three files for two different reasons. Choosing lets you save them as two commits, and each one is easier to understand and to undo.

### Files Git Should Ignore

Some files don't belong in the history, such as downloaded packages, logs and passwords. List them in a file called `.gitignore`:

```gitignore title=".gitignore"
node_modules/
dist/
*.log
.env
```

You don't have to write the list yourself, because there are [ready-made ones](https://github.com/github/gitignore) for most languages. If a file was already committed, Git keeps tracking it until you run `git rm --cached file-name`.

:::warning[Committed a Password?]

Change the password. Deleting the file later doesn't remove it from the history.

:::

<details>
<summary>Words You'll Meet</summary>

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

<div className="lead">

A branch lets you try something while the version that works stays as it is. If it turns out well, you bring it into `main`, the branch your project starts with. If it doesn't, you delete it.

</div>

<GitFilm films={["branch"]} caption="Green circles are your commits, and the yellow label is the branch you're on." />

**Why branches are so cheap:** each commit remembers the one before it, and a branch is only a label that points at a commit. When you commit, the label you're on moves forward and every other label stays where it is. Nothing gets copied, which is why making a branch is instant.

You'll also meet `git checkout -b new-menu`, the older way to write `git switch -c new-menu`. The word **HEAD** means "you are here", which is usually the branch you're on.

## 3. Merge or Rebase?

<div className="lead">

Your branch has new commits, and so does `main`. **Merge** ties the two together with an extra commit. **Rebase** moves your commits to the end of `main`.

</div>

<GitFilm films={["merge", "rebase"]} caption="Both start from the same place and end with the same work in main. Dashed circles are commits that Git left behind." />

**To remember which is which:** a merge *joins*, and a rebase gives your work a *new base*.

<Choose
  rows={[
    { when: "Your work is finished and should go into main", pick: "Merge" },
    { when: "Your branch fell behind main, and only you use it", pick: "Rebase", why: "You get the latest work, and the history stays one straight line" },
    { when: "Other people use your branch too", pick: "Merge", why: "Never rebase here: it would replace commits they already have" },
    { when: "You're not sure", pick: "Merge", why: "It never changes an existing commit" },
  ]}
  caption="Which one should you use?"
/>

## 4. Merge Conflicts

<div className="lead">

A conflict means both sides changed the same line. Git can't know which version you want, so it stops and asks you.

</div>

Say the menu used to list `Tea $3`:

<Compare
  items={[
    { title: "On main", text: "Tea  $4", note: "Somebody raised the price", level: "ok" },
    { title: "On your branch", text: "Green tea  $3", note: "You changed the name", level: "ok" },
    { title: "What you want", text: "Green tea  $4", note: "Both changes survive", level: "good" },
  ]}
  caption="The right answer is often a mix of the two."
/>

Git puts both versions in the file. The top one is from the branch you're on, and the bottom one is from the branch you're bringing in:

```text title="menu.txt"
<<<<<<< HEAD
Tea        $4
=======
Green tea  $3
>>>>>>> new-menu
```

1. **Edit the file** until it says what you want, and delete the three marker lines.
2. **Tell Git it's solved** with `git add menu.txt`.
3. **Finish the merge** with `git merge --continue`.

**Changed your mind?** `git merge --abort` puts everything back the way it was before the merge.

<details>
<summary>Conflicts During a Rebase</summary>

A rebase puts your commits down one at a time, so it can stop more than once. After each fix, run `git add` on the file and then `git rebase --continue`, or call it all off with `git rebase --abort`.

The two sides are also swapped. The top part is the branch you're moving onto, and the bottom part is your own commit.

</details>

## 5. When Something Goes Wrong

<div className="lead">

Almost everything in Git can be undone, as long as it was committed. Run `git status` first, because it says where you are and often what to type next.

</div>

### I'm Stuck

<div className="stack">

| What happened | What to do |
| --- | --- |
| **I'm halfway through a merge and want out** | `git merge --abort` |
| **I'm halfway through a rebase and want out** | `git rebase --abort` |
| **My push was rejected.** GitHub has commits that you don't have yet | `git pull --rebase`<br/>`git push` |
| **I'm in a "detached HEAD".** You're on a commit without a branch, so give it one | `git switch -c my-work` |
| **A strange editor opened.** That's Vim, waiting for a commit message. If there's one already, skip the first step | Press `i` and type a message<br/>Press `Esc`, type `:wq`, press `Enter` |

</div>

### I Made a Mistake

<div className="stack">

| What happened | What to do |
| --- | --- |
| **I committed to the wrong branch.** If you have other edits, run `git stash` first, because the reset throws them away, and `git stash pop` afterwards to get them back | `git branch new-menu`<br/>`git reset --hard HEAD~1`<br/>`git switch new-menu` |
| **I pushed something broken.** This adds a commit that undoes the bad one, so nobody else's history changes | `git revert abc1234`<br/>`git push` |
| **A commit disappeared.** Find its ID in the list, and put a branch on it | `git reflog`<br/>`git branch rescue abc1234` |

</div>

`abc1234` stands for a commit's ID, which `git log --oneline` and `git reflog` show in front of each commit. For anything else, the [undo table](../terminal-shell/git-commands.md#undo-something) shows the command for how far your change got.

Here are two of those fixes, step by step:

<GitFilm films={["wrong", "rejected"]} caption="origin/main is where GitHub's main was when you last looked." />

## 6. Work Together on GitHub

<div className="lead">

A **pull request** asks the team to bring your branch into `main`. Other people can read the change, comment on it and test it before that happens.

</div>

<Flow
  play
  steps={[
    { title: "Branch", note: "Commit your work on a new branch" },
    { title: "Push", note: "Send the branch to GitHub" },
    { title: "Pull Request", note: "Open it and say what changed" },
    { title: "Review", note: "People comment, and tests run" },
    { title: "Merge", note: "Then delete the branch" },
  ]}
  caption="The life of a pull request"
/>

```bash
git switch -c new-menu
git add menu.txt
git commit -m "Add prices"
git push -u origin new-menu
```

`origin` is Git's name for your copy on GitHub. The `-u` links your branch to the one on GitHub, so a plain `git push` is enough from then on.

If somebody asks for changes, commit them on the same branch and push again. The pull request updates itself.

**When it's ready, GitHub has up to three merge buttons:**

<div className="stack">

| Button | What ends up in `main` | When to use it |
| --- | --- | --- |
| **Create a merge commit** | All your commits, plus one that joins them | Good for showing where the branch came in |
| **Squash and merge** | One new commit with everything in it | Good for a branch full of small "fix typo" commits |
| **Rebase and merge** | Copies of your commits, in a straight line | Good for keeping every commit without the fork |

</div>

**After a squash, start a new branch for your next idea.** `main` has one new commit instead of yours, so Git can't tell that the old branch was merged. That's also why `git branch -d` may refuse to delete it, and you need `-D`.

## 7. Set Up Your Repo

### Files GitHub Looks For

Give a file one of these names, and GitHub does something with it:

<div className="stack">

| File | What GitHub does |
| --- | --- |
| `README.md` | Shows it on the repo's front page |
| `LICENSE` | Shows how others may use the code. Without one, they have no permission to reuse it |
| `CONTRIBUTING.md` | Links to it when someone opens an issue or pull request |
| `CODE_OF_CONDUCT.md` | Shows your rules for behaviour |
| `SECURITY.md` | Shows in the Security tab how to report a problem |
| `.github/CODEOWNERS` | Asks the right person for a review |
| `.github/ISSUE_TEMPLATE/` | Gives new issues a form to fill in |
| `.github/pull_request_template.md` | Fills in the text of new pull requests |
| `.github/dependabot.yml` | Opens pull requests that update your packages |
| `.github/workflows/` | Runs your tests on every push, with GitHub Actions |
| `.github/FUNDING.yml` | Shows a Sponsor button |

</div>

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

Actions is a robot that runs your commands when something happens. Most people use it to test the code on every push, so they find out right away when a change breaks something.

<Flow
  play
  steps={[
    { title: "Trigger", value: "on", note: "A push, a pull request, a time or a button" },
    { title: "Job", value: "jobs", note: "A fresh computer starts up" },
    { title: "Steps", value: "steps", note: "Your commands run in order" },
    { title: "Result", note: "A green tick or a red cross" },
  ]}
  caption="What happens in a workflow. The green words are the ones you'll see in the file below."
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

## 8. A Repo Inside Another Repo

<div className="lead">

Two ways to use one repo inside another. A **submodule** is a link: the folder points at one commit of the other repo. A **subtree** is a copy: the files become part of your repo.

</div>

<Compare
  items={[
    { title: "Submodule", text: "A link", note: "Your repo stays small, but everyone has to fetch the linked files too", level: "ok" },
    { title: "Subtree", text: "A copy", note: "A plain git clone gets everything, but your repo grows", level: "ok" },
  ]}
  caption="A bookmark to the other repo, or a photocopy of it."
/>

<Choose
  rows={[
    { when: "The other repo has its own life, and several projects use it", pick: "Submodule" },
    { when: "It must stay private while your project is public", pick: "Submodule", why: "People see the link, but can't open what's behind it" },
    { when: "You're gathering old projects into one repo", pick: "Subtree" },
    { when: "It's a code library", pick: "Neither", why: "Install it as a package, such as with npm" },
  ]}
  caption="Which one should you use?"
/>

### Submodules

**Add one,** here into a folder called `icons`:

```bash
git submodule add https://github.com/your-username/icons.git icons
git commit -m "Add icons"
```

Git writes the address in a file called `.gitmodules`, and remembers which commit you're on.

**Get a project that has submodules.** With a plain `git clone`, those folders are empty:

```bash
git clone --recurse-submodules https://github.com/your-username/shop.git
```

Already cloned it, or did `git pull` bring in a moved link? This fills the folders and brings them up to date:

```bash
git submodule update --init --recursive
```

**Move to the newest version.** The link never moves by itself, so you commit the new one:

```bash
git submodule update --remote icons
git add icons
git commit -m "Update icons"
```

**Remove it:**

```bash
git rm icons
git commit -m "Remove icons"
```

:::tip[Changing Files Inside a Submodule]

It's a repo of its own. Run `git switch main` inside the folder first, then commit and **push there**. Only then commit the new link in the outer repo, or other people get a link to a commit that isn't online.

:::

### Subtrees

Commit your own work first, because Git refuses to add a subtree while you have unsaved changes.

**Copy a repo into a folder:**

```bash
git subtree add --prefix=apps/game https://github.com/your-username/game.git main --squash
```

`--prefix` is the folder, and `main` is the branch to copy. `--squash` packs the other repo's whole history into one commit, so yours stays easy to read. A folder on your computer works in place of the address.

**Bring in newer changes later:**

```bash
git subtree pull --prefix=apps/game https://github.com/your-username/game.git main --squash
```

<details>
<summary>Copy Only One Folder of the Other Repo</summary>

`subtree add` copies the whole repo. If you want just its `game` folder, first give that folder a branch of its own. Run this inside the other repo:

```bash
git subtree split --prefix=game -b only-game
```

Then add that branch from your repo:

```bash
git subtree add --prefix=apps/game ../other-repo only-game --squash
```

</details>

<details>
<summary>Send Your Changes Back</summary>

If you edited the copy, this sends those commits to a new branch in the original repo, where you can open a pull request:

```bash
git subtree push --prefix=apps/game https://github.com/your-username/game.git my-change
```

</details>

## 9. Good Habits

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
    { ask: "You cloned a project and one of its folders is empty. Why?", answer: "It's probably a submodule, which is only a link. Run git submodule update --init --recursive to get the files." },
  ]}
/>

**Go deeper:**

<SiteLinks
  sites={[
    { name: "Pro Git", icon: "git", to: "https://git-scm.com/book/en/v2", note: "The whole book, free to read online" },
    { name: "GitHub Actions Docs", icon: "github-actions", to: "https://docs.github.com/en/actions", note: "Every setting for workflows" },
  ]}
/>
