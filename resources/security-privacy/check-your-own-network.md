---
id: check-your-own-network
title: "Check Your Own Network: Nmap and Wireshark"
sidebar_label: Nmap & Wireshark
description: "See what's on your home network with Nmap, look inside its traffic with Wireshark, and understand how Wi-Fi gets attacked so you can lock yours."
tags: [security, networking, nmap, wireshark, wifi, linux]
---

import { Choose, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Checking a network is like walking round your own house at night and trying every door. **Nmap** tries the doors. **Wireshark** listens to what's being said inside.

:::warning Only Test What's Yours
Scanning or listening to someone else's network without written permission can be a crime. Use your own network, or [scanme.nmap.org](http://scanme.nmap.org/), which the makers of Nmap offer for practice.
:::

<Flow
  play
  caption="The order that works, at home and in a real security job."
  steps={[
    { title: "Permission", note: "Yours, or in writing" },
    { title: "What's there?", note: "List the devices" },
    { title: "What's open?", note: "List each one's open doors" },
    { title: "Is it needed?", note: "Close or update it" },
    { title: "Check again", note: "Did it work?" },
  ]}
/>

## If You Only Remember Five Things

1. **Only test what you own** or have written permission for.
2. **An open port is a program waiting for visitors.** If you don't need it, turn it off.
3. **Nmap shows what's open, and Wireshark shows what's sent.**
4. **HTTPS hides what you say, but not who you talk to.**
5. **For Wi-Fi:** use WPA3 or WPA2, a long password, and keep the router updated.

## 1. What's on My Network?

<div className="lead">

Find your own address first, then scan the addresses around it.

</div>

```bash
ip a                          # your address (Windows: ipconfig)
sudo nmap -sn 192.168.1.0/24  # which devices are on?
nmap 192.168.1.1              # which doors are open on this one?
sudo nmap -sV 192.168.1.1     # which program is behind each door?
```

- **`192.168.1.0/24`** means every address from 192.168.1.0 to 192.168.1.255. Use the first three numbers of your own address.
- **Keep the `sudo` in the first scan.** Without it, Nmap can't use the question every local device has to answer (**ARP**), and it misses phones and gadgets. On Windows, open the terminal as administrator instead.
- **A plain scan checks 1,000 common ports,** out of 65,535. Add `-p-` for all of them, which is much slower.
- **Keep a copy to compare with later:** add `-oN scan.txt` to any scan.
- Don't recognize a device? Your router's page lists the names. Often it's a TV, a printer or a light bulb.

| Nmap says | It means |
| --- | --- |
| `open` | A program is answering |
| `closed` | The device is there, but nothing is listening |
| `filtered` | Something, usually a firewall, blocked the question |

## 2. Is That Door a Problem?

<div className="lead">

At home, very little should be open. Look up anything you don't recognize.

</div>

<Choose
  caption="Common ports, and what to do."
  rows={[
    { when: "80 or 443, on the router", pick: "Normal", why: "It's the settings page. Change the default password" },
    { when: "22 (SSH)", pick: "Fine if you use it", why: "Log in with keys instead of a password" },
    { when: "23 (Telnet)", pick: "Turn it off", why: "It sends passwords as plain text" },
    { when: "445 (file sharing)", pick: "Home only", why: "Never let it be reached from the internet" },
    { when: "3306 or 5432 (databases)", pick: "Only on your own computer", why: "Make it listen on 127.0.0.1" },
  ]}
/>

## 3. Listen with Wireshark

<div className="lead">

Pick your network, press the blue fin to start, and type a filter at once. Without one, you drown.

</div>

<div className="stack">

| To see | Type this filter |
| --- | --- |
| Which sites are looked up | `dns` |
| Pages sent without a lock | `http` |
| One device only | `ip.addr == 192.168.1.23` |
| One port only | `tcp.port == 443` |
| Two things at once | `dns or arp` |
| Everything except something | `not tcp` |

</div>

**Try it:** start listening, filter by `http`, and fetch a page from the terminal. Browsers switch to HTTPS by themselves now, so a browser would show you nothing here. On Windows, type `curl.exe`.

```bash
curl http://example.com    # you can read the whole page
curl https://example.com   # scrambled: filter by tls
```

That scrambling is what HTTPS in your browser does.

On most home networks you see only your own traffic, plus messages meant for everyone.

<details>
<summary>Capture Filters Are Different</summary>

There are two filter boxes, and they don't use the same words:

- **Display filter** (after you start): hides things, but keeps them. Example: `tcp.port == 80`
- **Capture filter** (before you start): never records the rest. Example: `port 80` or `host 192.168.1.23`

Use a display filter unless the recording gets too big.

</details>

## 4. How Wi-Fi Gets Attacked

<div className="lead">

On a WPA2 network, an attacker can record your device joining, then guess passwords on their own computer, as fast as it can go. WPA3 stops that, and a long password beats it.

</div>

<Flow
  play
  caption="The attack on WPA2, and why the length of your password matters so much."
  steps={[
    { title: "Listen nearby", note: "Wi-Fi goes through walls" },
    { title: "Record a device joining", note: "Called the four-way handshake" },
    { title: "Take it home", note: "Your router can't see or stop this part" },
    { title: "Try millions of passwords", note: "From lists of leaked ones" },
  ]}
/>

The recording doesn't contain the password. It only lets them check whether a guess is right. So a password that isn't on any list, and is too long to guess, holds.

**With WPA3 the recording is useless for guessing.** Every guess has to go through your router, one at a time. A router set to WPA2 and WPA3 together still lets older devices join the WPA2 way, so keep the password long.

Attackers don't always wait for a device to join. They can send fake "goodbye" messages (**deauthentication**) that push devices off, so they join again.

**Lock yours:**

1. **Use WPA3,** or WPA2 if a device can't. Never WEP or an open network.
2. **Use four or more random words** as the password.
3. **Turn off WPS,** the push-button or PIN way to join.
4. **Update the router,** and change its admin password.
5. **Put guests and smart gadgets on the guest network.**

<details>
<summary>Are Devices Being Pushed Off?</summary>

A computer that can listen in **monitor mode** can show these goodbye messages in Wireshark:

```text
wlan.fc.type_subtype == 12
```

A few are normal, for example when a device leaves. Hundreds in a minute are suspicious, but they can also come from a faulty router. WPA3 requires protection against fake ones (**protected management frames**), and many WPA2 routers let you turn it on.

</details>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What must you have before scanning a network?", answer: "Permission. It's yours, or you have it in writing." },
    { ask: "What does an open port mean?", answer: "A program is waiting for connections there." },
    { ask: "What's the difference between closed and filtered?", answer: "Closed: the device answered, but nothing listens. Filtered: a firewall blocked the question." },
    { ask: "Can someone on the way read an HTTPS page?", answer: "No, but they can usually see which site you visit." },
    { ask: "On WPA2, why can't your router stop password guessing after a handshake was recorded?", answer: "The guessing happens on the attacker's own computer. With WPA3, every guess must go through the router." },
  ]}
/>

**Watch it explained:** [Hands-On Cybersecurity and Ethical Hacking](https://www.youtube.com/watch?v=ug8W0sFiVJo) (freeCodeCamp.org, 3 hours 35 minutes, 2026). Nmap is at 1:35:46, and Wireshark at 3:01:46.

**Related:** [How Networks Work](../system-design/how-networks-work.md), [Learn Cybersecurity](./learn-cybersecurity.md) and the [Network Chuck Hacking Guide](./network-chuck-hacking-guide.md).
