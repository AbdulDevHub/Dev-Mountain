---
title: macOS Terminal Commands
sidebar_label: macOS Terminal
description: Terminal commands that only a Mac has, from the clipboard and staying awake to using Touch ID instead of your password.
tags: [macos, terminal, cli, bash]
---

import { Choose } from "@site/src/components/Diagrams"

A page to look things up: commands you'll only find on a Mac. Most of the ones on the [Linux](./linux.md) page work here too.

<Choose
  rows={[
    { when: "Open this folder in Finder", pick: "open ." },
    { when: "Copy a result", pick: "command | pbcopy" },
    { when: "Keep the Mac awake", pick: "caffeinate" },
    { when: "Hear when a job is done", pick: "say \u0022Done\u0022" },
    { when: "Peek at a file", pick: "qlmanage -p file.pdf" },
    { when: "Find a saved Wi-Fi password", pick: "security find-generic-password" },
    { when: "Use my fingerprint for sudo", pick: "Touch ID, at the bottom" },
  ]}
  caption="What do you want to do?"
/>

## Open Things

<div className="lead">

`open` does what a double-click does. Give it a file, a folder or a web address.

</div>

```bash
open .                              # this folder, in Finder
open file.pdf                       # a file, in its usual app
open -a "Visual Studio Code" .      # in the app you name
open https://example.com            # in your browser
qlmanage -p photo.png               # a quick peek, without opening an app
```

## Copy and Paste

<div className="lead">

`pbcopy` copies and `pbpaste` pastes. `pb` stands for **pasteboard**, the Mac's name for the clipboard.

</div>

```bash
pwd | pbcopy              # copy where you are
pbcopy < notes.txt        # copy a whole file
pbpaste > notes.txt       # paste into a file (replaces what's there)
```

## Stay Awake, or Go to Sleep

<div className="lead">

`caffeinate` keeps the Mac awake for as long as it runs, and `pmset sleepnow` puts it to sleep.

</div>

```bash
caffeinate                # awake until you press Ctrl+C
caffeinate -t 3600        # awake for an hour (in seconds)
caffeinate -i make build  # awake until this command finishes
pmset sleepnow            # sleep now
```

Shutting down needs your password. It doesn't ask you to save, so save first:

```bash
sudo shutdown -h now
```

Use `-r` instead of `-h` to restart.

### Sleep When Claude Code Finishes

```bash
claude -p "your prompt here" && pmset sleepnow
```

`-p` makes Claude stop when the task is done. `&&` means "only if that worked". Use `;` to sleep either way.

## Get Told When It's Done

<div className="lead">

Put `&& say` after a slow command, and the Mac speaks when it has worked.

</div>

```bash
make build && say "Build complete"
leave +30                 # a reminder in 30 minutes
```

`leave` only reminds you in that terminal, so keep it open.

## Find a Wi-Fi Password

<div className="lead">

The Mac keeps saved passwords in its keychain, and this command reads one back to you.

</div>

```bash
security find-generic-password -wa "Wi-Fi Name"
```

The Mac asks for your login first.

## Search What You've Typed

<div className="lead">

**`Ctrl+R`** is the quickest way: start typing, and it finds the last match. To see every match at once, search your history.

</div>

```bash
history 1 | grep ssh
```

The `1` matters, because on a Mac plain `history` only shows the last few commands.

## Share a Folder on Your Own Computer

<div className="lead">

One command turns a folder into a small website that only you can open, which is handy for testing.

</div>

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Then open `http://localhost:8000`. Without `--bind`, anyone on your Wi-Fi could open it too. The first time, your Mac may offer to install Apple's developer tools, which include Python.

## Use Touch ID for sudo

<div className="lead">

Your fingerprint can stand in for your password when you use `sudo`. It takes one command to set up.

</div>

On macOS Sonoma (14) or newer, turn on the line Apple has already written for you:

```bash
sed "s/^#auth/auth/" /etc/pam.d/sudo_local.template | sudo tee /etc/pam.d/sudo_local
```

Open a new terminal and try `sudo ls`. It should ask for your finger.

- **Changed your mind?** `sudo rm /etc/pam.d/sudo_local`
- **Still asks for a password?** Touch ID doesn't work over SSH, inside `tmux` or with the lid closed.

<details>
<summary>On an Older Mac</summary>

Open the settings file:

```bash
sudo nano /etc/pam.d/sudo
```

Add this as the first `auth` line, then save with `Ctrl+O`, `Enter`, `Ctrl+X`:

```text
auth       sufficient     pam_tid.so
```

**Keep a second terminal open with `sudo -s` running** until you've tested it. A typo here can stop `sudo` from working. macOS updates also undo this version, so you'd have to add it again.

</details>
