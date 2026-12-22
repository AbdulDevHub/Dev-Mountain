---
title: Next.js
sidebar_label: Next.js
description: Next.js App Router cheatsheet covering routing, Server and Client Components, caching, Server Actions, metadata, middleware and Vercel deploys.
tags: [nextjs, react, frontend, fullstack, cheatsheet]
---

Next.js is a React framework that adds routing, server rendering, data fetching and deployment tooling. This page covers the **App Router** (the `app/` folder) as of Next.js 15 and 16.

:::tip Related
Learn the basics first in [React](./react.md). Next.js builds on components, props, state and hooks.
:::

## Project Setup

```bash
npx create-next-app@latest my-app
cd my-app
npm run dev      # http://localhost:3000
npm run build    # production build
npm run start    # serve the build
```

The installer asks about TypeScript, ESLint, Tailwind, the `src/` folder, the App Router and the import alias (`@/*`). Say yes to the App Router.

### Typical Layout

```text
my-app/
  app/
    layout.tsx        # root layout (required)
    page.tsx          # the "/" route
    globals.css
  public/             # static files served from "/"
  next.config.ts
  .env.local
```

## File-Based Routing

A folder inside `app/` is a URL segment. A route only becomes public when it has a `page.tsx` (or `route.ts`).

| File | What it does |
| --- | --- |
| `page.tsx` | The UI for a route |
| `layout.tsx` | Shared wrapper that persists across navigation |
| `template.tsx` | Like a layout, but remounts on every navigation |
| `loading.tsx` | Instant fallback while the route streams in (uses Suspense) |
| `error.tsx` | Error boundary for the segment (must be a Client Component) |
| `not-found.tsx` | UI for `notFound()` and unknown URLs |
| `route.ts` | API endpoint (route handler) |

### Pages and Layouts

```tsx
// app/layout.tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

// app/about/page.tsx  ->  /about
export default function About() {
  return <h1>About</h1>;
}
```

### Dynamic Routes

```tsx
// app/blog/[slug]/page.tsx  ->  /blog/hello-world
export default async function Post({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params; // params is a Promise since Next.js 15
  return <h1>{slug}</h1>;
}
```

- `[slug]`: one dynamic segment.
- `[...slug]`: catch-all (`/a/b/c`).
- `[[...slug]]`: optional catch-all (also matches the parent).
- `searchParams` is also a Promise in `page.tsx`.

### Route Groups and More

- `(marketing)/about/page.tsx`: parentheses group files without changing the URL. Use them to give sections their own layout.
- `_components/`: a leading underscore keeps a folder out of routing.
- `@modal/`: parallel routes. `(.)photo/`: intercepting routes.

### Route Handlers

```ts
// app/api/todos/route.ts
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ todos: [] });
}

export async function POST(request: Request) {
  const body = await request.json();
  return NextResponse.json({ ok: true, body }, { status: 201 });
}
```

A `route.ts` cannot sit in the same folder as a `page.tsx`.

## Server vs Client Components

Every component in `app/` is a **Server Component** by default. It runs on the server, ships no JavaScript to the browser and can be `async`.

| | Server Component | Client Component |
| --- | --- | --- |
| Directive | none | `"use client"` at the top |
| Can `await` data | Yes | No (use a hook or library) |
| `useState`, `useEffect`, event handlers | No | Yes |
| Browser APIs (`window`, `localStorage`) | No | Yes |
| Access secrets, DB, file system | Yes | No |

```tsx
"use client";

import { useState } from "react";

export function Counter() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>Clicked {n}</button>;
}
```

- Push `"use client"` as far down the tree as you can (leaf components like buttons and forms).
- A Server Component can import a Client Component, and pass Server Components to it as `children`.
- A Client Component cannot import a Server Component directly.
- Props from server to client must be serializable (no functions, class instances).

## Data Fetching

Fetch straight in an async Server Component. No `useEffect` needed.

```tsx
// app/posts/page.tsx
export default async function Posts() {
  const res = await fetch("https://api.example.com/posts");
  const posts: { id: number; title: string }[] = await res.json();
  return (
    <ul>
      {posts.map((p) => (
        <li key={p.id}>{p.title}</li>
      ))}
    </ul>
  );
}
```

You can also query a database or ORM directly in the component.

### Parallel Fetching

```tsx
const [user, posts] = await Promise.all([getUser(id), getPosts(id)]);
```

Awaiting one request after another creates a waterfall. Start independent requests together.

### Streaming

Wrap slow parts in `<Suspense>` so the rest of the page shows first.

```tsx
import { Suspense } from "react";

<Suspense fallback={<p>Loading...</p>}>
  <SlowComments />
</Suspense>
```

## Caching and Revalidation

Caching changed a lot between versions, so check which one you are on.

| Version | Default behavior |
| --- | --- |
| Next.js 14 | `fetch` results cached by default |
| Next.js 15 | `fetch` not cached by default; opt in per request |
| Next.js 16 | Opt-in caching with Cache Components (`"use cache"`) |

### Time and Tag Based Revalidation

```tsx
// refresh at most once an hour
await fetch(url, { next: { revalidate: 3600 } });

// tag it so you can invalidate on demand
await fetch(url, { next: { tags: ["posts"] } });
```

```ts
// app/actions.ts
"use server";
import { revalidatePath, revalidateTag } from "next/cache";

export async function refreshPosts() {
  revalidatePath("/posts");        // refresh one route
  revalidateTag("posts", "max");   // refresh everything with that tag
}
```

### Cache Components (Next.js 16)

Turn it on with `cacheComponents: true` in `next.config.ts`, then mark what to cache.

```tsx
import { cacheLife, cacheTag } from "next/cache";

export async function getPosts() {
  "use cache";
  cacheLife("hours");
  cacheTag("posts");
  return db.post.findMany();
}
```

- In a Server Action, `updateTag("posts")` expires the cache and refreshes right away (read-your-writes).
- `revalidateTag` in 16 expects a cache profile as a second argument, for example `revalidateTag("posts", "max")`.

## Server Actions

Async functions that run on the server and can be called from forms or event handlers.

```tsx
// app/actions.ts
"use server";

import { revalidatePath } from "next/cache";

export async function addTodo(formData: FormData) {
  const title = String(formData.get("title") ?? "");
  if (!title) return;
  await db.todo.create({ data: { title } });
  revalidatePath("/todos");
}
```

```tsx
// app/todos/page.tsx (Server Component)
import { addTodo } from "../actions";

export default function Todos() {
  return (
    <form action={addTodo}>
      <input name="title" />
      <button type="submit">Add</button>
    </form>
  );
}
```

- Add `"use server"` at the top of a file, or inside a single function.
- Validate input and check auth inside every action. Treat it like a public endpoint.
- Use `useActionState` (React) in a Client Component for pending state and returned errors.
- `redirect("/path")` from `next/navigation` ends the action and navigates.

## Metadata and SEO

```tsx
// static
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Site",
  description: "What the site is about.",
  openGraph: { title: "My Site", images: ["/og.png"] },
};
```

```tsx
// dynamic, per route
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  return { title: post.title, description: post.summary };
}
```

- Also add `app/sitemap.ts`, `app/robots.ts` and `opengraph-image.tsx` for search and sharing.
- Title template: `title: { template: "%s | My Site", default: "My Site" }` in the root layout.

## Image, Link and Font

```tsx
import Image from "next/image";
import Link from "next/link";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

<Image src="/hero.png" alt="Hero" width={800} height={400} priority />
<Link href="/blog/hello">Read post</Link>
<body className={inter.className}>...</body>
```

- `Image` resizes, lazy loads and avoids layout shift. Remote images need `images.remotePatterns` in `next.config.ts`.
- `Link` prefetches routes and navigates without a full reload. Use it instead of `<a>` for internal URLs.
- `next/font` self-hosts fonts at build time, so no layout shift and no extra request to Google.
- Navigation hooks (`useRouter`, `usePathname`, `useSearchParams`) come from `next/navigation` and need `"use client"`.

## Middleware (Proxy)

Code that runs before a request is completed: redirects, rewrites, auth checks, headers.

```ts
// middleware.ts (Next.js 15)   |   proxy.ts (Next.js 16, export function proxy)
import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  if (!request.cookies.get("session")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
```

- The file sits at the project root (or inside `src/`).
- In Next.js 16, `middleware.ts` is renamed `proxy.ts` and the function is named `proxy`.
- Keep it fast and light. Do not do heavy database work here.

## Environment Variables

```bash
# .env.local  (never commit this file)
DATABASE_URL=postgres://...
NEXT_PUBLIC_API_URL=https://api.example.com
```

- Without a prefix, a variable is server only (`process.env.DATABASE_URL`).
- `NEXT_PUBLIC_` variables are inlined into the browser bundle at build time. Never put secrets there.
- Load order, highest precedence first: `.env.development.local` or `.env.production.local`, then `.env.local`, then `.env.development` or `.env.production`, then `.env`.
- Changing a `NEXT_PUBLIC_` value needs a rebuild.

## Deploying to Vercel

1. Push the project to GitHub.
2. Import the repo at vercel.com/new. Next.js is detected automatically.
3. Add environment variables in Project Settings, then deploy.

- Every push to `main` deploys to production. Every other branch or PR gets a preview URL.
- CLI option: `npx vercel` for a preview, `npx vercel --prod` for production.
- Other hosts: `output: "standalone"` in `next.config.ts` builds a small Node server, or `output: "export"` makes a static site (no Server Actions or other dynamic server features; only `GET` route handlers work).

## Common Gotchas

- **Hooks in a Server Component**: "You're importing a component that needs useState". Add `"use client"` to that file.
- **`params` is a Promise** in 15 and above. `await` it, or you get a warning or error.
- **Hydration mismatch**: server and client HTML differ (dates, `Math.random`, `window` checks). Render those only after mount.
- **Static vs dynamic**: reading `cookies()`, `headers()` or `searchParams` makes a route render per request. These are async in 15 and above, so `await cookies()`.
- **Stale data after a mutation**: call `revalidatePath` or `revalidateTag` in the action.
- **`router.push` in a Server Component** does not work. Use `redirect()` there.
- **Env var is `undefined` in the browser**: it needs the `NEXT_PUBLIC_` prefix and a rebuild.
- **Fonts and images blocked**: add remote hosts to `images.remotePatterns`.
- **Layouts do not re-render** on navigation, so do not rely on them for per-page data.

### Learn More

- [Next.js Docs](https://nextjs.org/docs)
- [App Router Guide](https://nextjs.org/docs/app)
- [Learn Next.js (official course)](https://nextjs.org/learn)
- [Caching and Revalidating](https://nextjs.org/docs/app/getting-started/caching-and-revalidating)
- [Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [Deploying](https://nextjs.org/docs/app/getting-started/deploying)
- [Upgrading to Next.js 16](https://nextjs.org/docs/app/guides/upgrading/version-16)
