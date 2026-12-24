---
title: VS Code Setup
sidebar_label: VS Code Setup
description: My VS Code setup - how to move it to a new computer, the shortcuts and tricks I use, and the settings worth copying.
tags: [vscode, ide, editor, configuration, themes, extensions]
---

import { Choose, Swatches } from "@site/src/components/Diagrams"

How my VS Code is set up, and how to get it back on a new computer.

**The one shortcut to remember is `Ctrl+Shift+P`.** It opens the Command Palette, a search box for everything VS Code can do.

<Choose
  rows={[
    { when: "Do anything at all", pick: "Ctrl+Shift+P", why: "Then type what you want" },
    { when: "Open a file by name", pick: "Ctrl+P" },
    { when: "Search in every file", pick: "Ctrl+Shift+F" },
    { when: "Open the terminal", pick: "Ctrl+`" },
    { when: "Rename something everywhere", pick: "F2" },
    { when: "Edit several lines at once", pick: "Alt+Click", why: "Or Ctrl+D for the next match" },
    { when: "Change a setting", pick: "Ctrl+," },
  ]}
  caption="What do you want to do?"
/>

## Move to a New Computer

<div className="lead">

The easy way is Settings Sync, which brings your settings, shortcuts and extensions with you.

</div>

Press `Ctrl+Shift+P`, run **Settings Sync: Turn On** and sign in with GitHub. Then do the same on the new computer.

**By hand**, save a list of extensions on the old computer:

```powershell
code --list-extensions > extensions.txt
```

Copy the file across, then on the new one:

```powershell
Get-Content extensions.txt | ForEach-Object { code --install-extension $_ }
```

Your settings and shortcuts are `settings.json` and `keybindings.json`, in `%APPDATA%\Code\User`. Copy those too.

## Tricks I Use

<div className="lead">

Four small things that are easy to forget.

</div>

<div className="stack">

| Do this | To |
| --- | --- |
| `code .` in a terminal | Open this folder in VS Code |
| `Ctrl+Shift+P` → **Browser: Open Integrated Browser** | See your website in a tab beside the code |
| `Ctrl+Shift+P` → **Create New Terminal in Editor Area** | Get a full-size terminal, good for Claude Code |
| Drag a file into the terminal | Paste its full path |

</div>

## My Shortcuts

<div className="lead">

I changed four, and each one replaces something VS Code already had on those keys.

</div>

<div className="stack">

| Keys | What it does | What it replaces |
| --- | --- | --- |
| `Ctrl+Shift+U` | Make the selection UPPERCASE | Show the Output panel |
| `Ctrl+Shift+L` | Make it lowercase | Select every match |
| `Ctrl+M` | Select the HTML tag around the cursor | Let Tab move between buttons |
| `Ctrl+1` | Open a terminal as a tab | Go to the first editor group |

</div>

<details>
<summary>Copy the Shortcuts</summary>

Press `Ctrl+Shift+P`, run **Preferences: Open Keyboard Shortcuts (JSON)** and paste:

```json title="keybindings.json"
[
  { "key": "ctrl+m", "command": "editor.emmet.action.balanceOut" },
  {
    "key": "ctrl+shift+u",
    "command": "editor.action.transformToUppercase",
    "when": "editorTextFocus"
  },
  {
    "key": "ctrl+shift+l",
    "command": "editor.action.transformToLowercase",
    "when": "editorTextFocus"
  },
  {
    "key": "ctrl+1",
    "command": "workbench.action.createTerminalEditor",
    "when": "terminalProcessSupported"
  }
]
```

</details>

## The Look

<div className="lead">

Purple accents, with Material icons for files and buttons.

</div>

<Swatches
  items={[
    { name: "#8500cc", color: "#8500cc", note: "The main one: buttons, badges and borders" },
    { name: "#7900bb", color: "#7900bb", note: "Buttons when you point at them" },
    { name: "#d485ff", color: "#d485ff", note: "Links" },
    { name: "#c457ff", color: "#c457ff", note: "Clicked links, and bright blue in the terminal" },
    { name: "#00eea2", color: "#00eea2", note: "Bright green in the terminal" },
  ]}
  caption="My colours"
/>

You change colours with `workbench.colorCustomizations`, whichever theme you use. Mine are in the full settings below.

## Settings Worth Copying

<div className="lead">

These six are useful in any setup, whatever you like the look of.

</div>

```json title="settings.json"
{
  "editor.linkedEditing": true,
  "prettier.semi": false,
  "code-runner.runInTerminal": true,
  "terminal.integrated.sendKeybindingsToShell": true,
  "diffEditor.ignoreTrimWhitespace": false,
  "workbench.secondarySideBar.defaultVisibility": "hidden"
}
```

<div className="stack">

| Setting | In plain words |
| --- | --- |
| `linkedEditing` | Rename an opening tag, and the closing one changes too |
| `prettier.semi` | No semicolons at the ends of lines |
| `runInTerminal` | Code Runner uses the terminal, so programs can ask you questions |
| `sendKeybindingsToShell` | Shortcuts go to the terminal when you're in it, not to VS Code |
| `ignoreTrimWhitespace` | Show changes even when only spaces changed |
| `secondarySideBar` | Keep the right-hand panel closed |

</div>

**Formatting** is done by Prettier for web files. JSON uses the built-in formatter, Markdown uses markdownlint, and XML uses Red Hat's extension.

<details>
<summary>All My Settings</summary>

Everything except my spell-check words, which Settings Sync brings along.

```json title="settings.json"
{
  "terminal.integrated.sendKeybindingsToShell": true,
  "editor.inlineSuggest.suppressSuggestions": true,
  "codeium.enableConfig": {
    "*": true,
    "plaintext": true,
    "properties": true,
    "markdown": true
  },
  "[typescriptreact]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[markdown]": {
    "editor.defaultFormatter": "DavidAnson.vscode-markdownlint"
  },
  "editor.linkedEditing": true,
  "[javascriptreact]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[javascript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[html]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[css]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[json]": {
    "editor.defaultFormatter": "vscode.json-language-features"
  },
  "code-runner.runInTerminal": true,
  "workbench.colorCustomizations": {
    "button.background": "#8500cc",
    "button.hoverBackground": "#7900bb",
    "focusBorder": "#8500cc",
    "editor.selectionBackground": "#44475A",
    "list.activeSelectionBackground": "#a600ff44",
    "badge.background": "#8500cc",
    "progressBar.background": "#8500cc",
    "tab.activeBorderTop": "#8500cc",
    "extensionIcon.verifiedForeground": "#b224fffe",
    "notificationsInfoIcon.foreground": "#8500cc",
    "welcomePage.progress.foreground": "#8500cc",
    "textLink.foreground": "#d485ff",
    "textLink.activeForeground": "#c457ff",
    "statusBarItem.remoteBackground": "#8500cc",
    "statusBarItem.remoteHoverBackground": "#8700d3",
    "inputValidation.infoBorder": "#8500cc",
    "activityBar.activeBorder": "#8500cc",
    "activityBarBadge.background": "#8500cc",
    "panelTitle.activeBorder": "#8500cc",
    "pickerGroup.border": "#a600ff44",
    "terminal.ansiBrightGreen": "#00eea2",
    "terminal.ansiBrightBlue": "#c457ff",
    "terminalCommandDecoration.successBackground": "#00eea2",
    "menu.selectionBackground": "#8500cc",
    "statusBar.debuggingBackground": "#8500cc"
  },
  "workbench.iconTheme": "material-icon-theme",
  "workbench.productIconTheme": "material-product-icons",
  "[vue]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[jsonc]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "vim.cursorStylePerMode.normal": "line",
  "vim.startInInsertMode": true,
  "prisma.showPrismaDataPlatformNotification": false,
  "prettier.semi": false,
  "[xml]": {
    "editor.defaultFormatter": "redhat.vscode-xml"
  },
  "remote.autoForwardPortsSource": "hybrid",
  "diffEditor.ignoreTrimWhitespace": false,
  "[liquid]": {
    "editor.defaultFormatter": "sissel.shopify-liquid"
  },
  "terminal.integrated.suggest.enabled": true,
  "chat.instructionsFilesLocations": {
    ".github/instructions": true
  },
  "workbench.secondarySideBar.defaultVisibility": "hidden"
}
```

</details>

## Extensions

<div className="lead">

You don't need all of these, so start with the group that fits your work.

</div>

| For | Extensions |
| --- | --- |
| **AI** | Claude Code, Cline, Codeium (now Windsurf), CodeRabbit |
| **Web** | Prettier, ESLint, Tailwind CSS, React snippets, Live Server |
| **Python** | Python, Pylance, Debugger, Environments |
| **Spotting mistakes** | Error Lens, Code Spell Checker, markdownlint, Snyk |
| **Other computers** | Remote SSH, Dev Containers, Codespaces, Live Share |
| **Reading files** | Rainbow CSV, PDF viewer |
| **Looks** | Catppuccin, Material Icon Theme, Material Product Icons |

You don't need **Auto Rename Tag** any more: `editor.linkedEditing` does that job.

<details>
<summary>Install Them All</summary>

Save this as `extensions.txt`, then use the command at the top of the page:

```text title="extensions.txt"
anthropic.claude-code
bradlc.vscode-tailwindcss
catppuccin.catppuccin-vsc
codeium.codeium
coderabbit.coderabbit-vscode
davidanson.vscode-markdownlint
dbaeumer.vscode-eslint
dsznajder.es7-react-js-snippets
esbenp.prettier-vscode
github.codespaces
github.remotehub
mechatroner.rainbow-csv
ms-azuretools.vscode-containers
ms-python.debugpy
ms-python.python
ms-python.vscode-pylance
ms-python.vscode-python-envs
ms-vscode-remote.remote-containers
ms-vscode-remote.remote-ssh
ms-vscode-remote.remote-ssh-edit
ms-vscode.remote-explorer
ms-vscode.remote-repositories
ms-vsliveshare.vsliveshare
pkief.material-icon-theme
pkief.material-product-icons
postman.postman-for-vscode
ritwickdey.liveserver
saoudrizwan.claude-dev
snyk-security.snyk-vulnerability-scanner
streetsidesoftware.code-spell-checker
tomoki1207.pdf
usernamehw.errorlens
```

</details>

## Around VS Code

<div className="lead">

Two things live outside its settings: the extra tools an AI can use, and short names for other computers.

</div>

<details>
<summary>MCP Servers</summary>

[MCP servers](../ai-systems/mcp-fundamentals.md) give an AI extra tools. Claude Code keeps its list in `~/.claude.json`, and VS Code keeps its own in `%APPDATA%\Code\User\mcp.json`.

| Server | What it adds |
| --- | --- |
| context7 | Up-to-date docs for libraries |
| github | Issues, pull requests and repos |
| chrome-devtools | Looking inside a running web page |
| playwright | Clicking through a website |

Keep their keys in environment variables, never in a file you commit.

</details>

<details>
<summary>SSH: Connect With a Short Name</summary>

Put this in `~/.ssh/config`:

```text
Host school
  HostName server.example.edu
  User your-username
```

Now `ssh school` works, and Remote SSH in VS Code lists it too.

</details>

For Git's own settings, see [Git & GitHub](./git-cheatsheet.md).
