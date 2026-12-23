---
title: Git Commands
description: Find the Git command you need, from everyday saving and syncing to undoing a mistake, with an undo picker.
sidebar_label: Git Commands
tags: [git, cli, version-control]
---

import { Choose } from "@site/src/components/Diagrams"
import { UndoPicker } from "@site/src/components/Playground"

A page to look things up. Forgotten how Git works? Start with [Git & GitHub](../tools-workflow/git-cheatsheet.md), which explains it with moving pictures.

<Choose
  rows={[
    { when: "What's going on?", pick: "git status" },
    { when: "What did I change?", pick: "git diff" },
    { when: "Save my work", pick: "git add . then git commit -m \u0022message\u0022" },
    { when: "Send it to GitHub", pick: "git push" },
    { when: "Get the latest", pick: "git pull" },
    { when: "Try something safely", pick: "git switch -c new-branch" },
    { when: "I made a mess", pick: "The undo picker below" },
  ]}
  caption="What do you want to do?"
/>

## Undo Something

<UndoPicker />

`HEAD~1` means "one commit before this one". Without `--soft`, `git reset HEAD~1` also takes the changes out of the staging area.

**Undo an older commit**, even one you've pushed, by its ID:

```bash
git revert abc1234
```

**Lost a commit?** `git reflog` lists everywhere you've been, even after a reset. Find the line you want, then run `git branch rescue abc1234` with its ID.

### Fix the Last Commit

```bash
git commit --amend -m "feat: Add login page"    # new message
```

Forgot a file:

```bash
git add forgotten-file.js
git commit --amend --no-edit
```

**Already pushed it?** Amending makes a new commit, so a normal push is refused. If nobody else uses the branch:

```bash
git push --force-with-lease
```

This replaces the commit on GitHub, but stops if someone else has pushed since you last fetched. Plain `--force` would wipe out their work.

### Fix Several Commits

```bash
git rebase -i HEAD~5
```

An editor opens with your last five commits. Change the word in front of one, then save and close:

| Word | What it does |
| --- | --- |
| `reword` | Change the message |
| `squash` | Join it to the commit above |
| `fixup` | The same, but drop its message |
| `drop` | Delete it |

Like amending, this changes the commit IDs.

## Everyday

```bash
git clone https://github.com/user/repo.git    # copy a repo to your computer
git add file-name                             # pack one file
git add -p                                    # choose piece by piece
git commit -am "message"                      # add and commit, but skips new files
```

| To see | Run |
| --- | --- |
| Edits you haven't staged | `git diff` |
| What will go in the next commit | `git diff --staged` |

## Branches

```bash
git branch -a                  # list them all
git switch branch-name         # move to one
git switch -c new-branch       # make one and move to it
git branch -m better-name      # rename the one you're on
git branch -d old-branch       # delete it, if it's merged
```

`-D` deletes a branch even if it isn't merged.

**The first push of a new branch** needs to know where to go:

```bash
git push -u origin new-branch
```

<details>
<summary>Delete or Rename a Branch on GitHub</summary>

Delete:

```bash
git push origin --delete old-branch
```

Rename: use the **Rename branch** option on GitHub's Branches page, which also moves any open pull requests. Then update your copy:

```bash
git branch -m old-name new-name
git fetch --prune
git branch -u origin/new-name new-name
```

</details>

## Bring Work Together

```bash
git merge branch-name          # bring a branch into this one
git rebase main                # move this branch on top of main
git cherry-pick abc1234        # copy just one commit here
```

**Conflict?** Fix the file and run `git add` on it. Then use the pair that matches what you were doing:

| Doing | Carry on | Back out |
| --- | --- | --- |
| Merge | `git merge --continue` | `git merge --abort` |
| Rebase | `git rebase --continue` | `git rebase --abort` |
| Cherry-pick | `git cherry-pick --continue` | `git cherry-pick --abort` |

## Sync With GitHub

```bash
git fetch            # look for new commits, change nothing of yours
git pull             # fetch, then merge them in
git pull --rebase    # fetch, then put your commits on top
git remote -v        # which GitHub repo is this?
```

Put a new project on GitHub. Make an empty repo there first, then:

```bash
git init -b main
git add .
git commit -m "chore: First commit"
git remote add origin https://github.com/user/repo.git
git push -u origin main
```

## Put Work Aside

A stash is a drawer for unfinished work, handy when you need to switch branches.

```bash
git stash -u         # put everything in the drawer, new files too
git stash list       # what's in there?
git stash pop        # take the newest one back out
```

Plain `git stash` leaves brand-new files where they are. `git stash apply` takes a copy and leaves the original in the drawer, and `git stash drop` throws the newest one away.

## Look Back

```bash
git log --oneline -10            # the last ten commits
git log --oneline --graph --all  # every branch, drawn as lines
git log --author="Sam"           # one person's commits
git show abc1234                 # what one commit changed
git blame file-name              # who last changed each line
```

If the list fills the screen, press `q` to leave.

## Mark a Release

```bash
git tag -a v1.0.0 -m "First release"
git push origin v1.0.0
```

Tags don't go up with a normal push. `git push --tags` sends them all.
