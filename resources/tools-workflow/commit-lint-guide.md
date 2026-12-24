---
title: Commit Lint & Conventional Commits
description: How to write clear Git commit messages, with good and bad examples, the full emoji list, and a way to check messages automatically.
tags: [git, commitlint, conventional-commits, workflow, tooling]
---

import { Choose, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

A commit message is the label on a box. A good one tells you what's inside without opening it.

<Flow
  steps={[
    { title: "🐛", value: "Emoji", note: "Optional. Quick to spot" },
    { title: "fix", value: "Type", note: "What kind of change" },
    { title: "(menu)", value: "Scope", note: "Optional. Which part" },
    { title: "Stop it closing early", value: "Summary", note: "What changed" },
  ]}
  caption="The parts of 🐛 fix(menu): Stop it closing early"
/>

## If You Only Remember Four Things

1. **Start with a type:** `feat` for something new, `fix` for a bug.
2. **Write it like an order:** "Add login", not "Added login".
3. **Keep it short**, about 72 letters, with no full stop.
4. **One change per commit** makes the message easy to write.

## 1. Write One

<div className="lead">

Write the type, a colon and a short order that says what changed. This style is called **Conventional Commits**.

</div>

<div className="stack">

| Instead of | Write | Why |
| --- | --- | --- |
| `fixed stuff` | `fix: Stop the menu closing early` | Says what was broken |
| `Added dark mode.` | `feat: Add dark mode` | An order, with no full stop |
| `update` | `docs: Explain how to install it` | Says what changed |
| `login and new footer` | Two commits | One change in each |

</div>

Because the first word is always the same few types, tools can read it too, and write your list of changes or choose the next version number.

## 2. Which Type?

<div className="lead">

`feat` and `fix` are the two you'll use most. The list below shows when to pick the others.

</div>

<Choose
  rows={[
    { when: "People can do something new", pick: "feat" },
    { when: "Something broken now works", pick: "fix" },
    { when: "Same behaviour, tidier code", pick: "refactor" },
    { when: "Same behaviour, but faster", pick: "perf" },
    { when: "Only words in the docs", pick: "docs" },
    { when: "Only tests", pick: "test" },
    { when: "Spacing, colours or formatting", pick: "style" },
    { when: "Packages or the build", pick: "build" },
    { when: "GitHub Actions and the like", pick: "ci" },
    { when: "Undoing an earlier commit", pick: "revert" },
    { when: "Anything else", pick: "chore" },
  ]}
  caption="What did you do?"
/>

- **Will it break things for people who use it?** Add `!`, as in `feat!: Remove the old login`.
- **`style` officially means code formatting only.** I use it for how the page looks as well.

## 3. Emoji

<div className="lead">

An emoji at the front makes a long list quicker to scan. Mine come from [Gitmoji](https://gitmoji.dev/), and these cover most days.

</div>

| Emoji | Type | For |
| --- | --- | --- |
| ✨ | `feat` | Something new |
| 🐛 | `fix` | A bug |
| 💄 | `style` | How it looks |
| ♻️ | `refactor` | Tidier code |
| 📝 | `docs` | Docs |
| 🔧 | `chore` | Settings |
| 🔥 | `chore` | Deleting things |
| ⬆️ | `chore` | Updating packages |

### Gitmoji → Commit Type Mapping

<details>
<summary>The Full List</summary>

<div className="stack">

| Emoji | Type(s) | Meaning |
| --- | --- | --- |
| 🎨 | style | Improve structure or formatting |
| ⚡️ | perf | Improve performance |
| 🔥 | refactor \| chore | Remove code or files |
| 🐛 | fix | Fix a bug |
| 🚑️ | fix | Critical hotfix |
| ✨ | feat | Introduce new features |
| 📝 | docs | Add or update documentation |
| 🚀 | chore \| build | Deploy-related changes |
| 💄 | style | Update UI or styling |
| 🎉 | chore | Initial project setup |
| ✅ | test | Add, update, or pass tests |
| 🔒️ | fix \| sec | Security or privacy fixes |
| 🔐 | chore | Add or update secrets |
| 🔖 | chore \| release | Release or version tags |
| 🚨 | style \| fix | Fix compiler or linter warnings |
| 🚧 | wip | Work in progress |
| 💚 | ci | Fix CI build |
| ⬇️ | chore \| deps | Downgrade dependencies |
| ⬆️ | chore \| deps | Upgrade dependencies |
| 📌 | chore \| deps | Pin dependency versions |
| 👷 | ci | Add or update CI configuration |
| 📈 | feat \| chore | Add or update analytics |
| ♻️ | refactor | Refactor code |
| ➕ | chore \| deps | Add a dependency |
| ➖ | chore \| deps | Remove a dependency |
| 🔧 | chore | Add or update configuration files |
| 🔨 | chore | Add or update development scripts |
| 🌐 | feat \| i18n | Internationalization/localization |
| ✏️ | docs \| style | Fix typos |
| 💩 | refactor | Improve poor code |
| ⏪️ | revert | Revert changes |
| 🔀 | merge | Merge branches |
| 📦️ | build \| chore | Add or update compiled files or packages |
| 👽️ | fix \| refactor | Adapt to external API changes |
| 🚚 | refactor \| chore | Move or rename files, paths, or routes |
| 📄 | chore | Add or update license |
| 💥 | feat! \| fix! | Introduce breaking changes |
| 🍱 | chore \| style | Add or update assets |
| ♿️ | accessibility \| style | Improve accessibility |
| 💡 | docs | Add or update source code comments |
| 🍻 | feat \| refactor | Experimental or playful coding |
| 💬 | feat \| docs | Add or update text and literals |
| 🗃️ | db \| chore | Database-related changes |
| 🔊 | chore | Add or update logs |
| 🔇 | chore | Remove logs |
| 👥 | chore | Add or update contributors |
| 🚸 | ux \| feat | Improve user experience |
| 🏗️ | arch \| refactor | Architectural changes |
| 📱 | style \| feat | Responsive design |
| 🤡 | test | Add or update mocks |
| 🥚 | feat | Add or update an easter egg |
| 🙈 | chore | Add or update .gitignore |
| 📸 | test | Add or update snapshots |
| ⚗️ | experiment \| feat | Experiments or prototypes |
| 🔍️ | seo \| feat | Improve SEO |
| 🏷️ | types \| feat | Add or update types |
| 🌱 | db \| chore | Add or update seed files |
| 🚩 | feat | Add, update, or remove feature flags |
| 🥅 | fix \| refactor | Catch errors |
| 💫 | style \| feat | Add or update animations or transitions |
| 🗑️ | refactor \| chore | Deprecate code pending cleanup |
| 🛂 | feat \| sec | Authorization, roles, or permissions |
| 🩹 | fix | Small non-critical fix |
| 🧐 | chore \| test | Data inspection or exploration |
| ⚰️ | refactor | Remove dead code |
| 🧪 | test | Add a failing test |
| 👔 | feat | Add or update business logic |
| 🩺 | feat \| chore | Add or update health checks |
| 🧱 | infra \| chore | Infrastructure changes |
| 🧑‍💻 | dx \| chore | Improve developer experience |
| 💸 | feat \| chore | Sponsorship or financial infrastructure |
| 🧵 | refactor \| perf | Multithreading or concurrency |
| 🦺 | feat \| fix | Validation-related changes |
| ✈️ | feat | Improve offline support |
| 🦖 | refactor | Add backwards compatibility |

</div>

</details>

## 4. Get Help Writing Them

<div className="lead">

You can hand the job to an AI, or answer a few questions and let a tool put the message together.

</div>

### Ask an AI

Give it these rules:

```text
Write one commit message for these changes.
Format: <emoji> <type>: <summary>
- Start with one Gitmoji that fits the main purpose.
- Then a Conventional Commit type.
- Then a short summary, written as an order, under 72 characters.
- No full stop, issue numbers, quotes or explanation.
Reply with only the message.
```

### Answer Questions Instead

**Commitizen** asks you one question at a time and writes the message. Install it once for every project:

```powershell
npm install -g commitizen cz-git
Set-Content "$HOME\.czrc" '{ "path": "cz-git", "useEmoji": true, "emojiAlign": "left" }'
```

Then use `git cz` where you'd use `git commit`.

- **"No files added to staging"?** Run `git add` first.
- **Scope and issues are optional.** Press Enter to leave them out.
- It writes emoji as codes, such as `:bug:`. GitHub shows them as pictures.

<details>
<summary>Set It Up for One Project</summary>

```bash
npm install -D commitizen cz-git
```

Add this to `package.json`, and everyone on the project can use `npm run commit`:

```json title="package.json"
{
  "scripts": { "commit": "cz" },
  "config": {
    "commitizen": { "path": "node_modules/cz-git" }
  }
}
```

The emoji setting goes in the commitlint file in the next section, next to `rules`:

```js
prompt: { useEmoji: true, emojiAlign: "left" },
```

</details>

## 5. Check Them Automatically

<div className="lead">

**commitlint** refuses a commit whose message doesn't fit, and **Husky** makes Git run it every time.

</div>

```bash
npm install -D @commitlint/cli @commitlint/config-conventional husky
npx husky init
```

`husky init` also makes a `.husky/pre-commit` file that runs `npm test`. Change or delete it if you don't want that. Then add this file:

```sh title=".husky/commit-msg"
npx --no -- commitlint --edit "$1"
```

And the rules:

```js title="commitlint.config.mjs"
export default {
  extends: ["@commitlint/config-conventional"],
  // Allow an emoji at the front
  parserPreset: {
    parserOpts: {
      headerPattern: /^(?:[^a-zA-Z\s]\S* )?(\w+)(?:\(([^)]*)\))?!?: (.+)$/,
      headerCorrespondence: ["type", "scope", "subject"],
    },
  },
  // Allow a capital letter at the start of the summary
  rules: { "subject-case": [0] },
}
```

**Without those two changes, it refuses my style.** The standard rules want no emoji, and a small letter after the colon.

It still allows only the types in section 2. The full emoji list also has rarer ones, such as `deps` and `wip`, which it refuses. Use `chore` instead.

## Quick Check

<QuickCheck
  questions={[
    { ask: "You fixed a typo in the README. Which type?", answer: "docs. Only words in the docs changed." },
    { ask: "What's wrong with \u0022fix: Fixed the login bug.\u0022?", answer: "Write it as an order and drop the full stop: fix: Stop the login page freezing. Saying what was wrong helps too." },
    { ask: "What does the ! mean in feat!: Remove the old login?", answer: "It will break things for people who still use the old way." },
    { ask: "commitlint refuses ✨ feat: Add search. Why?", answer: "Its standard rules don't allow an emoji or a capital letter there. Change the settings to allow them." },
  ]}
/>

**Go deeper:** the [Conventional Commits rules](https://www.conventionalcommits.org/), [commitlint](https://commitlint.js.org/) and [semantic-release](https://semantic-release.org/), which picks version numbers from your messages.
