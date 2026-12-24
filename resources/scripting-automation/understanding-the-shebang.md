---
id: understanding-the-shebang
title: Understanding the Shebang (#!) in the Terminal
sidebar_label: The Shebang (#!)
description: What the #! line at the top of a script does, which one to use, and how to fix the errors it causes.
keywords:
  - shebang
  - bash
  - terminal
  - linux
  - macos
  - scripting
tags: [bash, terminal, linux, shell, scripting, devops]
---

import { Choose, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

The first line of a script often starts with `#!`. That's the **shebang**, and it says which program should run the file.

It's like writing "play this on a record player" on the box.

<Flow
  steps={[
    { title: "./hello.sh", note: "You run the file" },
    { title: "#!/usr/bin/env bash", note: "The computer reads the first line" },
    { title: "bash hello.sh", note: "And hands the file to that program" },
  ]}
  caption="What happens when you run a script by its name"
/>

## If You Only Remember Three Things

1. **It has to be the very first line**, with nothing before it.
2. **Use the `env` kind:** `#!/usr/bin/env bash`. It finds the program wherever it's installed.
3. **It only matters when you run the file by name.** With `bash hello.sh`, you've already said which program.

## 1. Which One Do I Write?

<div className="lead">

Write `#!/usr/bin/env` and then the program's name.

</div>

<Choose
  rows={[
    { when: "A Bash script", pick: "#!/usr/bin/env bash" },
    { when: "Python", pick: "#!/usr/bin/env python3" },
    { when: "Python, run with uv", pick: "#!/usr/bin/env -S uv run --script", why: "-S lets you pass more than one word" },
    { when: "Node.js", pick: "#!/usr/bin/env node" },
    { when: "A simple script for any Linux", pick: "#!/bin/sh", why: "Leave out features only Bash has" },
  ]}
  caption="What is the script written in?"
/>

**Why not `#!/bin/bash`?** It works on most computers. But on a Mac it gets a very old Bash, and some systems keep it somewhere else.

## 2. Try It

<div className="lead">

Two commands: one allows the file to run, and one runs it.

</div>

Make a file called `hello.sh`:

```bash title="hello.sh"
#!/usr/bin/env bash
echo "Hello, World!"
```

Allow it to run, then run it:

```bash
chmod +x hello.sh
./hello.sh
```

`chmod +x` is needed once for each file. See [file permissions](../tools-workflow/chmod-and-file-mode-basics.md).

## 3. When It Breaks

<div className="lead">

It's usually one of two things: the file isn't allowed to run, or it was saved with Windows line endings.

</div>

<Choose
  rows={[
    { when: "Permission denied", pick: "chmod +x hello.sh" },
    { when: "bash\\r: No such file, or bad interpreter", pick: "Change the line endings to LF", why: "The file was saved the Windows way" },
    { when: "command not found", pick: "./hello.sh", why: "The ./ means in this folder" },
    { when: "env: python3: No such file", pick: "Install that program" },
  ]}
  caption="What does it say?"
/>

**To fix line endings in VS Code**, click **CRLF** in the bottom corner, choose **LF** and save.

**On Windows**, PowerShell and CMD ignore the shebang. Git Bash and WSL use it.

## Quick Check

<QuickCheck
  questions={[
    { ask: "What does #!/usr/bin/env python3 do?", answer: "It says to run this file with python3, wherever that's installed." },
    { ask: "You run python3 tool.py. Does the shebang matter?", answer: "No. You already chose the program." },
    { ask: "Your script works on Windows but fails on a server with bash\\r. Why?", answer: "It has Windows line endings. Save it with LF." },
  ]}
/>
