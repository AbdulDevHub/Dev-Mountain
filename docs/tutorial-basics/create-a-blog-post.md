---
title: Bring Back the Blog
description: The blog is switched off. How to turn it on again, and how to write a post.
tags: [docusaurus, blog, guide]
---

import { Flow } from "@site/src/components/Diagrams"

<div className="lead">

The blog was removed on 23 December 2026. Turning it on again takes four small changes, and the old posts are still in the Git history.

</div>

<Flow
  steps={[
    { title: "Switch It On", note: "docusaurus.config.ts" },
    { title: "Add a Folder", note: "blog/ with authors.yml" },
    { title: "Free the Address", note: "vercel.json" },
    { title: "Link to It", note: "The SiteTabs folder" },
  ]}
  caption="Four changes to bring it back"
/>

## 1. Switch It On

In `docusaurus.config.ts`, replace `blog: false`:

```ts title="docusaurus.config.ts"
blog: { showReadingTime: true },
```

To include posts in the search box, set `indexBlog: true` in the same file.

## 2. Add a Folder

Take the old `blog/` folder back from the commit before it was removed. It has the old posts and the list of authors.

```bash
git checkout 5f63e37~1 -- blog
```

Prefer to start fresh? Make the folder yourself, with this file in it:

```yaml title="blog/authors.yml"
abdul:
  name: Abdul Khan
  url: https://github.com/AbdulDevHub
  image_url: https://github.com/AbdulDevHub.png
```

## 3. Free the Address

`vercel.json` sends every blog address somewhere else. Delete all four redirects that start with `/blog`, or nobody will reach the blog online.

## 4. Link to It

Add a tab in `src/components/SiteTabs/index.tsx`, or a link in the footer in `docusaurus.config.ts`.

## Write a Post

<div className="lead">

A post is a Markdown file with the date in its name.

</div>

```md title="blog/2027-01-15-my-post.md"
---
title: My Post
authors: [abdul]
tags: [tools]
---

The first lines show in the list of posts.

<!-- truncate -->

The rest shows when somebody opens it.
```

If a post has pictures, make a folder with the same name and put `index.md` and the pictures inside.
