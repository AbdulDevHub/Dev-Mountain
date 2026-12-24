---
id: nginx
title: NGINX
sidebar_label: NGINX
sidebar_position: 1
description: NGINX in plain words - put a website or app online, add HTTPS, see which rule answers a request, and fix the usual errors.
tags: [nginx, web-server, reverse-proxy, devops, infrastructure]
---

import { Choose, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

NGINX (say "engine X") is the receptionist for your server. Every visitor goes to it first. It hands out simple things itself, such as pictures and pages, and passes the rest to your app.

<Flow
  steps={[
    { title: "Visitor", note: "Asks for example.com" },
    { title: "NGINX", note: "Handles HTTPS, and sends files itself" },
    { title: "Your app", note: "Only gets what needs thinking about" },
  ]}
  caption="Standing in front of an app like this is called a reverse proxy"
/>

## If You Only Remember Four Things

1. **A `server` block is one website**, and a `location` is a rule for part of it.
2. **Always run `sudo nginx -t` first.** It finds mistakes before your visitors do.
3. **Then `sudo systemctl reload nginx`.** Nobody gets cut off.
4. **When something breaks, read the log:** `/var/log/nginx/error.log`.

## 1. Install It

<div className="lead">

Install it, open your server's address, and it already works.

</div>

On Ubuntu or Debian:

```bash
sudo apt update && sudo apt install nginx
```

Open your server's address in a browser. You should see "Welcome to nginx!"

<div className="stack">

| Where | What's there |
| --- | --- |
| `/etc/nginx/nginx.conf` | The main settings. You rarely touch it |
| `/etc/nginx/sites-available/` | One file for each website |
| `/etc/nginx/sites-enabled/` | Links to the ones that are switched on |
| `/var/log/nginx/` | Logs: `access.log` and `error.log` |

</div>

Fedora and Red Hat use just one folder, `/etc/nginx/conf.d/`.

## 2. Put a Website Online

<div className="lead">

Write one file for your website, switch it on with a link, then reload.

</div>

```nginx title="/etc/nginx/sites-available/example.com"
server {
    listen 80;
    server_name example.com www.example.com;
    root /var/www/example.com;

    location / {
        try_files $uri $uri/ =404;
    }
}
```

| Line | In plain words |
| --- | --- |
| `listen` | Which door to wait at. 80 is HTTP and 443 is HTTPS |
| `server_name` | Which website this is for |
| `root` | The folder with your files |
| `try_files` | Look for the file, then a folder, then say "not found" |

**For a React or Vue app**, change `=404` to `/index.html`, so refreshing a page works.

Switch it on:

```bash
sudo ln -s /etc/nginx/sites-available/example.com /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 3. Put an App Online

<div className="lead">

`proxy_pass` hands each visitor to your app, which runs on the same server. Here it's on port 3000.

</div>

```nginx
server {
    listen 80;
    server_name app.example.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

The `proxy_set_header` lines tell your app who's really visiting. Without them, every visitor seems to be NGINX.

<details>
<summary>The Slash That Trips Everyone Up</summary>

A `/` at the end of `proxy_pass` removes the part that matched:

| `location /api/` with | A visit to `/api/users` reaches your app as |
| --- | --- |
| `proxy_pass http://127.0.0.1:3000;` | `/api/users` |
| `proxy_pass http://127.0.0.1:3000/;` | `/users` |

</details>

<details>
<summary>WebSockets (Live Chat and Similar)</summary>

Add these inside the `location`:

```nginx
proxy_http_version 1.1;
proxy_set_header Upgrade $http_upgrade;
proxy_set_header Connection "upgrade";
```

</details>

## 4. Add HTTPS

<div className="lead">

Certbot gets a free certificate, changes your file for you and renews it by itself.

</div>

Your domain has to point at the server already.

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d example.com -d www.example.com
sudo certbot renew --dry-run      # check that renewing will work
```

## 5. Which Rule Answers?

<div className="lead">

NGINX picks the best match, not the first one, so the order in the file mostly doesn't matter.

</div>

<div className="stack">

| Written as | Means | Who wins |
| --- | --- | --- |
| `= /health` | Exactly this | First |
| `^~ /downloads/` | Starts with this, and skip the patterns | Second, if it's the longest start that fits |
| `~ pattern` or `~* pattern` | Fits a pattern. `~*` ignores capitals | Third. The first in the file that fits |
| `/api/` | Starts with this | Last. The longest one wins |

</div>

Say a site has rules for `/`, `/api/`, `= /health`, `^~ /downloads/` and pictures, `~* \.(png|jpg)$`. This is who answers:

<div className="stack">

| A visit to | Is answered by | Because |
| --- | --- | --- |
| `/about` | `/` | Nothing longer fits |
| `/api/users` | `/api/` | It's the longest start that fits |
| `/api/logo.png` | `~* \.(png\|jpg)$` | A pattern beats an ordinary start |
| `/downloads/cat.png` | `^~ /downloads/` | `^~` says to skip the patterns |
| `/health` | `= /health` | It matches exactly |

</div>

## 6. When It Breaks

<div className="lead">

Run `sudo nginx -t`, then read the error log. One of them nearly always has the answer.

</div>

<Choose
  rows={[
    { when: "My change did nothing", pick: "sudo nginx -t", why: "With a mistake in the file, NGINX keeps the old settings" },
    { when: "502 Bad Gateway", pick: "Is your app running?", why: "NGINX is fine, but nobody answers at proxy_pass" },
    { when: "504 Gateway Timeout", pick: "Your app is too slow" },
    { when: "413 Request Entity Too Large", pick: "client_max_body_size 20M;", why: "The normal limit for uploads is 1 MB" },
    { when: "403 Forbidden", pick: "Check the folder", why: "NGINX can't read it, or there's no index.html" },
    { when: "404, but the file is there", pick: "Check root", why: "NGINX adds the whole address to the end of it" },
    { when: "The wrong website shows up", pick: "Check server_name", why: "With no match, NGINX uses the one marked default_server, or else the first" },
  ]}
  caption="What do you see?"
/>

Watch the errors as they happen:

```bash
sudo tail -f /var/log/nginx/error.log
```

`sudo nginx -T` shows all your settings, from every file, in one go.

<details>
<summary>Root or Alias?</summary>

Say a visitor asks for `/images/cat.png`, and the rule is `location /images/`:

| Setting | NGINX looks for |
| --- | --- |
| `root /data;` | `/data/images/cat.png` |
| `alias /data/;` | `/data/cat.png` |

`root` adds the whole address. `alias` swaps out the part that matched.

</details>

## 7. Extras for Later

<div className="lead">

You won't need these on day one. Open one when the problem comes up.

</div>

<details>
<summary>Share Visitors Between Several Servers</summary>

```nginx
upstream my_app {
    least_conn;                    # send to the least busy one
    server 10.0.0.1:3000;
    server 10.0.0.2:3000;
    server 10.0.0.3:3000 backup;   # only if the others are down
}

server {
    listen 80;
    location / {
        proxy_pass http://my_app;
    }
}
```

Without `least_conn`, they take turns. `ip_hash` keeps each visitor on the same server, but it doesn't work together with `backup`.

</details>

<details>
<summary>Slow Down Too Many Requests</summary>

Good for login pages. The first line goes outside `server`:

```nginx
limit_req_zone $binary_remote_addr zone=login:10m rate=5r/s;

server {
    listen 80;
    location /login {
        limit_req zone=login burst=10 nodelay;
        proxy_pass http://127.0.0.1:3000;
    }
}
```

Each visitor gets 5 requests a second, with room for 10 extra. Past that they get an error: 503, or 429 if you add `limit_req_status 429;`.

</details>

<details>
<summary>Make It Faster</summary>

**Let browsers keep files**, so they don't download them again. Only do this if the file names change with each version, as Vite's do:

```nginx
location /assets/ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

**Squash text before sending it.** Put this inside `server`:

```nginx
gzip on;
gzip_types text/css application/javascript application/json image/svg+xml;
```

**Keep a copy of your app's answers.** The first line goes outside `server`:

```nginx
proxy_cache_path /var/cache/nginx keys_zone=my_cache:10m max_size=1g;

server {
    listen 80;
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_cache my_cache;
        proxy_cache_valid 200 10m;
        add_header X-Cache-Status $upstream_cache_status;  # HIT or MISS
    }
}
```

Don't do this for pages that differ for each person, or someone could see another person's page.

</details>

<details>
<summary>Safer Headers</summary>

```nginx
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "SAMEORIGIN" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
```

**A trap:** if a `location` has its own `add_header`, it loses all the ones from `server`. Repeat them there.

Once HTTPS has worked for a while, you can add `Strict-Transport-Security`. Browsers then refuse plain HTTP, and it's hard to undo.

</details>

<details>
<summary>How It Handles So Many Visitors</summary>

Older servers gave each visitor their own worker, who then waited around. NGINX has a few **worker processes**, usually one for each processor core. Each one looks after thousands of visitors, and moves on whenever one is waiting.

It's one waiter serving many tables, instead of one waiter for each.

</details>

## Quick Check

<QuickCheck
  questions={[
    { ask: "What do you run after every change?", answer: "sudo nginx -t to check it, then sudo systemctl reload nginx." },
    { ask: "Visitors see 502 Bad Gateway. Where do you look?", answer: "At your app. NGINX is working, but the app isn't answering." },
    { ask: "You have rules for /api/ and for pictures (~* \\.png$). Which one answers /api/logo.png?", answer: "The picture rule. A pattern beats an ordinary start, unless the start has ^~." },
    { ask: "A React app works until you refresh /about. What's the fix?", answer: "try_files $uri $uri/ /index.html, so the app gets to handle the address." },
  ]}
/>

**Starting from an empty server?** [Your Own Server](./your-own-server.md) goes from renting it to deploying with a push.

**Go deeper:** the [beginner's guide](https://nginx.org/en/docs/beginners_guide.html), the [docs](https://nginx.org/en/docs/) and Mozilla's [HTTPS settings maker](https://ssl-config.mozilla.org/).
