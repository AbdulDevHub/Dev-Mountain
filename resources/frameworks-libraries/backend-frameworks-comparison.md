---
id: backend-frameworks-comparison
title: Backend Frameworks Comparison
sidebar_label: Backend Frameworks Comparison
description: "Which backend do I reach for? Express, Fastify, Hono, NestJS, Django, FastAPI, Flask, Laravel, Rails and Go compared in plain words."
tags: [backend, frameworks, go, nodejs, python, php, ruby, notes]
---

import { Choose, Compare } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

A backend framework is a kit for building the server side of an app. **Pick the language first,** because that usually leaves only two or three choices.

<Compare
  caption="Almost every framework is one of these two."
  items={[
    { level: "ok", title: "A small toolbox", text: "Express, Fastify, Hono\nFlask, FastAPI\nGo", note: "Quick to start. You choose the rest" },
    { level: "ok", title: "A furnished house", text: "Django\nLaravel\nRails\nNestJS (structure only)", note: "Lots included. You follow its way" },
  ]}
/>

## If You Only Remember Five Things

1. **Use the language your team already knows.**
2. **For a whole website with pages and logins,** use Laravel, Rails or Django. Only Django has an admin page built in.
3. **For anything with AI or data,** use FastAPI.
4. **For JavaScript everywhere,** use Hono or Express for something small, and NestJS for something big.
5. **Speed is rarely the problem,** because the database is usually the slow part.

## 1. Which One for This Project?

<div className="lead">

Go down the list and stop at the first line that fits.

</div>

<Choose
  caption="From the most certain answer to the most open one."
  rows={[
    { when: "Your team knows one well", pick: "Use that one" },
    { when: "AI, data or machine learning", pick: [{ name: "FastAPI", to: "https://fastapi.tiangolo.com/" }], why: "Python has all the tools" },
    { when: "A full site: pages, logins, database", pick: [{ name: "Django", to: "https://www.djangoproject.com/" }, { name: "Laravel", to: "https://laravel.com/" }, { name: "Rails", to: "https://rubyonrails.org/" }], why: "Pick by language: Python, PHP or Ruby" },
    { when: "Huge traffic, or cheap servers", pick: [{ name: "Go", to: "https://go.dev/" }] },
    { when: "A big TypeScript app with many people", pick: [{ name: "NestJS", to: "/resources/frameworks-libraries/nestjs" }] },
    { when: "Runs on Cloudflare or another edge network", pick: [{ name: "Hono", to: "https://hono.dev/" }], why: "Tiny, and starts fast" },
    { when: "A small TypeScript API", pick: [{ name: "Hono", to: "https://hono.dev/" }, { name: "Fastify", to: "https://fastify.dev/" }] },
    { when: "Learning how servers work", pick: [{ name: "Express", to: "https://expressjs.com/" }, { name: "Flask", to: "https://flask.palletsprojects.com/" }], why: "Little is hidden, and there are many tutorials" },
  ]}
/>

**Already using Next.js?** It can hold your server code too, so you may not need any of these. See [Next.js](./nextjs.md).

## 2. Each One in a Sentence

<div className="lead">

The small ones let you choose everything yourself, and the big ones have already chosen for you.

</div>

<div className="stack">

| Name | Language | In plain words | The catch |
|---|---|---|---|
| **Express** | JavaScript | The classic. Very little to learn | No structure, so big projects get messy |
| **Fastify** | JavaScript | Like Express, but faster, and it checks your data | Fewer add-ons |
| **Hono** | TypeScript | Tiny, and runs almost anywhere | Younger, so fewer add-ons |
| **[NestJS](./nestjs.md)** | TypeScript | A set place for everything | More to learn, and too much for small things |
| **FastAPI** | Python | Checks your data and writes its own docs page | You add the database and logins yourself |
| **Flask** | Python | Python's Express | You add everything yourself |
| **Django** | Python | Logins, database and admin page included | Heavy for a small API |
| **Laravel** | PHP | Everything for a business website, and pleasant to write | You follow its way of doing things |
| **Rails** | Ruby | The one that started "follow our naming and it just works" | The magic is confusing at first, and fewer people know Ruby |
| **Go** | Go | Fast, and you ship one file | More typing for everyday things |

</div>

### The Same Address in Three of Them

All three answer `/hello` with a small piece of JSON.

<Compare
  caption="The idea never changes: an address, and what to send back."
  items={[
    { level: "ok", title: "Express", text: "app.get(\"/hello\",\n  (req, res) => {\n    res.json({ hi: \"there\" });\n  });" },
    { level: "ok", title: "FastAPI", text: "@app.get(\"/hello\")\ndef hello():\n    return {\"hi\": \"there\"}" },
    { level: "ok", title: "Laravel", text: "Route::get('/hello',\n  fn () => [\n    'hi' => 'there'\n  ]);" },
  ]}
/>

## 3. The Close Calls

<div className="lead">

When two look alike, one question usually settles it.

</div>

<Choose
  caption="The ones that are easy to mix up."
  rows={[
    { when: "Express or NestJS?", pick: "How many people?", why: "Alone or a small app: Express. A team for years: NestJS" },
    { when: "Express or Hono?", pick: "New project: Hono", why: "Better TypeScript. Express has more tutorials" },
    { when: "Flask or FastAPI?", pick: "An API: FastAPI", why: "Flask suits small sites and learning" },
    { when: "Django or FastAPI?", pick: "Need an admin page? Django", why: "Only an API? FastAPI" },
    { when: "Laravel, Rails or Django?", pick: "Whichever language you like", why: "They solve the same problem" },
  ]}
/>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What do you choose before the framework?", answer: "The language, because it leaves only two or three choices." },
    { ask: "You need an API around an AI model. Which one?", answer: "FastAPI, because Python has all the AI tools." },
    { ask: "Which three are made for a whole website, not just an API?", answer: "Django, Laravel and Rails." },
    { ask: "Ten people, one TypeScript server, many years. Which one?", answer: "NestJS, because everything has a set place, so ten people can find their way around." },
    { ask: "Your site is slow. Should you switch framework?", answer: "Probably not. Look at the database first." },
  ]}
/>

## Extra Details

<details>
<summary>Words You'll Hear</summary>

- **ORM:** lets you use the database through objects instead of writing SQL.
- **Middleware:** code that runs on every request, such as a login check.
- **Edge:** your code runs in many places around the world, close to visitors.
- **Serverless:** the server only runs when someone asks. You pay for use.
- **Cold start:** the short wait while a sleeping server wakes up. Small frameworks wake faster.
- **CRUD:** create, read, update, delete. Most apps are mainly this.

</details>

<details>
<summary>More About Go</summary>

Go is a language, not a framework. Its own `net/http` can already run a server, and Gin, Echo, Chi or Fiber add nicer routes.

- **Good:** little memory, many visitors at once, and one file to copy to the server.
- **Less good:** you'll write `if err != nil` a lot, and there's no ready-made admin page.

</details>

<details>
<summary>The Usual Partners</summary>

| Framework | Database tool | Checking data |
|---|---|---|
| Express, Hono, Fastify | Prisma or Drizzle | Zod (Fastify also has its own) |
| NestJS | TypeORM or Prisma | class-validator or Zod |
| FastAPI | SQLAlchemy or SQLModel | Pydantic, included |
| Django | Its own | Its own forms, or Django REST Framework |
| Laravel | Eloquent, included | Included |
| Rails | Active Record, included | Included |

</details>

**See also:** [Frontend Frameworks Comparison](./frontend-frameworks-comparison.md), [NestJS](./nestjs.md) and [Firebase](./firebase.md), if you'd rather not run a server at all.
