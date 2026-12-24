---
id: publishing-npm-packages
title: Publishing custom NPM packages
sidebar_label: NPM Package Publishing
description: How to put your own JavaScript package on npm - make it, test it, publish it and update it.
tags: [npm, nodejs, javascript, packaging, workflow]
---

import { Choose, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

npm is a public library of code. Publishing puts your own book on the shelf, so anyone can run `npm install your-package`.

<Flow
  steps={[
    { title: "Make", value: "package.json", note: "Plus your code and a README" },
    { title: "Look", value: "npm pack --dry-run", note: "See what would go out" },
    { title: "Publish", value: "npm publish", note: "Now it's public" },
    { title: "Update", value: "npm version patch", note: "Then publish again" },
  ]}
  caption="From your computer to everyone's"
/>

## If You Only Remember Four Things

1. **It's public, and hard to take back.** Check what's going out first.
2. **The name must be free.** `@your-name/my-package` always is, because `@your-name` is yours.
3. **You can't publish the same version twice.** Raise the number each time.
4. **Never include secrets.** List the files to send, instead of the ones to leave out.

## 1. Get an Account

<div className="lead">

You need a free npm account with two-step login turned on.

</div>

[Sign up at npmjs.com](https://www.npmjs.com/signup), confirm your email and turn on two-step login, which npm wants before it lets you publish. Then:

```bash
npm login
npm whoami      # shows your username if it worked
```

## 2. Make the Package

<div className="lead">

A package is a folder with a `package.json`, your code and a README.

</div>

```bash
mkdir my-package
cd my-package
npm init -y
```

Change `package.json` to this:

```json title="package.json"
{
  "name": "@your-name/my-package",
  "version": "1.0.0",
  "description": "Picks a random whole number",
  "type": "module",
  "exports": "./index.js",
  "files": ["index.js"],
  "license": "MIT"
}
```

| Line | What it does |
| --- | --- |
| `name` | What people type to install it. Use your npm username |
| `type` | Lets you write `import` and `export` |
| `exports` | The file people get when they import it |
| `files` | The only files to send. `package.json`, the README and the license always go too |

And the code:

```js title="index.js"
/** A random whole number from min to max, including both. */
export default function randomNumber(min = 0, max = 100) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}
```

Add a `README.md` that shows how to install and use it. It becomes the package's page on npm.

## 3. Try It Before You Publish

<div className="lead">

Check what would be sent, then install your own package in another folder and use it.

</div>

**See what would go out:**

```bash
npm pack --dry-run
```

Read the list of files. There should be nothing you'd mind strangers seeing.

**Use it like a stranger would.** Make a real package file, and install that in another folder:

```bash
npm pack
mkdir ../try-it
cd ../try-it
npm init -y
npm install ../my-package/your-name-my-package-1.0.0.tgz
```

```js title="test.mjs"
import randomNumber from "@your-name/my-package"

console.log(randomNumber(1, 10))
```

Run it with `node test.mjs`.

## 4. Publish

<div className="lead">

One command makes it public.

</div>

Back in the package's folder:

```bash
npm publish --access public
```

Names that start with `@` are private by default, which costs money. `--access public` makes it free, and you only need it the first time.

## 5. Update It

<div className="lead">

Raise the version number, then publish again.

</div>

```bash
npm version patch
npm publish
```

<Choose
  rows={[
    { when: "Fixed a bug", pick: "npm version patch", why: "1.0.0 becomes 1.0.1" },
    { when: "Added something, and old code still works", pick: "npm version minor", why: "1.0.0 becomes 1.1.0" },
    { when: "Changed something that breaks old code", pick: "npm version major", why: "1.0.0 becomes 2.0.0" },
  ]}
  caption="Which number goes up?"
/>

In a Git project, `npm version` also makes a commit and a tag, so commit your other work first.

## 6. When It Breaks

<div className="lead">

npm's messages can sound worse than they are. Most mean the name or the version is taken.

</div>

<Choose
  rows={[
    { when: "You do not have permission", pick: "Someone has that name", why: "Use @your-name/..." },
    { when: "You must sign up for private packages", pick: "Add --access public" },
    { when: "Cannot publish over the previous versions", pick: "npm version patch" },
    { when: "You published a mistake", pick: "Fix it and publish a new version", why: "npm deprecate warns people off the old one" },
    { when: "You published a password", pick: "Change the password now", why: "Assume somebody has it" },
  ]}
  caption="What went wrong?"
/>

<details>
<summary>Taking a Package Down</summary>

`npm unpublish` works in the first 72 hours, as long as no other package depends on yours. After that the [rules are stricter](https://docs.npmjs.com/policies/unpublish). To warn people instead:

```bash
npm deprecate @your-name/my-package "Use another-package instead"
```

</details>

<details>
<summary>Publish From GitHub</summary>

GitHub Actions can publish for you when you make a release. Use npm's [trusted publishing](https://docs.npmjs.com/trusted-publishers) for this: npm trusts that one workflow, so there's no password to store or leak.

</details>

## Quick Check

<QuickCheck
  questions={[
    { ask: "How do you see which files will be public?", answer: "Run npm pack --dry-run and read the list." },
    { ask: "You fixed a typo in your code, but npm refuses to publish. Why?", answer: "That version is already there. Run npm version patch, then publish." },
    { ask: "You renamed a function that people use. Which number goes up?", answer: "The first one: npm version major. Their code will break." },
    { ask: "Why list files in package.json?", answer: "Only those get sent, so a forgotten secret stays on your computer." },
  ]}
/>
