---
id: your-own-server
title: "Your Own Server: From Laptop to Live"
sidebar_label: Your Own Server
description: "Put an app on a rented Linux server: log in with a key, lock the doors, keep the app running, back it up, and deploy with a push."
tags: [devops, linux, deployment, ssh, security, github-actions]
---

import { Choose, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Renting a server is like renting an empty shop. You get the space and the keys, and everything else is yours to do: the locks, the staff, the sign and the insurance.

<Flow
  play
  caption="The order matters. Lock up before you open."
  steps={[
    { title: "Rent it", note: "A small Ubuntu server" },
    { title: "Lock it", note: "Keys only, and a firewall" },
    { title: "Run the app", note: "It restarts by itself" },
    { title: "Open the door", note: "NGINX and HTTPS" },
    { title: "Back it up", note: "Before you need it" },
    { title: "Deploy by push", note: "After you did it by hand once" },
  ]}
/>

**Do you need one?** Vercel, Netlify and Render do all of this for you. Get a server when you want full control, a fixed price, or something they can't run.

## If You Only Remember Six Things

1. **Log in with a key,** and turn passwords off.
2. **Keep one window logged in** while you change login or firewall settings. It's your way back.
3. **Only three doors are open:** 22 for you, and 80 and 443 for visitors.
4. **The app listens on `127.0.0.1`.** NGINX stands in front of it.
5. **systemd keeps it running,** also after a crash or a restart. It's the part of Linux that starts and watches programs.
6. **A backup you've never restored isn't a backup.**

## 1. Get In

<div className="lead">

Make a key on your laptop, give the server the public half, and never use the root account day to day.

</div>

**SSH** is how you type commands on a computer far away. On your laptop:

```bash
ssh-keygen -t ed25519            # makes the key, so give it a passphrase
cat ~/.ssh/id_ed25519.pub        # the public half
```

Paste the public half into the **SSH key** box when you rent the server. Then log in with the address you get:

```bash
ssh root@203.0.113.10
```

The `.pub` half is a padlock, and you can hand it to anyone. The other half is the key, and it never leaves your laptop.

On the server, update it and make your own account:

```bash
apt update && apt upgrade
adduser sara
usermod -aG sudo sara                          # sara may use sudo
rsync -a --chown=sara:sara ~/.ssh /home/sara   # the same key works for sara
```

**Now open a second window** and check that `ssh sara@203.0.113.10` works, and that `sudo whoami` answers `root`. Don't go on until it does.

<details>
<summary>Type Less</summary>

Put this on your laptop, and `ssh shop` is enough:

```text title="~/.ssh/config"
Host shop
  HostName 203.0.113.10
  User sara
  IdentityFile ~/.ssh/id_ed25519
```

</details>

## 2. Lock It

<div className="lead">

Turn off passwords and root logins, then close every door you don't use.

</div>

```text title="/etc/ssh/sshd_config.d/00-lock.conf"
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
```

```bash
sudo sshd -t                     # any mistakes in the file?
sudo systemctl restart ssh
sudo sshd -T | grep -E "permitrootlogin|passwordauth"   # both should say no
```

The name starts with `00` on purpose. SSH uses the **first** value it reads, and some companies add a file that turns passwords back on.

**Before you close this window,** open a new one and check that `ssh sara@203.0.113.10` still works.

Then the firewall. **Allow SSH first,** or you lock yourself out:

```bash
sudo ufw allow OpenSSH
sudo ufw allow 80,443/tcp        # for visitors, later
sudo ufw enable
sudo ufw status
```

Let security updates install themselves:

```bash
sudo apt install unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
```

<details>
<summary>Do I Need Fail2ban?</summary>

**Fail2ban** reads the log and blocks addresses that keep failing to log in. With passwords off, guessing can't work anyway, so it mostly keeps the log quiet. It's nice to have, and not the lock itself.

</details>

:::warning Docker Goes Around ufw
A port you publish with Docker (`-p 8000:8000`) is open to the internet, even if ufw says it's closed. Write `-p 127.0.0.1:8000:8000` instead.
:::

**Locked out?** Every company has a console in the browser that works without SSH.

## 3. Run the App

<div className="lead">

Use one account that copies the code in, and another that runs it. Then let systemd start it, watch it and restart it.

</div>

This example is a Python app. For Node, only the setup lines and `ExecStart` change.

```bash
sudo apt install python3-venv

# runs the app, and nobody can log in as it
sudo useradd --system --shell /usr/sbin/nologin shop

# copies the code in. No password, and no sudo
sudo adduser --disabled-password --gecos "" deploy
sudo install -d -o deploy -g deploy -m 700 /home/deploy/.ssh
sudo install -o deploy -g deploy -m 600 \
  ~/.ssh/authorized_keys /home/deploy/.ssh/authorized_keys

sudo install -d -o deploy -g deploy -m 755 /srv/shop
```

The app can read its own code but can't change it. So if someone breaks into the app, they can't leave something behind in the code.

From your laptop, copy the code over:

```bash
rsync -az --delete \
  --chmod=D755,F644 \
  --exclude .git --exclude .venv --exclude .env \
  ./ deploy@203.0.113.10:/srv/shop/
```

<details>
<summary>On Windows</summary>

`rsync` only runs inside [WSL](../tools-workflow/wsl-dev-setup.md), and WSL has its own `~/.ssh` folder. Copy your key there once, and close it off, or SSH refuses to use it:

```bash
mkdir -p ~/.ssh && chmod 700 ~/.ssh
cp /mnt/c/Users/your-username/.ssh/id_ed25519* ~/.ssh/
chmod 600 ~/.ssh/id_ed25519
```

</details>

Then install what the app needs, as `deploy`:

```bash
ssh deploy@203.0.113.10
cd /srv/shop
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
exit
```

The rest is for `sara` again. Secrets live in a file that only root can read, and systemd hands them to the app:

```bash
sudo install -m 600 /dev/null /etc/shop.env
sudo nano /etc/shop.env
```

```ini title="/etc/shop.env"
DATABASE_URL=sqlite:////var/lib/shop/shop.db
SECRET_KEY=a-long-random-text
```

`/var/lib/shop` is the one folder where the app may save things. The `StateDirectory` line below makes it.

```ini title="/etc/systemd/system/shop.service"
[Unit]
Description=Shop website
After=network-online.target
Wants=network-online.target

[Service]
User=shop
WorkingDirectory=/srv/shop
EnvironmentFile=/etc/shop.env
ExecStart=/srv/shop/.venv/bin/uvicorn main:app --host 127.0.0.1 --port 8000
Restart=on-failure
# makes /var/lib/shop for the app's data
StateDirectory=shop
StateDirectoryMode=0750

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload             # read the new file
sudo systemctl enable --now shop         # start now, and after every restart
curl -i http://127.0.0.1:8000/           # does it answer?
```

<div className="stack">

| To | Type |
| --- | --- |
| See if it's running | `systemctl status shop` |
| Read its log, live | `sudo journalctl -u shop -f` |
| Restart it | `sudo systemctl restart shop` |

</div>

## 4. Open the Door

<div className="lead">

Point your domain at the server, put NGINX in front, and let Certbot add HTTPS.

</div>

1. **At your domain company,** add two `A` records with the server's address: one for `example.com` and one for `www`.
2. **[Install NGINX](./nginx.md#1-install-it).**
3. **Make the file for your site** with the block from [Put an App Online](./nginx.md#3-put-an-app-online). Use port 8000, and `server_name example.com www.example.com;`.
4. **Switch it on** with the three commands at the end of [Put a Website Online](./nginx.md#2-put-a-website-online).
5. **[Add HTTPS](./nginx.md#4-add-https).**

Then look at your server from outside, from your laptop:

```bash
nmap 203.0.113.10    # should show only 22, 80 and 443
```

**Need to see something private,** such as a database or an admin page? Don't open its port. Borrow it through SSH, and open `http://localhost:7700` on your laptop:

```bash
ssh -L 7700:127.0.0.1:7700 sara@203.0.113.10
```

## 5. Back It Up

<div className="lead">

Save the data every night, keep a copy somewhere else, and practise bringing it back.

</div>

```bash title="/usr/local/bin/backup-shop"
#!/bin/bash
set -euo pipefail
umask 077                          # only root may read the copies
data=/var/lib/shop/shop.db
folder=/var/backups/shop

# without this, a wrong path makes "good" but empty backups
[ -s "$data" ] || { echo "No database at $data" >&2; exit 1; }

mkdir -p "$folder"
sqlite3 "$data" ".backup '$folder/$(date +%F).db'"
find "$folder" -name "*.db" -mtime +14 -delete    # keep two weeks
```

```bash
sudo apt install sqlite3
sudo chmod +x /usr/local/bin/backup-shop
sudo /usr/local/bin/backup-shop      # try it now
sudo ls -l /var/backups/shop
sudo crontab -e
```

Add this line to run it every night at 3:

```text
0 3 * * * /usr/local/bin/backup-shop
```

- **Don't just copy a database file** while the app is using it. Use the database's own tool: `.backup` for SQLite, and `pg_dump` for PostgreSQL.
- **A copy on the same server dies with the server.** Send it to other storage too, or switch on your company's snapshots.
- **Every few months, restore one** on your laptop and look inside.

## 6. Deploy with a Push

<div className="lead">

Do it by hand first. Once that's boring, let GitHub Actions, GitHub's own robot, type the same commands.

</div>

Make a **separate** key for GitHub, so you can take it away without locking yourself out. This one has no passphrase, because nobody is there to type it. On Windows, run these in WSL:

```bash
ssh-keygen -t ed25519 -f ~/.ssh/shop_deploy -N "" -C github
ssh-copy-id -i ~/.ssh/shop_deploy.pub deploy@203.0.113.10
```

Then let `deploy` restart this one app:

```text title="sudo visudo -f /etc/sudoers.d/shop"
deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart shop
```

That's its only `sudo` right. Still, whoever has this key can change your app's code, and through it read the app's secrets, so guard it like a password.

In the repo's settings, under Secrets and variables, add these two:

```bash
cat ~/.ssh/shop_deploy         # SSH_KEY
ssh-keyscan 203.0.113.10       # KNOWN_HOSTS
```

```yaml title=".github/workflows/deploy.yml"
name: Deploy
on:
  push:
    branches: [main]

concurrency: deploy        # one at a time
permissions:
  contents: read

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production
    env:
      SERVER: deploy@203.0.113.10
    steps:
      - uses: actions/checkout@v7

      # run your tests here, so a broken app never gets out

      - name: Set up the key
        run: |
          install -m 700 -d ~/.ssh
          echo "${{ secrets.SSH_KEY }}" > ~/.ssh/id_ed25519
          echo "${{ secrets.KNOWN_HOSTS }}" > ~/.ssh/known_hosts
          chmod 600 ~/.ssh/id_ed25519

      - name: Copy, install, restart
        run: |
          rsync -az --delete \
            --chmod=D755,F644 \
            --exclude .git --exclude .venv --exclude .env \
            ./ "$SERVER":/srv/shop/
          ssh "$SERVER" "cd /srv/shop &&
            .venv/bin/pip install -r requirements.txt &&
            sudo systemctl restart shop"

      - name: Is it alive?
        run: >
          curl --fail --retry 5 --retry-delay 3
          --retry-all-errors https://example.com/
```

:::warning --delete Means It
`rsync --delete` removes everything on the server that isn't in your repo. Anything made on the server, such as uploads or a database, must live outside that folder. That's why the app saves to `/var/lib/shop`.
:::

**Want a person to say yes first?** Add required reviewers to the `production` environment in the repo's settings. For private repos, that needs a paid GitHub plan.

## When It Breaks

<Choose
  caption="What do you see?"
  rows={[
    { when: "502 Bad Gateway", pick: "sudo journalctl -u shop -n 50", why: "NGINX works, but the app doesn't" },
    { when: "It works with curl on the server, but not from outside", pick: "sudo ufw status", why: "Or NGINX, or your company's own firewall" },
    { when: "Permission denied (publickey)", pick: "ssh -v", why: "Wrong user or wrong key" },
    { when: "status=203/EXEC", pick: "Check the path in ExecStart", why: "systemd can't start that file" },
    { when: "No space left on device", pick: "df -h, then sudo journalctl --vacuum-size=200M" },
    { when: "The build gets Killed", pick: "Out of memory", why: "Build on GitHub instead, or add swap" },
  ]}
/>

<details>
<summary>Add Swap (Spare Memory on the Disk)</summary>

Small servers run out of memory while building. **Swap** is disk space used as slow extra memory:

```bash
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
# keep it after a restart
echo "/swapfile none swap sw 0 0" | sudo tee -a /etc/fstab
```

</details>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "Which half of the key goes on the server?", answer: "The public half, the .pub file." },
    { ask: "What must you do before turning on the firewall?", answer: "Allow SSH, or you lock yourself out." },
    { ask: "Why does the app listen on 127.0.0.1?", answer: "So only the server itself can reach it, and visitors have to go through NGINX." },
    { ask: "What restarts the app after a crash?", answer: "systemd, because of Restart=on-failure." },
    { ask: "Why keep the database outside the app's folder?", answer: "rsync --delete removes anything there that isn't in the repo." },
  ]}
/>

**Watch it explained:** [How to Deploy, Secure, and Automate Full-Stack Web Apps](https://www.youtube.com/watch?v=wY5pQOTsGaA) (freeCodeCamp.org, 10 hours 29 minutes, 2026). The server starts at 17:21, GitHub Actions at 5:57:31, and deploying at 8:03:00.

**Related:** [NGINX](./nginx.md), [Linux](../terminal-shell/linux.md) and [Jenkins](./jenkins.md).
