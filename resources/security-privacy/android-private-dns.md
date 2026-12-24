---
title: Block Ads on Android With Private DNS
sidebar_label: Android Private DNS
description: Block ads and trackers across every app on an Android phone or tablet using the built-in Private DNS setting and a free DNS provider.
tags: [privacy, android, dns, ad-blocking]
---

import { Choose, Flow } from "@site/src/components/Diagrams"

You can block many ads in every app, with nothing to install. It takes one setting.

**DNS** is the phone book of the internet: it turns a name into an address. Use a phone book that leaves out the ad companies, and your phone can't call them.

<Flow
  steps={[
    { title: "An app wants an ad", note: "It asks where ads.example is" },
    { title: "The ad-blocking DNS", note: "Says there's no such place" },
    { title: "No ad", note: "Everything else loads as normal" },
  ]}
  caption="How it blocks ads"
/>

## Set It Up

<div className="lead">

Type one name into one setting. You need Android 9 or newer.

</div>

1. Open **Settings** and search for **Private DNS**.
2. Choose **Private DNS provider hostname**.
3. Type one of the names below, then tap **Save**.

<div className="stack">

| Type this | It blocks |
| --- | --- |
| `dns.adguard-dns.com` | Ads and trackers. **Start here** |
| `family.adguard-dns.com` | The same, plus adult content |
| `p2.freedns.controld.com` | Ads, trackers and malware, from Control D |

</div>

<details>
<summary>Can't Find the Setting?</summary>

- **Pixel and most phones:** Settings → Network & internet → Private DNS
- **Samsung:** Settings → Connections → More connection settings → Private DNS

</details>

## When Something's Wrong

<div className="lead">

Switch the setting back to **Automatic**. If that fixes it, the ad blocking was the cause.

</div>

<Choose
  rows={[
    { when: "A site or app stopped working", pick: "Switch to Automatic", why: "If that fixes it, the blocking was the cause" },
    { when: "No internet at all", pick: "Check the spelling", why: "One wrong letter and nothing loads" },
    { when: "No internet on public Wi-Fi only", pick: "Switch to Automatic for now", why: "Some networks block it, or can't show their login page" },
    { when: "YouTube still has ads", pick: "Use a browser with an ad blocker", why: "Those ads come from the same place as the video" },
    { when: "Ads are back while a VPN is on", pick: "Use the VPN's own ad blocking", why: "A VPN usually brings its own DNS" },
  ]}
  caption="What happened?"
/>

**Good to know:** it works on Wi-Fi and mobile data. The DNS company can see which sites you look up, so pick one you trust.

For a computer, see [uBlock Origin Lite filters](./ubol-custom-filters.md).
