---
id: linux-terminal-tools
title: Modern Linux CLI Tools
sidebar_label: Linux CLI Tools
description: Terminal tools worth installing on Linux, what each one replaces, and how to use a local AI from the command line.
tags: [linux, terminal, cli, fabric, ollama, zoxide, fzf, zsh]
---

import { Choose, Flow } from "@site/src/components/Diagrams"

A page to look things up: newer tools that are nicer than the ones Linux comes with. New to the terminal? Start with [Linux](./linux.md).

<Choose
  rows={[
    { when: "Jump to a folder without typing the path", pick: "zoxide", why: "Instead of cd" },
    { when: "Find a file by name", pick: "fd", why: "Instead of find" },
    { when: "Pick from a long list", pick: "fzf" },
    { when: "See a folder with colours, or as a tree", pick: "eza", why: "Instead of ls" },
    { when: "Run a command again and again", pick: "watch", why: "Usually installed already" },
    { when: "Copy only what changed", pick: "rsync" },
    { when: "Look after Docker without the commands", pick: "lazydocker" },
    { when: "Record the terminal", pick: "asciinema" },
    { when: "Send text to an AI", pick: "fabric or ollama" },
  ]}
  caption="What do you want to do?"
/>

**The three to install first:** `zoxide`, `fd` and `fzf`.

## Move and Find

<div className="lead">

The first three save the most typing, because they find things from a few letters. The last one makes a folder's list easier to read.

</div>

### zoxide: Jump to a Folder

It remembers the folders you visit, so part of the name is enough.

```bash
z downloads     # go to the folder you use most that matches
zi              # choose from a list (needs fzf)
```

It needs one line in `~/.bashrc` first: `eval "$(zoxide init bash)"`.

### fd: Find Files

```bash
fd report       # names containing "report"
fd -e md        # every .md file
```

It skips hidden files and anything in `.gitignore`. Add `-H -I` to search those too. **On Ubuntu and Debian** the package is `fd-find` and the command is `fdfind`.

### fzf: Pick From a List

Type a few letters, and the list shrinks as you go.

```bash
nano "$(fd -t f | fzf)"     # choose a file and open it
```

**The best part is `Ctrl+R`**, which searches every command you've typed. Turn it on in `~/.bashrc`: `eval "$(fzf --bash)"`.

**"Unknown option: --bash"?** Your version is older than 0.48, which is common with `apt`. Use this line instead: `source /usr/share/doc/fzf/examples/key-bindings.bash`.

### eza: A Nicer ls

```bash
eza -l                  # a list with sizes and dates
eza --tree --level=2    # a tree, two folders deep
```

You may see `exa` in older guides. It's no longer looked after, and `eza` took its place.

## Make the Prompt Nicer

<div className="lead">

Zsh is a shell, like Bash, with more add-ons. Two tools cover most of what people want from it.

</div>

- [Oh My Zsh](https://ohmyz.sh/) looks after the add-ons.
- [Starship](https://starship.rs/) draws the prompt: the folder, the Git branch and the language versions. It looks the same on Linux, macOS and WSL.

Install Zsh first (`sudo apt install zsh`), then follow the install line on each site.

**Three add-ons worth having:**

<div className="stack">

| Add-on | What it does |
| --- | --- |
| `git` | Short names for Git commands, such as `gst` for status and `gco` for checkout |
| `zsh-autosuggestions` | Suggests the rest of a command in grey from your history. Press → to accept |
| `zsh-syntax-highlighting` | Shows a command in green when it exists and red when it does not |

</div>

```bash title="~/.zshrc"
plugins=(git zsh-autosuggestions zsh-syntax-highlighting)
eval "$(starship init zsh)"
```

The last two are not included with Oh My Zsh. Each one is a `git clone` into its `custom/plugins` folder first.

## Check on the Computer

<div className="lead">

These show what the computer is doing and what's inside it, without changing anything.

</div>

```bash
watch -n 2 df -h        # free space, updated every 2 seconds
sudo lshw -C memory     # what memory is fitted (-C cpu for the processor)
stat config.json        # a file's dates, owner and permissions
stat -f /               # the disk a folder is on
```

Press `Ctrl+C` to stop `watch`.

## Copy and Delete

<div className="lead">

`rsync` copies only what changed, which makes a second backup quick. `shred` writes over a file before it deletes it.

</div>

### rsync: Copy Only What Changed

```bash
rsync -avzP --dry-run ./src/ user@server.example.com:/var/www/src/
```

`--dry-run` only shows what would happen. Take it off to copy for real.

**The `/` after `src` matters.** `src/` copies what's inside the folder, and `src` copies the folder itself.

### shred: Delete for Good

```bash
shred -u secret.txt
```

This writes over the file before deleting it. **Don't rely on it on an SSD**, which most computers have now: the drive may keep an old copy elsewhere. Encrypting the disk is the real protection.

## Everyday Helpers

<div className="lead">

Three programs that run inside the terminal: one for Docker, one for your to-do list and one that records what you do.

</div>

**lazydocker** shows your containers, images and logs on one screen. Type `lazydocker` to open it.

**Taskwarrior** is a to-do list:

```bash
task add "Set up backups" priority:H
task list
task 1 done
```

**asciinema** records the terminal as text, so the files are tiny. `agg` turns a recording into a GIF.

```bash
asciinema rec demo.cast     # Ctrl+D to stop
asciinema play demo.cast
agg demo.cast demo.gif
```

Check a recording for passwords before you share it.

## Use an AI From the Terminal

<div className="lead">

A pipe can hand text straight to an AI, so there's no copying and pasting.

</div>

<Flow
  steps={[
    { title: "A command", value: "git diff", note: "Makes some text" },
    { title: "|", value: "Pipe", note: "Hands it over" },
    { title: "The AI", value: "fabric", note: "Reads it, using a ready-made prompt" },
    { title: "The answer", note: "Back in your terminal" },
  ]}
  caption="The AI is one more command in the line"
/>

### Fabric: Ready-Made Prompts

[Fabric](https://github.com/danielmiessler/fabric) calls its prompts **patterns**. Run `fabric --setup` once to choose an AI.

```bash
git diff | fabric --pattern summarize_git_diff
sudo dmesg | fabric --pattern analyze_logs
fabric --listpatterns
```

**Logs can hold private details**, and Fabric sends them to whichever AI you chose. Use a local one if that matters.

### Ollama: Make Your Own Helper

[Ollama](../ai-systems/local-model-guide.md) runs an AI on your own computer. You can give one a fixed job. Save this as `createcommand`:

```dockerfile
FROM gemma3:4b
SYSTEM """
You help with Linux commands.
Reply with only the command, and no explanation.
"""
```

Then build it and ask:

```bash
ollama create commander -f createcommand
ollama run commander "show what is using the most space in this folder"
```

**Read the command before you run it.** Small models often get details wrong, and a wrong delete can't be undone.
