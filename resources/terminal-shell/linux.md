---
title: Linux
sidebar_label: Linux
description: "A Linux refresher in plain words: moving around, joining commands together, permissions, and a lookup list for everything else."
tags: [linux, cli, sysadmin, devops]
---

import { Choose, Flow, Nest } from "@site/src/components/Diagrams"
import { PipeFilm } from "@site/src/components/CodeFilms"
import QuickCheck from "@site/src/components/QuickCheck"

Linux is the system behind most websites, Android phones and cloud servers. You mostly use it by typing commands.

<Flow
  caption="Almost every command has the same shape."
  steps={[
    { title: "What to do", value: "ls", note: "List files" },
    { title: "How", value: "-la", note: "All of them, with details" },
    { title: "To what", value: "/var/log", note: "This folder" },
  ]}
/>

## If You Only Remember Six Things

1. **`pwd` says where you are, `ls` what's here, `cd` moves you.**
2. **Press `Tab`** to finish a name, and the up arrow for your last command.
3. **`|` passes the result on** to the next command.
4. **`sudo` means "as the boss".** Use it only when you're refused.
5. **`rm` has no bin.** What it deletes is gone.
6. **Stuck?** `Ctrl+C` stops a command, and `q` leaves a viewer.

## 1. Moving Around

<div className="lead">

Everything lives inside one folder, called `/`. There's no `C:` drive, so another disk shows up as a folder too.

</div>

<Nest
  caption="The folders you'll meet most."
  boxes={[
    { label: "/", note: "The top. Everything is in here", inside: [
      { label: "/home/you", note: "Your files. Its nickname is ~", on: true },
      { label: "/etc", note: "Settings" },
      { label: "/var/log", note: "Logs: what happened, and when" },
      { label: "/tmp", note: "Scratch space, cleared now and then" },
      { label: "/usr/bin", note: "Programs" },
    ] },
  ]}
/>

```bash
pwd                  # where am I?
ls -la               # what's here? Hidden files too
cd projects          # go in
cd ..                # go up one
cd ~                 # go home
cd -                 # go back to where I just was
```

A name starting with a dot, like `.env`, is hidden. That's what the `a` in `ls -la` is for.

## 2. Files

<div className="lead">

You make, copy, move and delete files with short commands, and `rm` doesn't ask if you're sure.

</div>

```bash
mkdir -p notes/2026          # make a folder, and any it sits in
touch todo.txt               # make an empty file
cp todo.txt copy.txt         # copy (add -r for a folder)
mv todo.txt done.txt         # move, or rename
rm done.txt                  # delete for good
rm -r notes                  # delete a folder and everything in it

cat file.txt                 # show it all
less file.txt                # scroll through it, q to leave
tail -f app.log              # watch new lines arrive
nano file.txt                # edit it, Ctrl+X to leave
```

**Before `rm` with a `*`, try the same thing with `ls`.** It shows what would go.

## 3. Joining Commands Together

<div className="lead">

This is what makes Linux powerful. Each command does one small job, and `|` hands its result to the next, like stations on an assembly line.

</div>

<PipeFilm shell="bash" />

You can also send the result to a file:

<div className="stack">

| Write this | What it does |
|---|---|
| `ls > list.txt` | Saves to a file, **replacing** what was there |
| `ls >> list.txt` | Adds to the end |
| `command 2> errors.txt` | Saves only the errors |
| `command &> all.txt` | Saves both |

</div>

**Typing the same commands every week?** Save them in a file, and you have a **script**:

```bash title="tidy.sh"
#!/bin/bash
set -euo pipefail     # stop at the first mistake
folder="${1:-.}"      # the first word after the name, or here
du -sh "$folder"
find "$folder" -name "*.tmp" -print
```

```bash
chmod +x tidy.sh      # allow it to run, once
./tidy.sh ~/Downloads
```

Keep the quotes around `"$folder"`. Without them, a name with a space becomes two names.

## 4. Finding Things

<div className="lead">

`find` looks for files by name, and `grep` looks for words inside them.

</div>

<Choose
  caption="Looking for a file, or for words inside one?"
  rows={[
    { when: "A file by its name", pick: "find . -name \"*.log\"", why: "The dot means \"from here down\"" },
    { when: "Words inside files", pick: "grep -rn \"error\" .", why: "Shows the file and line number" },
    { when: "A command I typed before", pick: "Ctrl+R", why: "Then type part of it" },
    { when: "What's filling the disk", pick: "du -sh * | sort -h", why: "Biggest at the bottom. Skips hidden files" },
    { when: "What a command does", pick: "man ls", why: "Or ls --help for the short version" },
  ]}
/>

## 5. Permissions: Who Can Do What?

<div className="lead">

Every file has three answers: one for you, one for your group and one for everyone else. Each answer is a number you get by adding.

</div>

Read is 4, write is 2 and run is 1. So 7 is everything, and 5 is read and run.

<div className="stack">

| Number | Who can do what | Use it for |
| --- | --- | --- |
| `644` | You can change it, and everyone can read it | Normal files |
| `755` | You can change it, and everyone can read and run it | Scripts and folders |
| `600` | Only you can read or change it | Secrets, such as an SSH key |
| `700` | Only you can read, change or run it | A private script or folder |

</div>

**"Permission denied" when you run your own script?** Use `chmod +x script.sh`. For more, see [Chmod & File Permissions](../tools-workflow/chmod-and-file-mode-basics.md).

## 6. Installing Programs

<div className="lead">

Programs come from your system's own store, so you install them with one command instead of downloading them from a website.

</div>

<div className="stack">

| System | Command |
|---|---|
| Ubuntu, Debian | `sudo apt update`, then `sudo apt install name` |
| Fedora | `sudo dnf install name` |
| Arch | `sudo pacman -S name` |
| Alpine (common in Docker) | `apk add name` |

</div>

`apt update` only refreshes the list of what's available. `sudo apt upgrade` is what installs the updates.

To remove a program, swap `install` for `remove` (on Arch, `-S` for `-R`, and on Alpine, `add` for `del`). `which name` shows where a program is, or nothing if you don't have it.

## 7. When Something Is Running

<div className="lead">

Every running program has a number, called its **PID**. Find the number, and you can stop the program.

</div>

```bash
top                          # what's using the computer? q to leave
ps aux | grep node           # find a program and its number (PID)
kill 1234                    # ask it to stop
kill -9 1234                 # force it, if it won't listen

systemctl status nginx       # is this service OK?
sudo systemctl restart nginx
journalctl -u nginx -f       # watch its log
```

Try plain `kill` first. `-9` gives the program no chance to save.

## 8. When It Breaks

<div className="lead">

The message usually names the problem, so read the last line first.

</div>

<Choose
  caption="Match the message."
  rows={[
    { when: "command not found", pick: "Check the spelling, or install it" },
    { when: "Permission denied", pick: "sudo !!", why: "Runs the last command again as the boss. Be sure you want to" },
    { when: "No such file or directory", pick: "pwd, then ls", why: "You may not be where you think" },
    { when: "No space left on device", pick: "df -h", why: "Shows which disk is full" },
    { when: "Address already in use", pick: "sudo ss -tulpn", why: "Shows what has the port" },
    { when: "No internet", pick: "ip route, then ping 1.1.1.1", why: "No 'default' line means it doesn't know the way out" },
    { when: "bad interpreter: ^M", pick: "sed -i 's/\\r$//' script.sh", why: "The file was saved on Windows" },
  ]}
/>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What's the difference between > and >>?", answer: "> replaces the file. >> adds to the end." },
    { ask: "Why does uniq need sort before it?", answer: "It only merges repeats that are next to each other." },
    { ask: "What does chmod 755 mean?", answer: "You can do everything (4+2+1). Everyone else can read and run it (4+1), but not change it." },
    { ask: "How do you get back something you deleted with rm?", answer: "Usually you can't. There's no bin, so check with ls first." },
    { ask: "What do you type to see hidden files?", answer: "ls -a. Hidden files start with a dot." },
  ]}
/>

## Look It Up

<details>
<summary>Text</summary>

```bash
grep -i "error" file         # ignore capitals
grep -v "debug" file         # every line without it
sed 's/old/new/g' file       # show it with words swapped (add -i to save)
awk '{print $1}' file        # the first column
cut -d',' -f2 file.csv       # the second column of a CSV
wc -l file                   # count the lines
sort file | uniq             # remove repeats
diff old.txt new.txt         # what changed?
head -n 20 file              # the first 20 lines
tail -n 20 file              # the last 20
```

</details>

<details>
<summary>Finding Files</summary>

```bash
find . -type d -name "src"   # only folders
find . -mtime -7             # changed in the last 7 days
find . -size +100M           # bigger than 100 MB
tree -L 2                    # draw the folders, 2 levels deep
```

</details>

<details>
<summary>Internet and Other Computers</summary>

```bash
ping example.com             # can I reach it?
curl -I https://example.com  # only the headers
curl -o file.zip https://example.com/file.zip   # download
curl checkip.amazonaws.com   # my public address
curl wttr.in/London          # the weather
ip a                         # my addresses on this network
ss -tulpn                    # which ports are open?
dig example.com              # look up a domain

ssh you@server.example.com                      # work on another computer
scp file you@server.example.com:~               # copy a file there
rsync -av src/ you@server.example.com:~/src/    # copy only what changed
```

With `rsync`, `src/` copies what's **inside** the folder, and `src` copies the folder itself.

</details>

<details>
<summary>Disks</summary>

```bash
df -h                        # how full is each disk?
du -sh folder                # how big is this?
lsblk                        # list the disks
sudo mount /dev/sdb1 /mnt    # open a disk at /mnt
sudo umount /mnt             # close it before unplugging
```

Formatting a disk erases it. Check its name with `lsblk` before you run anything that writes to `/dev/...`.

</details>

<details>
<summary>Zipping</summary>

```bash
tar -czvf backup.tar.gz folder/     # pack
tar -tzvf backup.tar.gz             # look inside
tar -xzvf backup.tar.gz             # unpack
zip -r backup.zip folder/
unzip backup.zip
```

To remember `tar`: **c**reate, e**x**tract or lis**t**, then **z**ip, **v**erbose and **f**ile.

</details>

<details>
<summary>Users</summary>

```bash
whoami                       # who am I?
id                           # my groups
sudo adduser sam             # add someone
sudo passwd sam              # set their password
sudo usermod -aG docker sam  # add them to a group
sudo chown sam:sam file      # give them a file
```

- Don't forget the `a` in `-aG`. Without it, they're **removed** from their other extra groups.
- A new group works after they log in again.

</details>

<details>
<summary>Services and Background Jobs</summary>

```bash
sudo systemctl start nginx
sudo systemctl stop nginx
sudo systemctl enable nginx  # also start it when the computer starts
command &                    # run it in the background
jobs                         # what's in the background?
fg                           # bring it back
nohup command &              # keep it going after I log out
```

`Ctrl+Z` pauses what's running. `bg` lets it carry on in the background.

</details>

<details>
<summary>About This Computer</summary>

```bash
uname -a                     # the kernel version
cat /etc/os-release          # which Linux is this?
free -h                      # memory
lscpu                        # processor
uptime                       # how long has it been on?
```

</details>

<details>
<summary>Keyboard Shortcuts</summary>

| Keys | What they do |
|---|---|
| `Ctrl+C` | Stop the command |
| `Ctrl+D` | Leave the shell |
| `Ctrl+L` | Clear the screen |
| `Ctrl+A`, `Ctrl+E` | Start or end of the line |
| `Ctrl+W` | Delete a word |
| `!!` | The last command |
| `!$` | The last word of the last command |

</details>

<details>
<summary>Shortcuts and Settings That Last</summary>

```bash
export API_URL=https://example.com   # only for this window
echo $API_URL
alias ll='ls -la'                    # your own short name
```

Put them in `~/.bashrc` (or `~/.zshrc`) to keep them. Then run `source ~/.bashrc`, or open a new window.

</details>

<details>
<summary>Words You'll Hear</summary>

<div className="stack">

| Word | Meaning |
|---|---|
| Kernel | The core, which talks to the hardware |
| Distro | The kernel plus programs, as one package: Ubuntu, Fedora, Arch |
| Shell | The program that reads what you type, often `bash` or `zsh` |
| Root | The boss account, which can do anything |
| systemd | What starts and watches services on most distros |
| Symlink | A shortcut: `ln -s target shortcut` |
| Exit code | How a command ended. `echo $?` shows it, and 0 means fine |

</div>

"Everything is a file" means even a disk or a keyboard shows up as a file, under `/dev`.

</details>

<details>
<summary>Three Rarer Permissions</summary>

They go in front of the usual three digits, as in `chmod 1777 folder`.

| Number | What it does |
|---|---|
| 1 (sticky) | In a shared folder, you can only delete your own files. `/tmp` uses this |
| 2 (setgid) | New files in the folder get the folder's group |
| 4 (setuid) | The program runs as its owner, whoever starts it. Risky |

</details>

**On Windows?** See [PowerShell](./powershell.md) for the same ideas.

**Go deeper:** [explainshell.com](https://explainshell.com/) takes a command apart piece by piece, the [Arch Wiki](https://wiki.archlinux.org/) is good for any distro, and the [man pages](https://man7.org/linux/man-pages/) are online.
