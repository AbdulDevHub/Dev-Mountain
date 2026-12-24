---
title: GitHub Label Setup
description: The labels I use on GitHub issues, what each one means, and one script that sets them up on any repo.
tags: [github, git, labels, workflow, project-management, cli]
---

import { Flow, Swatches } from "@site/src/components/Diagrams"

Labels are coloured stickers for GitHub issues. Mine come in groups, so each issue answers three questions at a glance.

<Flow
  steps={[
    { title: "Type", value: "What is it?", note: "A bug, a feature, some docs" },
    { title: "Priority", value: "How urgent?", note: "Critical down to low" },
    { title: "Status", value: "Where is it?", note: "Todo through to done" },
  ]}
  caption="Give an issue one label from each group"
/>

**Why not GitHub's own labels?** They have no groups, so `bug` and `wontfix` sit side by side. And on a personal account you can't choose the labels that new repos start with, so a script does it.

## The Labels

<div className="lead">

One label from each of the first three groups is enough for most issues.

</div>

### Type

<Swatches
  items={[
    { name: "Type: Bug", color: "#d93f0b", note: "Something is broken" },
    { name: "Type: Feature", color: "#a2eeef", note: "Something new" },
    { name: "Type: Enhancement", color: "#bfd4f2", note: "Something that works, made better" },
    { name: "Type: Documentation", color: "#006b75", note: "READMEs and guides" },
    { name: "Type: Maintenance", color: "#f9d0c4", note: "Tidying up and updating packages" },
  ]}
  caption="What is it?"
/>

### Priority

<Swatches
  items={[
    { name: "Priority: Critical", color: "#b60205", note: "Drop everything: it's down or unsafe" },
    { name: "Priority: High", color: "#e11d21", note: "Do it next" },
    { name: "Priority: Medium", color: "#fbca04", note: "Normal work" },
    { name: "Priority: Low", color: "#c5def5", note: "Nice to have" },
  ]}
  caption="How urgent is it?"
/>

### Status

<Swatches
  items={[
    { name: "Status: Todo", color: "#d4c5f9", note: "Ready to start" },
    { name: "Status: In Progress", color: "#fbca04", note: "Being worked on" },
    { name: "Status: On Hold", color: "#e6e6e6", note: "Waiting for something" },
    { name: "Status: In Review", color: "#1d76db", note: "Being checked" },
    { name: "Status: Done", color: "#0e8a16", note: "Finished and merged" },
  ]}
  caption="Where is it?"
/>

### Everything Else

<Swatches
  items={[
    { name: "Good First Issue", color: "#702d95", note: "Easy for a newcomer" },
    { name: "Help Wanted", color: "#0052cc", note: "Others are welcome to take it" },
    { name: "Resolution: Duplicate", color: "#cfd3d7", note: "Already reported" },
    { name: "Resolution: Invalid", color: "#cfd3d7", note: "Not a real problem, or spam" },
    { name: "Resolution: Wontfix", color: "#cfd3d7", note: "Real, but we're leaving it" },
  ]}
  caption="For helpers, and for closing an issue without a fix"
/>

## Set Them Up

<div className="lead">

One script adds all of these to a repo, or to every repo you own.

</div>

You need the [GitHub CLI](https://cli.github.com/). Sign in once with `gh auth login`, and save this as `labels.sh`:

```bash title="labels.sh"
#!/usr/bin/env bash
# One repo:   bash labels.sh your-username/my-repo
# All yours:  bash labels.sh --all

# GitHub's name | my name | colour | what it means
labels="
bug|Type: Bug|D93F0B|Something is broken
|Type: Feature|A2EEEF|Something new
enhancement|Type: Enhancement|BFD4F2|Something that works, made better
documentation|Type: Documentation|006B75|READMEs and guides
|Type: Maintenance|F9D0C4|Tidying up and updating packages
|Priority: Critical|B60205|Drop everything: it is down or unsafe
|Priority: High|E11D21|Do it next
|Priority: Medium|FBCA04|Normal work
|Priority: Low|C5DEF5|Nice to have
|Status: Todo|D4C5F9|Ready to start
|Status: In Progress|FBCA04|Being worked on
|Status: On Hold|E6E6E6|Waiting for something
|Status: In Review|1D76DB|Being checked
|Status: Done|0E8A16|Finished and merged
good first issue|Good First Issue|702D95|Easy for a newcomer
help wanted|Help Wanted|0052CC|Others are welcome to take it
duplicate|Resolution: Duplicate|CFD3D7|Already reported
invalid|Resolution: Invalid|CFD3D7|Not a real problem, or spam
wontfix|Resolution: Wontfix|CFD3D7|Real, but we are leaving it
"

if [ "$1" = "--all" ]; then
  repos=$(gh repo list --source --no-archived --limit 1000 --json nameWithOwner --jq '.[].nameWithOwner')
else
  repos="$*"
fi

if [ -z "$repos" ]; then
  echo "Say which repo: bash labels.sh your-username/my-repo"
  exit 1
fi

for repo in $repos; do
  echo "Updating $repo"
  while IFS='|' read -r old new color meaning; do
    [ -z "$new" ] && continue
    # Rename GitHub's label if it's still there, so issues keep it
    [ -n "$old" ] && gh label edit "$old" --name "$new" --repo "$repo" </dev/null >/dev/null 2>&1
    # Add the label, or correct its colour
    gh label create "$new" --color "$color" --description "$meaning" --force --repo "$repo" </dev/null >/dev/null ||
      echo "  Couldn't set $new"
  done <<< "$labels"
done
```

**Try it on one repo first**, then use `--all`.

- **Issues keep their labels.** GitHub's `bug` is renamed to `Type: Bug`, not replaced.
- **Your other labels are left alone.**
- **You can run it again.** It only puts things back the way they should be.
- **Forks and archived repos are skipped** with `--all`.

GitHub's `question` label has no match here. To delete it, which also takes it off any issue that has it:

```bash
gh label delete question --repo your-username/my-repo
```
