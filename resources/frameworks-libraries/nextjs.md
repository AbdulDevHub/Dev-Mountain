---
title: Next.js
sidebar_label: Next.js
description: "A Next.js 16 refresher in plain words: folders as pages, server and client components, loading and saving data, caching and going live."
tags: [nextjs, react, frontend, fullstack, cheatsheet]
---

import { Choose, Compare, Flow, Nest } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

React only draws the screen. Next.js adds the rest of a website: pages, links, loading data, saving data, and a server. This page is for the `app/` folder in **version 16**, and it helps to know [React](./react.md) first.

Got an error message? Go to [When It Breaks](#9-when-it-breaks).

<Flow
  play
  caption="Visitors see something right away, because the server does the first part."
  steps={[
    { title: "Someone visits", note: "/blog/hello" },
    { title: "Find the page", note: "app/blog/[slug]" },
    { title: "Server builds it", note: "Loads data, makes HTML" },
    { title: "Browser shows it", note: "Fast, and Google can read it" },
    { title: "React wakes up", note: "Buttons start working" },
  ]}
/>

## If You Only Remember Six Things

1. **Folders are addresses.** `app/about/page.tsx` is `/about`.
2. **Components run on the server,** unless the file starts with `"use client"`.
3. **You need `"use client"` for clicks, state and browser things,** so keep those parts small.
4. **Load data with `await`, right in the component.** You don't need `useEffect`.
5. **Save data with a Server Action:** a function marked `"use server"`.
6. **Secrets stay on the server,** unless the name starts with `NEXT_PUBLIC_`.

## 1. Folders Become Pages

<div className="lead">

The folders inside `app/` are the addresses of your site. A folder becomes a page once it has a `page.tsx`.

</div>

```text
app/
  layout.tsx              the frame around every page (required)
  page.tsx                /
  about/page.tsx          /about
  blog/page.tsx           /blog
  blog/[slug]/page.tsx    /blog/anything
  api/todos/route.ts      /api/todos   sends data, not a page
```

These file names are special:

<div className="stack">

| File | What it does |
|---|---|
| `page.tsx` | The page itself |
| `layout.tsx` | A frame that stays while you move between pages |
| `loading.tsx` | Shown while the page loads |
| `error.tsx` | Shown when something breaks. Needs `"use client"` |
| `not-found.tsx` | The 404 page |
| `route.ts` | An API address. Can't share a folder with `page.tsx` |

</div>

Every app needs one layout at the top, which holds the `<html>` and `<body>` tags:

```tsx
// app/layout.tsx
import type { ReactNode } from "react";

type Props = { children: ReactNode };

export default function RootLayout({ children }: Props) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

### When Part of the Address Changes

Put that part in square brackets, and Next.js hands it to the page as `params`. Reading it takes a moment, so you `await` it inside a `<Suspense>`:

```tsx
// app/blog/[slug]/page.tsx
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getPost } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };

async function Post({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  return <h1>{post.title}</h1>;
}

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <Post params={params} />
    </Suspense>
  );
}
```

<details>
<summary>More Folder Tricks</summary>

| Folder name | What it does |
|---|---|
| `[...slug]` | Matches many parts: `/a/b/c` |
| `[[...slug]]` | The same, and also matches nothing |
| `(shop)` | Groups pages without changing the address, so they can share a layout |
| `_parts` | Ignored, so it never becomes a page |
| `@modal` and `(.)photo` | Two pages at once, such as a photo opening over a feed |

`template.tsx` is like a layout, but starts fresh on every visit.

</details>

## 2. Server or Client?

<div className="lead">

Leave everything on the server, and switch only the small parts that need clicks, state or the browser.

</div>

<Choose
  caption="What does this part have to do?"
  rows={[
    { when: "Load data, use a database or a secret", pick: "Server" },
    { when: "Just show text and pictures", pick: "Server", why: "Sends no extra JavaScript" },
    { when: "Clicks and typing", pick: "Client", why: "onClick, onChange" },
    { when: "useState or useEffect", pick: "Client" },
    { when: "Browser things", pick: "Client", why: "window, localStorage" },
  ]}
/>

<Nest
  caption="Only the green box sends JavaScript to the browser."
  boxes={[
    { label: "Page", note: "server: loads the product", row: true, inside: [
      { label: "Description", note: "server" },
      { label: "BuyButton", note: "\"use client\"", on: true },
    ] },
  ]}
/>

```tsx
// components/BuyButton.tsx
"use client";

import { useState } from "react";

export function BuyButton() {
  const [added, setAdded] = useState(false);
  return (
    <button onClick={() => setAdded(true)}>
      {added ? "Added" : "Buy"}
    </button>
  );
}
```

- **`"use client"` spreads:** everything that file imports becomes client code too.
- **Client parts can still wrap server parts,** if you pass them in as `children`.
- **Only plain data can cross over** as props, so an ordinary function can't.
- **`window` isn't there at first,** because client components also run once on the server to make the first HTML.

## 3. Loading Data

<div className="lead">

Make the component `async` and `await` the data right inside it. Wrap it in `<Suspense>`, so the rest of the page doesn't have to wait.

</div>

```tsx
// app/posts/page.tsx
import { Suspense } from "react";
import { getPosts } from "@/lib/data";

async function PostList() {
  const posts = await getPosts();
  return (
    <ul>
      {posts.map((post) => <li key={post.id}>{post.title}</li>)}
    </ul>
  );
}

export default function Page() {
  return (
    <>
      <h1>Posts</h1>            {/* shows right away */}
      <Suspense fallback={<p>Loading posts...</p>}>
        <PostList />            {/* arrives when it's ready */}
      </Suspense>
    </>
  );
}
```

**`<Suspense>` shows its fallback until the slow part is ready.** If the data has a saved copy (next section), it's there from the start.

**Need two things? Start them together,** because one after the other makes the visitor wait for both in turn:

```ts
const [user, posts] = await Promise.all([
  getUser(id),
  getPosts(),
]);
```

## 4. Caching: Keeping a Copy

<div className="lead">

Loading the same thing for every visitor is slow, so a cache keeps a copy for a while. In version 16, **nothing is kept unless you ask.**

</div>

<Choose
  caption="For each piece of data, ask how fresh it has to be."
  rows={[
    { when: "The same for everyone, and changes rarely", pick: "\"use cache\"" },
    { when: "Always fresh, or different per person", pick: "<Suspense>", why: "Don't cache it" },
  ]}
/>

```ts
// lib/data.ts
import { cacheLife, cacheTag } from "next/cache";

export type Post = { id: string; title: string };

export async function getPosts(): Promise<Post[]> {
  "use cache";
  cacheLife("hours");  // how long to keep it
  cacheTag("posts");   // a label, so you can clear it later
  const res = await fetch("https://api.example.com/posts");
  return res.json();
}

export async function getPost(id: string) {
  const posts = await getPosts();
  return posts.find((post) => post.id === id);
}
```

### Clear a Copy

<div className="stack">

| Write | When |
|---|---|
| `updateTag("posts")` | Someone just saved and must see their change now. It only works in Server Actions |
| `revalidateTag("posts", "max")` | A short delay is fine. Visitors see the old copy while it gets a new one |
| `revalidatePath("/posts")` | You want to refresh one page |

</div>

### Switch It On

New projects have this setting already. In an older one, add it:

```ts
// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
```

With it on, every piece of loaded data needs either `"use cache"` or a `<Suspense>` around it. If it has neither, **the build stops with an error**.

<details>
<summary>Older Projects Without That Setting</summary>

| Version | What `fetch` does |
|---|---|
| 14 | Keeps a copy, unless you say no |
| 15, and 16 without the setting | Doesn't keep a copy, unless you ask |

You ask on each request:

```ts
await fetch(url, { next: { revalidate: 3600 } });  // for an hour
await fetch(url, { next: { tags: ["posts"] } });  // label it
```

</details>

## 5. Saving Data: Server Actions

<div className="lead">

A Server Action is a function that runs on the server, but you can hand it straight to a form.

</div>

```ts
// app/actions.ts
"use server";

import { updateTag } from "next/cache";
import { savePost } from "@/lib/db";

export async function addPost(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;
  await savePost(title);
  updateTag("posts");          // so the new one shows up
}
```

```tsx
// app/posts/new/page.tsx
import { addPost } from "@/app/actions";

export default function NewPost() {
  return (
    <form action={addPost}>
      <input name="title" required />
      <button>Add</button>
    </form>
  );
}
```

:::caution Anyone Can Call It
A Server Action is a public address, even if you never show the form. Check who's asking and what they sent, every time.
:::

| You want to | Use |
|---|---|
| Show errors or "Saving..." | React's `useActionState`, in a client component |
| Send people to another page afterwards | `redirect("/posts")` |

### An Address for Other Apps

When something other than your own pages needs the data, write a route:

```ts
// app/api/posts/route.ts
import { getPosts } from "@/lib/data";

export async function GET() {
  return Response.json(await getPosts());
}

export async function POST(request: Request) {
  const body = await request.json();
  return Response.json({ received: body }, { status: 201 });
}
```

## 6. Links, Images and Fonts

<div className="lead">

Use `Link` and `Image` in place of `<a>` and `<img>`, because they load faster and stop the page from jumping.

</div>

```tsx
// app/page.tsx
import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <>
      <Link href="/blog/hello">Read it</Link>
      <Image
        src="/hero.png"
        alt="Mountains at dawn"
        width={800}
        height={400}
        preload
      />
    </>
  );
}
```

<div className="stack">

| For | Use | Good to know |
|---|---|---|
| Links inside your site | `Link` | It gets the next page ready early. Use `<a>` for other sites |
| Pictures | `Image` | Add `preload` to the big one at the top (it was called `priority`) |
| Pictures from other sites | `Image` | Allow the site first, in `next.config.ts` under `images.remotePatterns` |
| Fonts | `next/font` | It stores them with your site, so the wrong font never flashes |
| Moving by code, in the browser | `useRouter` | It comes from `next/navigation` |
| Moving by code, on the server | `redirect()` | It also comes from `next/navigation` |

</div>

## 7. Titles and Sharing

<div className="lead">

Export a `metadata` object from a page, and Next.js writes the title, the description and the sharing picture for you.

</div>

```tsx
// app/about/page.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description: "Shown in search results.",
  openGraph: { images: ["/og.png"] },  // when someone shares it
};

export default function About() {
  return <h1>About</h1>;
}
```

- **For sharing pictures,** also set `metadataBase: new URL("https://your-site.com")` in the root layout, so the link is complete.
- **If the title depends on data,** export an `async function generateMetadata({ params })` instead.
- **For search engines,** add `app/sitemap.ts` and `app/robots.ts`.

## 8. Secrets and Settings

<div className="lead">

Settings go in `.env.local`. They stay on the server unless the name starts with `NEXT_PUBLIC_`.

</div>

```bash
# .env.local   (never commit this file)
DATABASE_URL=postgres://...                   # server only
NEXT_PUBLIC_API_URL=https://api.example.com   # anyone can see it
```

`NEXT_PUBLIC_` values are copied into the browser code when you build, so changing one means building again. When the same name is in several files, `.env.local` beats `.env`.

## 9. When It Breaks

<div className="lead">

Look for the words from your error message, or for what you see on the screen.

</div>

<Choose
  caption="Match the message."
  rows={[
    { when: "\"...needs useState\"", pick: "Add \"use client\" to the top of that file" },
    { when: "\"Encountered uncached or runtime data\"", pick: "Add \"use cache\", or wrap that part in <Suspense>" },
    { when: "\"Hydration failed\"", pick: "Server and browser drew different things", why: "Often dates, Math.random or window" },
    { when: "params.slug is undefined", pick: "await params", why: "The same goes for searchParams and cookies()" },
    { when: "Saved, but the page looks old", pick: "Call updateTag or revalidatePath" },
    { when: "A setting is undefined in the browser", pick: "It needs NEXT_PUBLIC_ and a new build" },
    { when: "An outside image won't load", pick: "Add the site to images.remotePatterns" },
  ]}
/>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "Which file makes the page /shop/cart?", answer: "app/shop/cart/page.tsx" },
    { ask: "When do you need \"use client\"?", answer: "For clicks, state, effects and browser things like localStorage." },
    { ask: "Why put <Suspense> around a slow part?", answer: "The rest of the page shows right away, and the slow part arrives later." },
    { ask: "Is data cached by default in Next.js 16?", answer: "No, you have to ask for it with \"use cache\"." },
    { ask: "Why check the user inside a Server Action?", answer: "A Server Action is a public address, so anyone can call it, even without your form." },
  ]}
/>

## Extra Details

<details>
<summary>Starting a Project</summary>

```bash
npx create-next-app@latest my-app
cd my-app
npm run dev      # http://localhost:3000
npm run build    # make the real version
npm run start    # try the real version
```

The recommended answers give you TypeScript, Tailwind, ESLint and the new caching.

</details>

<details>
<summary>Going Live</summary>

**On Vercel:** push to GitHub, import the project at vercel.com/new, and add your settings there. Pushing to `main` updates the live site, and every other branch gets its own preview address.

**Somewhere else:** in `next.config.ts`, `output: "standalone"` makes a small server you can run anywhere. `output: "export"` makes plain files with no server, so Server Actions won't work.

</details>

<details>
<summary>Proxy: Code That Runs Before a Page</summary>

Good for quick redirects. It was called **middleware** before version 16. The file goes next to the `app/` folder, not inside it.

```ts
// proxy.ts
import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  if (!request.cookies.has("session")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/dashboard/:path*"] };
```

This only checks that a cookie exists. Still check who it is wherever you load or save data.

</details>

**Go deeper:** [Next.js docs](https://nextjs.org/docs/app), the free [official course](https://nextjs.org/learn), [caching](https://nextjs.org/docs/app/getting-started/caching) and [upgrading to 16](https://nextjs.org/docs/app/guides/upgrading/version-16).
