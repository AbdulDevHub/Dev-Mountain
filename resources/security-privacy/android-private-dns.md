---
title: Block Ads on Android With Private DNS
sidebar_label: Android Private DNS
description: Block ads and trackers across every app on an Android phone or tablet using the built-in Private DNS setting and a free DNS provider.
tags: [privacy, android, dns, ad-blocking]
---

Android 9 and newer has a **Private DNS** setting (DNS over TLS). Point it at an ad-blocking DNS provider and ads and trackers are blocked in every app and browser on the device, with nothing to install.

## Set It Up

1. Open the **Settings** app.
2. Go to **Network & internet** (Pixel and most phones) or **Connections** (Samsung).
3. Tap **Private DNS**. On Samsung it is under **More connection settings**.
4. Choose **Private DNS provider hostname**.
5. Type one of the hostnames below.
6. Tap **Save**.

## Free Providers

| Hostname | Blocks |
| --- | --- |
| `dns.adguard-dns.com` | Ads and trackers (AdGuard Standard) |
| `family.adguard-dns.com` | Ads, trackers and adult content (AdGuard Family Protection) |
| `p2.freedns.controld.com` | Ads and trackers (Control D free) |

## Good to Know

- It works on Wi-Fi and mobile data, but a VPN app overrides it while the VPN is on.
- DNS blocking cannot remove ads served from the same domain as the content (YouTube video ads, for example). Use a content blocker for those; see [uBlock Origin Lite Filters](./ubol-custom-filters.md).
- If a site or app breaks, switch Private DNS back to **Automatic** to check whether the blocklist caused it.
