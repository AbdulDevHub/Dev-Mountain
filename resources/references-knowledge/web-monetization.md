---
id: web-monetization
title: Web Monetization
sidebar_label: Web Monetization
tags: [monetization, ads, saas, stripe, payments, subscriptions]
description: "A plain-language guide to making money from a website: ads, affiliate links, subscriptions and one-time sales, and how taking payments works."
---

import { Flow, Choose, Compare } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

There are four main ways to make money from a website. They differ in **who pays you**.

<div className="stack">

| Way | Who pays you | What you need |
|---|---|---|
| **Ads** | A company that wants attention | A lot of visitors |
| **Affiliate links** | A shop, when you send it a customer | Visitors who trust you |
| **One-time sale** | The customer, once | Something worth buying |
| **Subscription (SaaS)** | The customer, every month | A product they keep needing |

</div>

**SaaS** means "software as a service": people pay to use it, not to own it. Netflix, but for a tool.

## If You Only Remember Five Things

1. **Ads need lots of visitors.** With a small audience they earn pocket change.
2. **Subscriptions earn the most over time,** and are the most work.
3. **Solve a painful problem that keeps coming back,** for people who already pay for tools.
4. **Someone has to handle sales tax.** Either you do it, or you pay a service to be the seller.
5. **Never trust the "thank you" page.** Only unlock a purchase when the payment company tells your server.

## 1. Which One Fits My Site?

<div className="lead">

It depends on what you have: lots of readers, a tool people need every week, or one useful thing to sell.

</div>

<Choose
  caption="Many sites end up combining two or three."
  rows={[
    { when: "A blog or guide with lots of readers", pick: "Ads and affiliate links" },
    { when: "A tool that fixes a problem people have every week", pick: "Subscription" },
    { when: "One useful thing: a template, course or plugin", pick: "One-time sale" },
    { when: "An audience, but no product yet", pick: "Affiliate links and a newsletter", why: "Learn what they want, then build it" },
  ]}
/>

## 2. Ads

<div className="lead">

You put a small piece of code on your page, and an ad network fills it with ads. It's the least work, but visitors pay you with their patience.

</div>

<div className="stack">

| Network | Rough minimum | Good to know |
|---|---|---|
| **Google AdSense** | None, but you need approval | The easiest start, and the lowest pay |
| **Journey by Mediavine** | 5,000 visits a month from the US, UK, Canada, Australia, Germany, France or the Netherlands | For smaller sites, at least 4 months old |
| **Raptive** | 25,000 page views a month | Pays well. You apply to join. |
| **Mediavine** | $5,000 a year in ad income | Pays well. Judged by what you earn, not by visits. |
| **Carbon Ads** | They choose the sites | One clean ad. A good fit for developer sites. |
| **Your own sponsor** | None | Usually the best pay per view, if you can find one |

</div>

These minimums change often. The Mediavine, Journey and Raptive ones were checked in December 2026 on [Mediavine's](https://www.mediavine.com/mediavine-requirements/) and [Raptive's](https://help.raptive.com/hc/en-us/articles/360032840891-Who-is-eligible-for-Raptive) own pages. Ezoic used to suit small sites, but it now [wants 250,000 or more users a month](https://support.ezoic.com/kb/article/getting-started-ezoics-requirements) from new ones.

**Three things to watch**

- **Ad blockers:** they can wipe out 20 to 40% of ad income, and more with a technical audience.
- **Too many ads:** past a point people leave, and you earn less. On a phone, keep to about one ad per 600px of page.
- **Jumpy pages:** an ad that loads late pushes your text down. Readers hate it, and so does Google. Save the space in advance.

<Compare
  caption="Saving the space takes one line of CSS (min-height)."
  items={[
    { level: "warn", title: "No space saved", text: "Text\nText you're reading\n[ad appears]\nText jumps down", note: "Readers lose their place" },
    { level: "good", title: "Space saved", text: "Text\n[empty box]\n[ad fills the box]\nText stays put" },
  ]}
/>

<details>
<summary>The Code: AdSense on a Plain HTML Page</summary>

Load the script once, then put an `<ins>` block wherever you want an ad.

```html
<!-- In <head>, once per page -->
<script
  async
  src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX"
  crossorigin="anonymous"
></script>

<!-- Where you want the ad. min-height saves the space. -->
<ins
  class="adsbygoogle"
  style="display:block; min-height:250px;"
  data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
  data-ad-slot="1234567890"
  data-ad-format="auto"
  data-full-width-responsive="true"
></ins>
<script>
  (adsbygoogle = window.adsbygoogle || []).push({});
</script>
```

</details>

<details>
<summary>The Code: AdSense in React, Next.js or Docusaurus</summary>

One component works in all three. It asks for an ad when it appears on the page.

```jsx
// components/AdUnit.jsx
"use client"; // only Next.js needs this line
import { useEffect, useRef } from "react";

export default function AdUnit({ slot }) {
  const asked = useRef(false);

  useEffect(() => {
    if (asked.current) return; // React can run effects twice in development
    asked.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (err) {
      console.error("AdSense failed:", err);
    }
  }, []);

  return (
    <ins
      className="adsbygoogle"
      style={{ display: "block", minHeight: 250 }}
      data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
      data-ad-slot={slot}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
}

// Use it anywhere: <AdUnit slot="1234567890" />
```

Load the AdSense script itself once for the whole site:

- **React with Vite:** the `<script>` tag from the HTML example, in `index.html`.
- **Next.js:** `<Script strategy="afterInteractive" src="..." />` from `next/script`, in `app/layout.jsx`.
- **Docusaurus:** an entry in `headTags` in the config file:

```js
headTags: [
  {
    tagName: "script",
    attributes: {
      async: "true",
      src: "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX",
      crossorigin: "anonymous",
    },
  },
],
```

</details>

<details>
<summary>The Code: Carbon Ads</summary>

One script, placed where the ad should show:

```html
<script
  async
  src="//cdn.carbonads.com/carbon.js?serve=CXXXXXXX&placement=yoursitecom"
  id="_carbonads_js"
></script>
```

</details>

**Have an email list?** Sponsors pay for a spot in newsletters too, sometimes from around 1,000 subscribers.

## 3. Affiliate Links

<div className="lead">

You recommend something, and get a cut when someone buys through your link.

</div>

It works best for reviews and "best X for Y" pages.

- **Amazon Associates:** sells almost everything, with a small cut (roughly 1 to 10%).
- **Software companies:** often 20 to 30%, sometimes every month the customer stays.
- **Impact, PartnerStack, Rewardful:** sites that run affiliate programs for many companies.

It's only a special link, so there's nothing to build. **Always say when a link is an affiliate link.** US rules require it, and it's fair to readers everywhere.

## 4. Subscriptions (SaaS)

<div className="lead">

People pay every month for as long as your tool keeps solving a problem that comes back.

</div>

### Finding an Idea

A good idea passes four tests:

1. The problem comes back every week, not once.
2. The people who have it already pay for software.
3. You can build a first version in about a month.
4. You know where to find the first 100 customers.

Your real competitor is often a spreadsheet. Narrow beats broad: "scheduling for art studios" is easier to sell than "scheduling for everyone".

<details>
<summary>Places to Look for Ideas</summary>

- **One trade:** quotes for landscapers, bookings for studios
- **Glue:** connects two tools people already use
- **Rules and reports:** paperwork a regulated industry has to do
- **Something you built for yourself** that others in your job need too
- **AI inside one specific task,** not only a chat box

</details>

<details>
<summary>A Prompt for Brainstorming with AI</summary>

```text
I want to find a SaaS idea. Help me brainstorm using this filter:
1. The problem must be recurring (weekly+), not a one-time task.
2. The audience must already pay for software (freelancers, agencies,
   small business owners, not "everyone" or "students").
3. I should be able to build a v1 in under 4 weeks solo.
4. There should be an obvious first 100 customers I could reach directly
   (a subreddit, a Discord, a niche forum, a LinkedIn audience).

Give me 10 ideas across different niches, each with: the pain point,
who feels it, how they solve it today, and a rough pricing model.
```

</details>

### Choosing a Price

<Choose
  caption="Offer a yearly plan too, about 15 to 20% cheaper. You get paid sooner, and fewer people leave."
  rows={[
    { when: "Not sure, just starting", pick: "One flat monthly price" },
    { when: "Different customers need different amounts", pick: "Three tiers", why: "Most people pick the middle one" },
    { when: "Each use costs you money, like AI", pick: "Pay for what you use" },
    { when: "Whole teams use it", pick: "A price per person" },
    { when: "It spreads by itself", pick: "Free plan with paid extras", why: "Risky: often only 1 to 5% ever pay" },
  ]}
/>

**Keep the website and the app apart:** `yoursite.com` for the landing page and docs, `app.yoursite.com` for the product. They change at different speeds.

## 5. Taking Payments

<div className="lead">

Let a payment company take the money, and unlock the product only when it tells your server that the money arrived.

</div>

### Who Handles the Tax?

When you sell around the world, someone has to work out and pay each country's sales tax. A **merchant of record** is a company that sells on your behalf, so the tax is its job.

<Choose
  caption="For one person selling software worldwide, paying extra to skip the tax work is often worth it."
  rows={[
    { when: "I'll deal with tax myself", pick: "Stripe", why: "About 2.9% + $0.30 per sale. The Stripe Tax add-on works out the tax, for an extra fee." },
    { when: "I want Stripe, without the tax work", pick: "Stripe Managed Payments", why: "3.5% on top of Stripe's normal fee" },
    { when: "I want a separate company to be the seller", pick: "Paddle", why: "About 5%, tax included" },
  ]}
/>

:::caution Don't Start With Lemon Squeezy
Older guides recommend it, and so did this page. It no longer takes new sign-ups and [shuts down on March 31, 2027](https://www.lemonsqueezy.com). It points sellers to Stripe Managed Payments.
:::

### How a Payment Works

<Flow
  caption="Step 4 is the one that counts, because anyone can open your thank-you page"
  steps={[
    { value: "1", title: "Click Subscribe" },
    { value: "2", title: "Pay on Stripe's page", note: "You never see the card number" },
    { value: "3", title: "Thank-you page", note: "Only for show" },
    { value: "4", title: "Stripe tells your server", note: "This is the proof" },
    { value: "5", title: "Unlock the product" },
  ]}
/>

That message in step 4 is called a **webhook**: Stripe calls *your* server when something happens.

**Four rules that save trouble later**

- **Check the signature** on every webhook. Otherwise anyone can fake a "payment received" message.
- **Expect repeats.** The same message can arrive twice, so handling it twice must do no harm.
- **Test and live are separate,** with different keys. It's easy to mix them up.
- **Turn on the Customer Portal.** People can change their card or cancel without emailing you.

<details>
<summary>The Code: Starting a Checkout and Checking the Webhook</summary>

```js
// Create a checkout page and send the user to it
const session = await stripe.checkout.sessions.create({
  mode: "subscription", // use "payment" for a one-time sale
  line_items: [{ price: "price_XXXXXXXX", quantity: 1 }],
  success_url: "https://app.yoursite.com/welcome?session_id={CHECKOUT_SESSION_ID}",
  cancel_url: "https://yoursite.com/pricing",
  customer_email: user.email,
});
```

```js
// Your webhook: this throws an error if the signature is wrong
const event = stripe.webhooks.constructEvent(
  req.rawBody,
  req.headers["stripe-signature"],
  process.env.STRIPE_WEBHOOK_SECRET
);

const paid =
  event.type === "checkout.session.async_payment_succeeded" ||
  (event.type === "checkout.session.completed" &&
    event.data.object.payment_status !== "unpaid");

if (paid) {
  // mark the user as paid in your database
}
```

Some payments, such as bank debits, take days to arrive. Then `completed` comes first with the status `unpaid`, and `async_payment_succeeded` comes when the money does.

</details>

<details>
<summary>Stripe's Parts and Messages by Name</summary>

| Part | What it does |
|---|---|
| **Checkout** | A ready-made payment page. Start here. |
| **Elements** | Payment fields inside your own page |
| **Billing** | Repeat payments, invoices and plan changes |
| **Customer Portal** | Where customers manage their own plan |

| Message | What you do |
|---|---|
| `checkout.session.completed` | Give access, unless its status is `unpaid` |
| `checkout.session.async_payment_succeeded` | A slow payment arrived: give access |
| `invoice.paid` | Keep access going |
| `invoice.payment_failed` | Ask them to update their card |
| `customer.subscription.deleted` | Remove access |

**Proration** means charging only the difference when someone changes plan mid-month. Stripe works it out, but you decide whether it applies now or at the next bill.

**Local payment methods,** such as iDEAL in the Netherlands, can bring in more sales. Checkout can switch them on for you.

</details>

## 6. One-Time Sales

<div className="lead">

You make it once, sell it many times, and each customer pays only once. It suits a template, ebook, course or plugin.

</div>

- **[Gumroad](https://gumroad.com):** the fastest start. It handles the payment page and sends the file.
- **Stripe Checkout:** when you want it on your own site.
- **Selling software?** Create a **license key** when the payment arrives, email it, and have the app check it.

A **lifetime deal** (pay once, use forever) brings in early money, but those people never pay again. Limit how many you sell.

## 7. Before You Launch

<div className="lead">

Sort out the legal pages and the tax before the first sale, because they're much harder to fix afterwards.

</div>

- [ ] **Terms of Service** and **Privacy Policy** pages. Ad networks and payment companies expect them.
- [ ] **Cookie banner** if you use ads or tracking with visitors in Europe, or in some US states.
- [ ] **Tax:** decide who handles it *before* the first sale. It's painful to fix later.
- [ ] **Refund policy,** and make refunds easy. A disputed charge costs you more than a refund.
- [ ] **Business setup:** consider whether you need a registered company before real money comes in.
- [ ] **Affiliate notes** on any page with affiliate links.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "Your blog gets a few hundred visits a month. Are ads a good plan?", answer: "No. Ads need a lot of visitors. Try affiliate links, or sell something small." },
    { ask: "Someone lands on your thank-you page. Have they paid?", answer: "You can't tell. Wait for the webhook from the payment company." },
    { ask: "What does a merchant of record do for you?", answer: "It's the official seller, so it handles sales tax around the world." },
    { ask: "What makes a good subscription idea?", answer: "A painful problem that keeps coming back, for people who already pay for software." },
    { ask: "Why save space for an ad before it loads?", answer: "So the page doesn't jump. Jumping annoys readers and hurts your Google ranking." },
  ]}
/>

**Go deeper:** [Stripe Docs](https://docs.stripe.com), [Stripe Managed Payments](https://stripe.com/managed-payments), [AdSense Help](https://support.google.com/adsense), and [Indie Hackers](https://www.indiehackers.com) for real stories and numbers.
