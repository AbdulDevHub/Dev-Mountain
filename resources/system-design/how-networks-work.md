---
id: how-networks-work
title: How Networks Work
sidebar_label: How Networks Work
description: "What happens between your laptop and the internet: DHCP, private addresses, NAT, subnets, routers, and how to find out why you're offline."
tags: [networking, system-design, interview-prep]
---

import { Flow, Choose, Compare } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Your home network is like an apartment building. Each flat has its own number inside, the building has one street address, and the front desk passes the post both ways. The front desk is your router.

<Flow
  play
  caption="What happens when your laptop joins the Wi-Fi and opens a page."
  steps={[
    { title: "Join", note: "\"Can I have an address?\"" },
    { title: "Get an address", note: "The router lends you one (DHCP)" },
    { title: "Find the site", note: "DNS turns the name into a number" },
    { title: "Leave the building", note: "The router swaps in its own address (NAT)" },
    { title: "Hop across", note: "Router to router, until it's there" },
  ]}
/>

For IP addresses, ports, DNS and TCP, read [Computer & Network Fundamentals](./computer-and-network-fundamentals.md) first.

## If You Only Remember Five Things

1. **DHCP lends your device an address** when it joins.
2. **Private addresses stay inside.** `192.168.x.x` means nothing on the internet.
3. **NAT lets a whole home share one public address.**
4. **`/24` means 256 addresses.** Each step up, such as `/25`, halves it.
5. **Offline? Check from the inside out:** your device, the router, the internet, then DNS.

## 1. Getting an Address (DHCP)

<div className="lead">

Your device asks if anyone can give it an address, and the router lends it one for a while.

</div>

<Flow
  play
  caption="Discover, Offer, Request, Acknowledge. Remember it as DORA."
  steps={[
    { title: "Discover", note: "\"Is there anyone who gives out addresses?\"" },
    { title: "Offer", note: "\"You can have 192.168.1.23\"" },
    { title: "Request", note: "\"Yes please\"" },
    { title: "Acknowledge", note: "\"It's yours until tomorrow\"" },
  ]}
/>

It also tells your device two more things: the **gateway** (the router's address, the way out) and which **DNS server** to use.

- **A lease** is how long you may keep the address. Your device renews it by itself.
- **A reservation** always gives the same device the same address. Use it for a printer or a home server.
- **An address that starts with `169.254`** means nobody answered. Your device made one up, so look at the router.

## 2. Inside and Outside Addresses (NAT)

<div className="lead">

Everything in your home shares one public address. The router remembers who asked for what, so each reply goes back to the right device.

</div>

<Flow
  play
  caption="The website only ever sees 203.0.113.7, whoever in the house is asking."
  steps={[
    { title: "Laptop", note: "From 192.168.1.23, port 51000" },
    { title: "Router", note: "Writes it down, and swaps in 203.0.113.7, port 62000" },
    { title: "Website", note: "Replies to 203.0.113.7, port 62000" },
    { title: "Router again", note: "Port 62000? That's the laptop" },
  ]}
/>

These ranges are private. Anyone can use them inside, and the internet ignores them:

| Range | Where you see it |
| --- | --- |
| `192.168.0.0` to `192.168.255.255` | Homes |
| `10.0.0.0` to `10.255.255.255` | Companies and clouds |
| `172.16.0.0` to `172.31.255.255` | Docker, among others |

`127.0.0.1` is different again: it's always the computer you're on, also called `localhost`.

**This is why nobody outside your home can open the site on your laptop.** The router gets a request it never asked for, and drops it. You need **port forwarding** (a rule that says "port 80 goes to the laptop") or a tunnel such as `cloudflared` or `ngrok`.

## 3. Splitting a Network (Subnets)

<div className="lead">

The number after the slash says how much of the address is fixed. The rest is free for devices.

</div>

An address has 32 bits. In `192.168.1.0/24` the first 24 are fixed, so 8 are left, and 8 bits make 256 addresses.

<div className="stack">

| Size | In total | You can use |
| --- | --- | --- |
| `/16` | 65,536 addresses | 65,534 for devices |
| `/24` | 256 addresses | 254 for devices |
| `/25` | 128 addresses | 126 for devices |
| `/28` | 16 addresses | 14 for devices |
| `/32` | 1 address | Exactly one device |

</div>

The first address names the network, and the last one means "everyone here" (**broadcast**), so devices get two fewer. Clouds keep a few more for themselves. AWS keeps five in all, so a `/24` there has 251.

**Example: cut `192.168.1.0/24` in half.** Fix one more bit, and you get two networks of `/25`:

<div className="stack">

| Network | For devices | Broadcast |
| --- | --- | --- |
| `192.168.1.0/25` | Devices: `.1` to `.126` | Everyone: `.127` |
| `192.168.1.128/25` | Devices: `.129` to `.254` | Everyone: `.255` |

</div>

**Why split at all?** It's for safety. Keep the database in a network that the internet can't reach, and only let the web servers in. Guest Wi-Fi is the same idea.

## 4. The Boxes

<div className="lead">

A **switch** joins devices inside one network, and a **router** joins networks together.

</div>

<div className="stack">

| Box | What it does | Think of it as |
| --- | --- | --- |
| **Switch** | Passes data between devices in one network | The corridor |
| **Router** | Passes data to other networks | The front desk |
| **Access point** | Lets devices join by Wi-Fi | A door without a cable |
| **Firewall** | Blocks what the rules don't allow | The guard |
| **Modem** | Connects you to your internet company | The road outside |

</div>

The box at home is usually all five in one.

**Two kinds of address:** a switch uses the **MAC address**, a number that belongs to the network card. A router uses the **IP address**, which depends on where you are. Think of your name and your home address.

## 5. Finding the Way

<div className="lead">

No router knows the whole route. Each one only knows the next hop, and that's enough.

</div>

A router keeps a list, like signs at a junction. It picks the most exact match, and if there isn't one it uses the **default route**, which means "send it that way, they'll know".

<Compare
  caption="Who writes the list?"
  items={[
    { title: "By hand", text: "Simple\nDoesn't notice a broken road", note: "Static routes. Small networks", level: "ok" },
    { title: "By talking to each other", text: "Finds a way round by itself\nMore to set up", note: "Dynamic routes. Big networks", level: "good" },
  ]}
/>

<details>
<summary>The Names You May Hear</summary>

<div className="stack">

| Name | In plain words |
| --- | --- |
| **BGP** | How internet companies tell each other who can reach what. A mistake here can take big sites offline |
| **OSPF, IS-IS** | Used inside one organization. Every router has the full map and works out the quickest way |
| **RIP** | An old one that only counts hops |
| **VRRP, HSRP** | Two routers share one address, so a spare can take over |

</div>

</details>

## 6. "I'm Offline": Find Out Where

<div className="lead">

Start close and move outwards. The first step that fails is where the problem is.

</div>

<div className="stack">

| Check | Type this | If it fails, look at |
| --- | --- | --- |
| **1. Do I have an address?** | `ipconfig` on Windows, `ifconfig` on a Mac, `ip addr` on Linux | Wi-Fi or DHCP |
| **2. Can I reach the router?** | `ping 192.168.1.1` | Your own network |
| **3. Can I reach the internet?** | `ping 1.1.1.1` | The router, or your internet company |
| **4. Do names work?** | `nslookup example.com` | DNS |
| **5. Does the site answer?** | `curl -I https://example.com` (`curl.exe` in PowerShell) | The site, or a firewall |

</div>

Use your own gateway in step 2, which step 1 shows on Windows. On a Mac, use `route -n get default`, and on Linux `ip route`. Some networks block `ping`, so a failure there isn't proof.

<Choose
  caption="What do you see?"
  rows={[
    { when: "Address starts with 169.254", pick: "Restart the router", why: "DHCP didn't answer" },
    { when: "1.1.1.1 works, but names don't", pick: "Change the DNS server", why: "Try 1.1.1.1 or 8.8.8.8" },
    { when: "Connection refused", pick: "Start the program", why: "The computer is there, but nothing listens on that port" },
    { when: "It hangs, then times out", pick: "Check the firewall", why: "Something drops it without saying so" },
    { when: "Slow somewhere on the way", pick: "tracert or traceroute", why: "Shows every hop and how long it took" },
  ]}
/>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What does DHCP give your laptop?", answer: "An address for a while, the gateway and a DNS server." },
    { ask: "How can ten devices share one public address?", answer: "The router (NAT) gives each connection its own port, and remembers which device it belongs to." },
    { ask: "How many addresses are in a /24? And a /25?", answer: "256, and 128. Each step halves it." },
    { ask: "ping 1.1.1.1 works, but example.com doesn't. What's wrong?", answer: "DNS. The internet works, but names aren't being turned into numbers." },
    { ask: "Refused or timed out: which one means a firewall?", answer: "Usually timed out. Refused means you got there, but nothing is listening." },
  ]}
/>

**Watch it explained:** [Computer Networking Course](https://www.youtube.com/watch?v=qiQR5rTSshw) (freeCodeCamp.org) is 9 hours, made for the CompTIA Network+ exam. DHCP starts at 28 minutes, NAT at 46 minutes and IPv4 at 1:56:00.
