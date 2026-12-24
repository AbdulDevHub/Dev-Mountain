---
id: uv-python
title: UV (Python Package & Project Manager)
sidebar_label: UV
description: "A plain-language guide to uv, the fast all-in-one tool for Python: projects, packages, Python versions, scripts and command-line tools."
tags: [python, tooling, packaging]
---

import { Flow, Choose, Compare } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

uv is one tool that installs Python, creates projects, adds packages and runs your code. It replaces a drawer full of older tools, and it's very fast.

Don't have it yet? Start with [Installing uv](#4-installing-uv).

<Compare
  caption="It's made by Astral, who also make ruff."
  items={[
    { level: "warn", title: "Before", text: "pyenv: get Python\nvenv: make a sandbox\npip: install packages\npoetry: lock versions\npipx: install tools" },
    { level: "good", title: "With uv", text: "uv" },
  ]}
/>

## If You Only Remember Five Things

1. **`uv init`** starts a project, and **`uv add`** installs a package.
2. **`uv run`** runs your code, with no need to "activate" anything.
3. **`uvx`** runs a tool once without installing it.
4. **Commit `uv.lock`,** so that everyone gets the same versions.
5. **Don't mix in plain `pip`,** because uv won't know about what it installs.

## 1. The Everyday Loop

<div className="lead">

Start a project once, then add packages and run your code as you go.

</div>

<Flow
  play
  caption="This covers most days."
  steps={[
    { value: "uv init", title: "Start a project" },
    { value: "uv add", title: "Add packages" },
    { value: "uv run", title: "Run your code" },
  ]}
/>

```bash
uv init my-app
cd my-app
uv add requests          # add a package
uv add pytest --dev      # only needed while developing
uv run main.py           # run your code
uv run pytest            # run a tool from the project
```

`uv init` creates a small folder:

```text
my-app/
├── .python-version   which Python to use
├── main.py           your code
├── pyproject.toml    the packages you asked for
└── README.md
```

After the first `uv add` or `uv run`, two more appear:

| | What it is | Commit it? |
|---|---|---|
| `uv.lock` | The exact version of everything | Yes, but never edit it by hand |
| `.venv/` | The project's own sandbox of packages | No |

**Why a sandbox?** Two projects may need different versions of the same package, so each gets its own copy and they never fight.

## 2. Which Command Do I Need?

<div className="lead">

`uv add` is for this project, `uvx` is for trying a tool once, and `uv tool install` keeps a tool around for every project.

</div>

<Choose
  caption="Match what you're trying to do."
  rows={[
    { when: "Use a package in my project", pick: "uv add requests" },
    { when: "Remove one", pick: "uv remove requests" },
    { when: "I just cloned a project", pick: "uv sync", why: "Installs everything in uv.lock" },
    { when: "Try a tool once", pick: "uvx ruff check ." },
    { when: "Keep a tool around for every project", pick: "uv tool install ruff" },
    { when: "Get a newer version of every package", pick: "uv lock --upgrade", why: "Then uv sync" },
    { when: "Install another Python", pick: "uv python install 3.13" },
    { when: "See what depends on what", pick: "uv tree" },
  ]}
/>

**For tools you've kept,** `uv tool list` shows them, `uv tool upgrade ruff` gets the newest version, and `uv tool uninstall ruff` removes one.

## 3. One File, No Project

<div className="lead">

List the packages at the top of the file. uv reads the list, sets everything up and runs it.

</div>

```python
# /// script
# dependencies = ["requests", "rich"]
# ///

import requests
from rich import print

print(requests.get("https://example.com").status_code)
```

```bash
uv run script.py                     # run it
uv add --script script.py requests   # add to that list for you
uv run --with rich script.py         # borrow one for this run
```

## 4. Installing uv

<div className="lead">

You don't need Python first, because uv can get it for you.

</div>

```powershell
# Windows
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```

```bash
# Mac and Linux
curl -LsSf https://astral.sh/uv/install.sh | sh
```

Check that it worked with `uv --version`. If you installed it with a command above, `uv self update` gets the newest version.

## 5. Python Versions

<div className="lead">

uv can keep several versions of Python side by side, and each project says which one it uses.

</div>

<div className="stack">

| You want to | Write |
|---|---|
| See what's available | `uv python list` |
| Get one or more | `uv python install 3.12 3.13` |
| Use one in this project | `uv python pin 3.12`, which writes `.python-version` |
| Use a different one just once | `uv run --python 3.13 main.py` |

</div>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "You cloned a project with a uv.lock. What do you run?", answer: "uv sync, which installs everything in uv.lock. You can also go straight to uv run, which syncs first." },
    { ask: "What's the difference between uv add ruff and uv tool install ruff?", answer: "The first is for this project only. The second makes ruff available everywhere on your computer." },
    { ask: "Why commit uv.lock?", answer: "So everyone, including future you, gets exactly the same versions." },
    { ask: "Do you need to activate the virtual environment?", answer: "No, because uv run uses it for you." },
  ]}
/>

## Extra Details

<details>
<summary>Using It Like Pip, in an Older Project</summary>

```bash
uv venv                               # make a .venv
uv pip install -r requirements.txt    # same as pip, much faster
uv pip freeze > requirements.txt      # save what's installed

# Work out exact versions, then install exactly that list
uv pip compile requirements.in -o requirements.txt
uv pip sync requirements.txt
```

It works like pip for everyday use, but isn't identical in rare cases.

</details>

<details>
<summary>Install Options for Servers and Automated Builds</summary>

```bash
uv sync --locked     # stop if uv.lock is out of date
uv sync --frozen     # use uv.lock as it is, without checking
uv sync --no-dev     # skip packages only needed for developing
uv lock --upgrade-package requests   # update one package only
```

</details>

<details>
<summary>Groups of Packages</summary>

`--dev` puts a package in a group called `dev`. You can make your own:

```toml
[dependency-groups]
dev = ["pytest", "ruff"]
docs = ["mkdocs"]
```

```bash
uv add mkdocs --group docs
uv sync --group docs
```

Older projects may have `dev-dependencies` under `[tool.uv]`. It still works, but the groups above replaced it.

</details>

<details>
<summary>Making a Package Other People Can Install</summary>

```bash
uv init --lib my-library    # code goes in src/my_library/
uv build                    # makes the files, in dist/
uv publish                  # uploads them to PyPI
```

Use `uv init --package` for an app that others install and run as a command.

</details>

<details>
<summary>A Private Package Source</summary>

```toml
[[tool.uv.index]]
name = "internal"
url = "https://pypi.example.com/simple"
default = true    # use this instead of PyPI
```

Leave out `default` to check it first and still fall back to PyPI. The setting for your terminal is `UV_DEFAULT_INDEX` (older guides say `UV_INDEX_URL`).

</details>

<details>
<summary>Disk Space and the Cache</summary>

uv keeps one copy of each download and shares it between projects, which is why a second install is nearly instant.

```bash
uv cache dir      # where it is
uv cache prune    # remove what's no longer used
uv cache clean    # remove everything
```

</details>

<details>
<summary>How It Compares</summary>

| | uv | pip + venv | Poetry | pyenv |
|---|---|---|---|---|
| Installs packages | Yes | Yes | Yes | No |
| Locks exact versions | Yes | No | Yes | No |
| Installs Python itself | Yes | No | Partly | Yes |
| Installs tools everywhere | Yes | No | No | No |
| Speed | Very fast | Slower | Slower | Doesn't apply |

</details>

**Go deeper:** the [uv docs](https://docs.astral.sh/uv/).
