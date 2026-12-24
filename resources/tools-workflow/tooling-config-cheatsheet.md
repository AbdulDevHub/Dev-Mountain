---
title: Tooling Config Cheat Sheet
description: Prettier, ESLint, oxlint and TypeScript settings in plain words - what each one does, files to copy, and how to stop them fighting.
tags: [eslint, prettier, oxlint, typescript, tooling]
---

import { Choose, Compare, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Three kinds of tools check your code, and each has its own job. Think of writing an essay:

<Flow
  steps={[
    { title: "Prettier", value: "Handwriting", note: "Spaces, quotes and line breaks" },
    { title: "ESLint or oxlint", value: "Grammar", note: "Likely mistakes, such as unused names" },
    { title: "TypeScript", value: "Facts", note: "Is this really a number?" },
  ]}
  caption="Who checks what"
/>

## If You Only Remember Four Things

1. **Prettier is for looks.** The others are for mistakes.
2. **Don't let two tools do one job.** That's why they seem to fight.
3. **Turn on `strict` in TypeScript on day one.** Adding it later hurts.
4. **Start small.** The files below are enough for most projects.

## 1. Which Ones Do I Need?

<div className="lead">

Start with Prettier and TypeScript, then add one tool that looks for mistakes.

</div>

<Choose
  rows={[
    { when: "Any project", pick: "Prettier and TypeScript" },
    { when: "A new project that should stay simple", pick: "Add oxlint", why: "Very fast, with little to set up" },
    { when: "You need a plugin only ESLint has", pick: "Add ESLint" },
    { when: "A big project already on ESLint", pick: "Keep ESLint", why: "Run oxlint first if it feels slow" },
  ]}
  caption="What are you working on?"
/>

**Check versions first.** In December 2026, ESLint's TypeScript plugin works with TypeScript 6 but not 7. With ESLint, install `typescript@6`.

## 2. Prettier

<div className="lead">

Prettier rewrites your spacing the same way each time, so nobody has to argue about it.

</div>

```bash
npm install -D prettier
```

```json title=".prettierrc.json"
{
  "semi": false,
  "printWidth": 100,
  "endOfLine": "lf"
}
```

| Setting | In plain words |
| --- | --- |
| `semi` | No semicolons at the ends of lines |
| `printWidth` | Wrap lines at about 100 letters. The normal value is 80 |
| `endOfLine` | Same line endings on Windows and Mac, so Git doesn't show fake changes |

Everything else is fine as it comes. List files to skip in `.prettierignore`. It already skips `node_modules` and whatever is in `.gitignore`. If you use pnpm, add `pnpm-lock.yaml`.

## 3. TypeScript

<div className="lead">

TypeScript checks that each value is the kind of thing you think it is, before the code runs.

</div>

```bash
npm install -D typescript
```

```json title="tsconfig.json"
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "isolatedModules": true,
    "skipLibCheck": true,
    "noEmit": true
  },
  "include": ["src"]
}
```

<div className="stack">

| Setting | In plain words |
| --- | --- |
| `strict` | Turns on the important checks, such as "this might be empty" |
| `noUncheckedIndexedAccess` | `list[0]` might not exist, so make me check |
| `moduleResolution: "bundler"` | For Vite, Next.js and similar. For a package that runs in Node.js, use `nodenext` for this and `module` |
| `isolatedModules` | Warns about code those tools can't handle |
| `skipLibCheck` | Don't check other people's packages |
| `noEmit` | Only check. Something else builds the files |

</div>

<details>
<summary>Adding Strict to an Old Project</summary>

`strict` is a bundle of smaller checks, and TypeScript 6 and later turn it on by themselves. Set `"strict": false`, then add the checks one at a time:

1. `noImplicitAny`: every value needs a known type
2. `strictNullChecks`: handle values that might be missing. This finds the most, and takes the longest
3. `"strict": true`: the rest. Now remove the first two

</details>

<details>
<summary>Short Import Paths, and Several Packages in One Repo</summary>

- **`paths`** lets you write `@/button` instead of `../../button`. Only TypeScript reads it, so your build tool needs the same setting. If it works in the editor but the build fails, that's usually why.
- **`references`** with `composite` lets `tsc -b` check only the packages that changed.

</details>

## 4. oxlint

<div className="lead">

oxlint finds likely mistakes, and it's fast enough to run all the time.

</div>

```bash
npm install -D oxlint oxlint-tsgolint
npx oxlint --type-aware
```

```json title=".oxlintrc.json"
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["typescript", "react"],
  "rules": {
    "no-unused-vars": "warn",
    "react/rules-of-hooks": "error",
    "typescript/no-floating-promises": "error"
  },
  "ignorePatterns": ["node_modules", "dist", "build", "coverage"]
}
```

`--type-aware` lets it use TypeScript's knowledge to find deeper mistakes. The second package is what makes that work.

**Moving from ESLint?** `npx @oxlint/migrate` turns your settings into this file.

## 5. ESLint

<div className="lead">

ESLint is slower and takes more setting up, but it has a plugin for almost everything.

</div>

```bash
npm install -D eslint @eslint/js typescript@6 typescript-eslint eslint-plugin-react-hooks eslint-config-prettier
```

```js title="eslint.config.js"
import js from "@eslint/js"
import { defineConfig, globalIgnores } from "eslint/config"
import prettier from "eslint-config-prettier"
import reactHooks from "eslint-plugin-react-hooks"
import tseslint from "typescript-eslint"

export default defineConfig([
  globalIgnores(["dist", "build", "coverage"]),
  {
    files: ["src/**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommendedTypeChecked,
      reactHooks.configs.flat.recommended,
      prettier, // keep last: turns off rules that argue with Prettier
    ],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      "no-console": ["warn", { allow: ["warn", "error"] }],
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
    },
  },
])
```

This needs `"type": "module"` in `package.json`. Without it, name the file `eslint.config.mjs`.

It checks only `src`, the same folder as `tsconfig.json`. If you add another folder, add it to both.

<div className="stack">

| Rule | Why have it |
| --- | --- |
| `no-console` | Catches a forgotten `console.log` |
| `no-unused-vars` | Finds leftovers. A name that starts with `_` is allowed |
| `no-floating-promises` | Catches a missing `await`. It comes with `recommendedTypeChecked` |

</div>

**Seen `.eslintrc`?** That's the old kind of file. ESLint 10 no longer reads it.

## 6. Run Them All

<div className="lead">

Give them all one command, and use the same one on your computer and on GitHub.

</div>

```json title="package.json"
{
  "scripts": {
    "format": "prettier --write .",
    "lint": "oxlint --type-aware",
    "typecheck": "tsc",
    "check": "prettier --check . && npm run lint && npm run typecheck"
  }
}
```

With ESLint, make `lint` run `eslint .` instead.

<Compare
  items={[
    { title: "While you type", text: "Your editor", note: "Formats when you save, and underlines mistakes", level: "good" },
    { title: "Before you push", text: "npm run check", note: "Everything, in one go", level: "good" },
    { title: "On GitHub", text: "npm run check", note: "Catches what you forgot. It should fail, not fix", level: "good" },
  ]}
  caption="When each check runs"
/>

**In VS Code**, install the Prettier extension, plus the one for ESLint or Oxc, and add:

```json title=".vscode/settings.json"
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true
}
```

## 7. When They Fight

<div className="lead">

They fight when two tools do the same job. Let Prettier handle the looks, and turn those rules off everywhere else.

</div>

<Choose
  rows={[
    { when: "I save, and ESLint complains about spacing", pick: "Put prettier last in the ESLint file" },
    { when: "Git says every line changed", pick: "Line endings", why: "Set endOfLine to lf, and add * text=auto eol=lf to .gitattributes" },
    { when: "ESLint is very slow", pick: "Use oxlint, or tseslint.configs.recommended", why: "The type-checked rules take the time" },
    { when: "The editor and the terminal disagree", pick: "Use the project's TypeScript", why: "With TypeScript 6: Ctrl+Shift+P, then TypeScript: Select TypeScript Version" },
  ]}
  caption="What's happening?"
/>

<details>
<summary>Other Settings Files You'll See</summary>

| File | What it's for |
| --- | --- |
| `.editorconfig` | Tabs, spaces and line endings, for any editor |
| `.nvmrc` | Which Node.js version to use |
| `.npmrc` | Settings for npm |
| `.gitattributes` | How Git treats line endings and generated files |
| `.markdownlint.json` | Rules for Markdown |
| `stylelint` | Finds mistakes in CSS |
| `husky` and `lint-staged` | Run checks when you commit, only on the files you changed |
| `renovate.json` | Updates your packages for you |

For checking commit messages, see the [commit guide](./commit-lint-guide.md).

</details>

## Quick Check

<QuickCheck
  questions={[
    { ask: "Which tool fixes messy spacing?", answer: "Prettier. The others look for mistakes." },
    { ask: "You forgot an await. Which tool can tell you?", answer: "ESLint or oxlint, with the type-aware rules on. The rule is no-floating-promises." },
    { ask: "Why does list[0].name give an error with noUncheckedIndexedAccess?", answer: "The list might be empty. Check that the item exists first." },
    { ask: "In eslint.config.js, why does prettier go last?", answer: "Later settings win, so it can turn off the rules that argue with Prettier." },
  ]}
/>
