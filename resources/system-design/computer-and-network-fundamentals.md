---
id: computer-and-network-fundamentals
title: Computer & Network Fundamentals
sidebar_label: Computer & Network Fundamentals
pagination_label: Computer & Network Basics
description: How a computer stores things and how computers find and talk to each other, in plain words, with ports, DNS, TCP and UDP.
tags: [system-design, interview-prep, networking]
---

import { Flow, Choose, Compare, Tiers } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Two ideas sit underneath every app: **where data lives inside a computer**, and **how one computer finds and talks to another**.

<Flow
  play
  caption="What happens when you open a website."
  steps={[
    { title: "You type a name", note: "example.com" },
    { title: "DNS", note: "Finds its number, like a phone's contact list" },
    { title: "Connect", note: "To that number, at the right door" },
    { title: "Ask", note: "\"Send me the page\"" },
    { title: "Reply", note: "The page arrives in pieces" },
  ]}
/>

## If You Only Remember Five Things

1. **Closer to the processor is faster and smaller.** Memory is fast and forgets, and storage is slow and remembers.
2. **An IP address is a building, and a port is a door in it.**
3. **DNS turns names into numbers.**
4. **TCP is careful, and UDP is quick.**
5. **HTTP is the language of the web.**

## 1. Inside the Computer

<div className="lead">

The closer something is to the processor, the faster it is. It's like cooking: what's in your hand is instant, the counter is close, and the shop is a long way off.

</div>

<Tiers
  caption="Rough waiting times if the fastest took one second. Real ones are about a billion times shorter."
  tiers={[
    { range: "1 second", title: "Cache", note: "In your hand. Tiny.", level: "good" },
    { range: "2 minutes", title: "RAM", note: "On the counter. Emptied when the power goes off.", level: "good" },
    { range: "1 day", title: "SSD", note: "The shop. Keeps your files.", level: "ok" },
    { range: "4 months", title: "Hard disk", note: "Ordered from overseas. Cheap and roomy.", level: "warn" },
  ]}
/>

<div className="stack">

| Part | What it does |
|---|---|
| **Processor (CPU)** | Does the work, one tiny instruction at a time. Your code is translated into those instructions |
| **Motherboard** | Connects all the parts |

</div>

**Sizes:** 8 bits make a byte. Then come KB, MB, GB and TB, each about 1,000 times bigger than the last.

## 2. Finding a Computer

<div className="lead">

**DNS** turns a name into an address, the address finds the computer, and the **port** picks the door.

</div>

| Word | Think of it as |
|---|---|
| **IP address** | The building's address, such as `203.0.113.7` |
| **Port** | Which door to knock on |
| **Firewall** | The guard who decides which doors are open |
| **DNS** | The contact list that turns `example.com` into an address |

These are the ports worth knowing:

| Port | For |
| --- | --- |
| **443** | Secure websites (HTTPS) |
| **80** | Websites without security (HTTP) |
| **22** | Controlling a computer remotely (SSH) |
| **53** | DNS |

<details>
<summary>More About IP Addresses</summary>

- **IPv4** (`203.0.113.7`) has about 4 billion addresses, which isn't enough. **IPv6** is longer and practically never runs out.
- **Public** works across the internet. **Private** (such as `192.168.1.5`) only works in your home or office.
- **Static** stays the same. **Dynamic** can change.
- In DNS, an **A record** points a name to an IPv4 address and an **AAAA record** to an IPv6 one.

</details>

## 3. TCP or UDP?

<div className="lead">

Use TCP when everything must arrive, and UDP when being late is worse than losing a piece.

</div>

Data travels in small pieces called **packets**, and these are the two ways to send them:

<Compare
  caption="Neither is better. They suit different jobs."
  items={[
    { title: "TCP: a tracked parcel", text: "Says hello first\nChecks everything arrived\nSends lost pieces again\nKeeps the order", note: "Websites, files, payments", level: "ok" },
    { title: "UDP: shouting across a room", text: "Just sends it\nDoesn't check\nLost pieces stay lost\nVery quick", note: "Video calls, live games", level: "ok" },
  ]}
/>

On a video call, half a second of blur is better than freezing while it's sent again.

## 4. The Languages Computers Speak

<div className="lead">

A **protocol** is an agreed way of talking. For most things you'll use HTTP.

</div>

<Choose
  caption="What do you want to do?"
  rows={[
    { when: "Get a page or call an API", pick: "HTTP", why: "Ask, get an answer, done" },
    { when: "Live chat, live scores", pick: "WebSockets", why: "The line stays open both ways" },
    { when: "Video call in a browser", pick: "WebRTC", why: "Straight from person to person when it can" },
    { when: "Control another computer", pick: "SSH", why: "Encrypted" },
    { when: "Send an email", pick: "SMTP" },
    { when: "Read email on all your devices", pick: "IMAP" },
  ]}
/>

<details>
<summary>Others You May See</summary>

<div className="stack">

| Protocol | For | Port |
| --- | --- | --- |
| **POP3** | Downloading email to one device | 110 |
| **IMAP** | Email on several devices | 143 |
| **SMTP** | Sending email | 25 |
| **FTP** | Moving files (old, not encrypted) | 20, 21 |
| **MQTT** | Small smart devices, such as sensors | |
| **AMQP** | Message queues, such as RabbitMQ | |
| **RPC** | Calling a function on another computer as if it were yours | |

</div>

</details>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    {
      ask: "Put these in order, fastest first: SSD, cache, RAM.",
      answer: "Cache, RAM, SSD.",
    },
    {
      ask: "What's the difference between an IP address and a port?",
      answer: "The address is the building. The port is a door in it.",
    },
    {
      ask: "What does DNS do?",
      answer: "Turns a name such as example.com into an IP address.",
    },
    {
      ask: "TCP or UDP for a video call, and why?",
      answer: "UDP. A little blur is better than freezing to resend lost pieces.",
    },
  ]}
/>

**Next:** [How Networks Work](./how-networks-work.md) covers routers, private addresses and what to do when you're offline.

## Go Deeper

<div className="lead">

[Computer Networking Fundamentals](https://www.youtube.com/watch?v=fQbBPa0ADvs) (freeCodeCamp, taught by Shantam Sharma) is a 12-hour course.

</div>

<details>
<summary>What the Course Covers</summary>

<div className="stack">

| Module | Topics |
| --- | --- |
| **1. IPv4 Addressing** | Logical vs. physical addresses, network and host IDs, Classes A–E, reserved ranges (`127.0.0.1` loopback), CIDR, VLSM, subnetting and supernetting, fast subnet math |
| **2. Error Detection & Correction** | 1D and 2D parity, Internet checksum, CRC polynomial division, Hamming code |
| **3. Flow Control** | Stop-and-Wait ARQ, sliding window protocols: Go-Back-N vs. Selective Repeat |
| **4. Transport Layer** | UDP header and overhead, TCP 3-way handshake and 4-way teardown, sequence/ACK numbers, congestion control (Slow Start, Congestion Avoidance, Fast Retransmit, Fast Recovery) |
| **5. Media Access Control** | Pure and Slotted ALOHA, CSMA/CD, CSMA/CA, reservation, polling, token passing, FDMA, TDMA, CDMA |
| **6. Routing & Switching** | Circuit vs. packet switching, virtual circuits vs. datagrams, distance-vector (Bellman-Ford) and link-state (Dijkstra) routing, how `traceroute` uses TTL and ICMP |
| **7. Application & Support Protocols** | DNS hierarchy (root, TLD, recursive vs. iterative lookup), DHCP, ARP, FTP, SMTP, HTTP/HTTPS, ICMP |
| **8. OSI & TCP/IP Models** | What each of the 7 layers does, from bits and topologies up to the application layer |
| **Bonus: Security Basics** | Encryption, authentication, protecting data in transit |

</div>

**Textbooks it uses**

- *Data Communications and Networking*, Behrouz A. Forouzan (the main one)
- *Computer Networks*, Andrew S. Tanenbaum
- *Computer Networking: A Top-Down Approach*, Kurose & Ross

</details>
