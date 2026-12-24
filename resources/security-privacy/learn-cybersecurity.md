---
id: learn-cybersecurity
title: Learn Cybersecurity
sidebar_label: Learn Cybersecurity
description: Web security in plain words - the attacks to know, how logging in works, what OAuth does, and the checks to run before you ship.
tags: [cybersecurity, security, owasp, stride, auth, web-security]
---

import { Choose, Compare, Flow } from "@site/src/components/Diagrams"
import { InjectionFilm } from "@site/src/components/CodeFilms"
import QuickCheck from "@site/src/components/QuickCheck"

Security is like locking up a shop. You check every door, not just the front one, and you do it while you're building, not after a break-in.

<Flow
  steps={[
    { title: "Browser", note: "Anyone can change what it sends" },
    { title: "Your server", note: "Check everything here" },
    { title: "Database", note: "Only your server talks to it" },
  ]}
  caption="The line to remember: never trust what comes from the browser"
/>

## If You Only Remember Five Things

1. **Check permissions on the server, every time.** Hiding a button isn't security.
2. **Treat everything people type as text**, never as code.
3. **Don't build your own login or encryption.** Use a well-known one.
4. **Keep secrets out of your code**, and keep your packages up to date.
5. **Before you ship, ask "how would I break this?"**

## 1. The Two Classic Attacks

<div className="lead">

Both work the same way: something a visitor typed gets treated as code instead of text.

</div>

### SQL Injection

Someone types a bit of database command into a form, and your app runs it.

<InjectionFilm />

```js
// Dangerous: what they typed becomes part of the command
db.execute(`SELECT * FROM users WHERE email = '${email}'`)

// Safe: the ? is a placeholder, so it stays plain text
db.execute("SELECT * FROM users WHERE email = ?", [email])
```

Check that what people type looks right too, such as a real email or a sensible number. [Zod](https://zod.dev/) is good for this in JavaScript.

Also give your app's database login only the access it needs, so a mistake does less damage.

### Cross-Site Scripting (XSS)

Someone leaves a comment with code in it, and it runs in the browser of everyone who reads it.

```js
element.innerHTML = comment // Dangerous: runs as part of the page
element.textContent = comment // Safe: shown as text
```

- **React does the safe thing by default**, unless you use `dangerouslySetInnerHTML`.
- **A `Content-Security-Policy` header** is a second lock. It says which scripts may run.

## 2. Six Questions to Ask

<div className="lead">

Run a new feature past these six before you build it. The first letters spell **STRIDE**.

</div>

<div className="stack">

| | Could someone... | For example |
| --- | --- | --- |
| **S**poofing | Pretend to be someone else? | They steal a login cookie |
| **T**ampering | Change something they shouldn't? | They edit the price before paying |
| **R**epudiation | Do something, then deny it? | There's no record of who deleted it |
| **I**nformation disclosure | See private data? | An error message shows your file names |
| **D**enial of service | Stop it working for everyone? | They flood the login page |
| **E**levation of privilege | Get powers they shouldn't have? | A normal user opens an admin page |

</div>

## 3. What Goes Wrong Most

<div className="lead">

The most common problem is also the simplest: people reach things that aren't theirs, because the server didn't check.

</div>

The [OWASP Top 10](https://owasp.org/Top10/2025/) is a well-known list of the biggest risks for web apps. This is the 2025 one:

<div className="stack">

| | Risk | In plain words | What to do |
| --- | --- | --- | --- |
| 1 | Broken access control | People reach things that aren't theirs. Or they trick your server into opening a private address (**SSRF**) | Check permissions on the server, and limit which addresses it may open |
| 2 | Security misconfiguration | Default passwords, open admin pages | Change defaults, hide detailed errors |
| 3 | Software supply chain failures | A package you use is bad or hacked | Use few packages, update them, run `npm audit` |
| 4 | Cryptographic failures | Private data isn't scrambled | Use HTTPS, encrypt private data you store, and hash passwords with Argon2 or bcrypt |
| 5 | Injection | Typed text runs as code | Placeholders, as above |
| 6 | Insecure design | Nobody asked what could go wrong | Ask the six questions early |
| 7 | Authentication failures | Logging in is weak | Two-step login, and limit wrong guesses |
| 8 | Integrity failures | You trust an update without checking it | Only take code from places you can verify |
| 9 | Logging and alerting failures | Nobody notices a break-in | Record important events, and get alerts |
| 10 | Mishandled errors | When something fails, it lets people in | When in doubt, say no |

</div>

## 4. How a Website Remembers You

<div className="lead">

After you log in, the site gives your browser something to show on each visit. It's either a ticket the server looks up, or a signed note the server can read.

</div>

<Compare
  items={[
    { title: "Session", text: "A coat check ticket", note: "It's just a number. The server keeps the coat, and can cancel the ticket any time", level: "good" },
    { title: "JWT", text: "A signed wristband", note: "Your details are written on it. Quick to check, but hard to take back", level: "ok" },
  ]}
  caption="Two ways to stay logged in"
/>

<Choose
  rows={[
    { when: "A normal website", pick: "Session cookie", why: "The browser sends it by itself" },
    { when: "A phone app, or an API", pick: "A token", why: "Your app adds it to each request" },
    { when: "Many servers that can't share a list", pick: "JWT, kept short", why: "Each server can check it alone" },
    { when: "I don't want to handle passwords", pick: "Sign in with Google or GitHub" },
  ]}
  caption="Which one should I use?"
/>

- **Anyone can read a JWT.** It's signed, not hidden, so don't put secrets in it.
- **A stolen JWT works until it runs out**, so make it last minutes, not months.
- **Lock down login cookies** with `HttpOnly`, `Secure` and `SameSite=Lax`.

<details>
<summary>All Four Ways, Side by Side</summary>

<div className="stack">

| Way | Who knows who you are | Good | Bad |
| --- | --- | --- | --- |
| **Session** | The server | You can log someone out at once | All your servers must share the list |
| **Opaque token** (random text) | The server | The same, and it suits apps and APIs | A lookup each time |
| **JWT** | The token itself | No lookup | Hard to cancel early |
| **OAuth or OpenID Connect** | Google, GitHub and so on | They handle the password | More steps, and you depend on them |

</div>

A session is sent in the `Cookie` header. A token usually goes in the `Authorization` header.

</details>

## 5. "Sign in With Google"

<div className="lead">

This uses **OAuth**. It's like a hotel key card: the front desk gives an app a card that opens some doors, and you never hand over your master key.

</div>

<Flow
  steps={[
    { title: "Your app sends you to Google", note: "And says what it wants to see" },
    { title: "You say yes", note: "Google sees your password. The app doesn't" },
    { title: "Google sends back a code", note: "It works once, for a short time" },
    { title: "Your server swaps the code for a token" },
    { title: "The app uses the token", note: "Only for what you agreed to" },
  ]}
  caption="How it works, called the authorization code flow"
/>

- **OAuth is about permission:** what may this app do?
- **OpenID Connect adds identity:** who is this? It's a small layer on top, and Google's sign-in button uses it.
- **GitHub is different.** Its sign-in is plain OAuth, so your server uses the token to ask GitHub who the person is.
- **Ask for as little as you can.** Each permission is called a **scope**.

<details>
<summary>The Words You'll Meet</summary>

<div className="stack">

| Word | In plain words |
| --- | --- |
| **Resource owner** | You |
| **Client** | The app that wants access |
| **Authorization server** | The one that asks you and hands out tokens, such as Google |
| **Resource server** | Where your data is, such as Google Drive |
| **Access token** | The key card. Lasts a short time |
| **Refresh token** | Gets a new key card without asking you again. Guard it well |
| **ID token** | Says who you are. Comes from OpenID Connect |
| **Client secret** | The app's own password. Only for servers |
| **PKCE** (say "pixy") | Proves that the app that started is the one that finished. Use it for every app |

</div>

**Why the swap in step 4?** Someone could see the code in the browser's address bar. Without the client secret or PKCE, it's no use to them.

**A common mistake** is accepting any access token as proof of who someone is, because it may have been made for another app. Use the ID token if there is one.

</details>

## 6. When Someone Floods Your Site

<div className="lead">

A **denial-of-service** attack sends so much traffic that real visitors can't get in. When it comes from many computers at once, it's called **DDoS**.

</div>

<Choose
  rows={[
    { when: "One visitor asks too often", pick: "Rate limiting", why: "For example, 5 login tries a minute" },
    { when: "Thousands of computers at once", pick: "A service in front, such as Cloudflare", why: "It soaks up the flood before it reaches you" },
    { when: "One slow page ties everything up", pick: "Time limits and size limits", why: "Sometimes your own code is the problem" },
    { when: "One server goes down", pick: "Have more than one" },
  ]}
  caption="What helps?"
/>

In Node.js, [express-rate-limit](https://www.npmjs.com/package/express-rate-limit) adds rate limiting in a few lines.

<details>
<summary>The Full List of Defences</summary>

- **Redundancy:** more than one server, in more than one place
- **Rate limiting:** how much, and how fast
- **Filtering:** what gets in, from whom and from where
- **Hardening:** turn off what you don't use
- **Patching:** keep software up to date
- **Monitoring:** know what normal looks like, so you spot what isn't
- **Incident response:** decide now what you'll do when it happens. Tools that do this for you are called SOAR

</details>

## Before You Ship

<div className="lead">

If you can't answer one of these, check it before anyone else does.

</div>

- [ ] Can a logged-out person, or a different user, open this address directly?
- [ ] Does anything people type end up in a query, or in the page as HTML?
- [ ] Are there any keys or passwords in the code?
- [ ] Do error messages give away too much?
- [ ] Is there a limit on login tries?

## Quick Check

<QuickCheck
  questions={[
    { ask: "You hide the Delete button from normal users. Is that enough?", answer: "No. They can still send the request. The server has to check." },
    { ask: "What stops SQL injection?", answer: "Placeholders. What people type is sent separately, so it can't become part of the command." },
    { ask: "You need to log someone out right now. Session or JWT?", answer: "Session. The server can cancel it. A JWT keeps working until it runs out." },
    { ask: "OAuth or OpenID Connect: which one says who you are?", answer: "OpenID Connect. OAuth on its own only gives permission." },
    { ask: "What does STRIDE help you do?", answer: "Think of what could go wrong before you build it." },
  ]}
/>

**Go deeper:** the [OWASP cheat sheets](https://cheatsheetseries.owasp.org/) have short advice for each topic, and PortSwigger's [Web Security Academy](https://portswigger.net/web-security) has free practice labs. Most of them use **Burp Suite**, a tool that sits between your browser and a site, so you can read a request, change it and send it again.

**Watch it explained** (freeCodeCamp.org):

- [How Ethical Hackers Actually Break Into Systems](https://www.youtube.com/watch?v=cqfl38Ip1ho): a practice machine from the first scan to getting in. The lab starts at 1:05:32.
- [Full Ethical Hacking Course](https://www.youtube.com/watch?v=3Kq1MIfTWCE): from 2019 and much longer. It builds a Windows company network, attacks it, and then fixes it.
