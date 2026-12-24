---
id: software-testing
title: Software Testing
sidebar_label: Software Testing
description: "A testing refresher in plain words: what to test, unit, integration and end-to-end tests, Playwright, and where AI tools help."
tags: [testing, playwright, qa, ai, automation]
---

import { Bars, Choose, Compare, Flow, Tiers } from "@site/src/components/Diagrams"
import { BugFilm } from "@site/src/components/CodeFilms"
import QuickCheck from "@site/src/components/QuickCheck"

A test is code that runs your code and checks the answer. It's like insurance: a small cost now, to avoid a big one later.

Tests failing for no clear reason? Go to [When It Breaks](#7-when-it-breaks).

<Flow
  play
  caption="Every test has the same three steps."
  steps={[
    { title: "Set up", note: "A cart with one item" },
    { title: "Do it", note: "Click Add to cart" },
    { title: "Check", note: "The cart says 2" },
  ]}
/>

## If You Only Remember Five Things

1. **Test the edges, not just the normal case,** because that's where bugs hide.
2. **Write many small tests and a few big ones.** Small ones are fast, and they point at the problem.
3. **Start with what would hurt most:** logging in, paying, saving.
4. **Test what people see,** not how the code is built inside.
5. **See a test fail once,** because a test that can't fail is worth nothing.

## 1. Test the Edges

<div className="lead">

Ordinary cases usually work already. Bugs hide at the edges, such as zero, or exactly on the line.

</div>

Say delivery costs $10, is free from $100, and a negative total is refused. Here are four ways to get that wrong, and the test that catches each one:

<BugFilm />

For anything you test, try these edges:

| Edge | For example |
|---|---|
| **Nothing** | An empty box, zero, an empty list |
| **Exactly on the line** | 100, when the rule says "from 100" |
| **Too much** | A huge number, a very long name |
| **Odd** | A negative number, emoji, a double click |

## 2. Three Sizes of Test

<div className="lead">

Write many small tests, some medium ones and a few big ones.

</div>

<Compare
  caption="Think of building a car. Bigger tests prove more, but they're slower and break more easily."
  items={[
    { level: "good", title: "Unit", text: "One small piece alone", note: "Does the brake pad work? Write many" },
    { level: "ok", title: "Integration", text: "A few pieces together", note: "Does the pedal move the brake? Write some" },
    { level: "warn", title: "End-to-end (E2E)", text: "The whole app, like a real person", note: "Drive it and stop. Write a few" },
  ]}
/>

This is called the **testing pyramid**, because it's wide at the bottom and narrow at the top. The mix below is an example, not a rule.

<Bars
  caption="Example: 100 tests in a healthy project"
  bars={[
    { label: "Unit", value: 70, display: "70" },
    { label: "Integration", value: 20, display: "20" },
    { label: "End-to-end", value: 10, display: "10" },
  ]}
/>

**The upside-down version** is mostly end-to-end tests. Then everything takes ages, tests fail at random, and people stop trusting them.

## 3. Your First Unit Test

<div className="lead">

Say what should happen in plain words, run your code, and `expect` the answer.

</div>

[Vitest](https://vitest.dev/) is a common choice for JavaScript. Install it with `npm install -D vitest` and run it with `npx vitest`.

```ts
// shipping.test.ts
import { expect, test } from "vitest";
import { shipping } from "./shipping";

test("costs $10 under $100", () => {
  expect(shipping(50)).toBe(10);
});

test("is free from exactly $100", () => {
  expect(shipping(100)).toBe(0);
});

test("refuses a negative total", () => {
  expect(() => shipping(-5)).toThrow();
});
```

## 4. Test Like a Person With Playwright

<div className="lead">

Playwright opens a real browser, clicks around and checks what's on the page.

</div>

```bash
npm init playwright@latest     # sets everything up
npx playwright test            # run the tests
npx playwright test --ui       # watch them, step by step
npx playwright codegen         # you click, it writes the test
```

```ts
import { expect, test } from "@playwright/test";

test("adding an item updates the cart", async ({ page }) => {
  await page.goto("/products/headphones");
  const add = page.getByRole("button", { name: "Add to cart" });
  await add.click();

  await expect(page.getByTestId("cart-count")).toHaveText("1");
});
```

**It waits for you,** so never write "sleep 3 seconds". Playwright waits until the button is ready, and keeps checking until the text appears or time runs out.

### How Should I Find Things on the Page?

<Tiers
  caption="Go through them in order, and pick the first one that works."
  tiers={[
    { level: "good", range: "getByRole", title: "\"button\", \"Add to cart\"", note: "How people and screen readers find it" },
    { level: "good", range: "getByLabel, getByText", title: "\"Email\"", note: "Words on the page" },
    { level: "ok", range: "getByTestId", title: "\"cart-count\"", note: "A name you added just for tests" },
    { level: "bad", range: "CSS classes", title: "\".btn-2 > span\"", note: "Breaks when the design changes" },
  ]}
/>

## 5. Pretend Things Went Wrong

<div className="lead">

You can't wait for your server to break, so fake it. This is called **mocking**, where a stand-in plays the part of the real thing.

</div>

```ts
test("shows a message if the server fails", async ({ page }) => {
  await page.route("**/api/products", (route) =>
    route.fulfill({ status: 500 }));

  await page.goto("/products");
  const message = page.getByText("Something went wrong");
  await expect(message).toBeVisible();
});
```

## 6. Where AI Helps

<div className="lead">

Let AI write the tests, then check for yourself that they test the right thing.

</div>

<Compare
  caption="AI is a fast helper. You still decide what matters."
  items={[
    { level: "good", title: "Let AI", text: "Write the boring parts, suggest edges, fix a test after a button moved" },
    { level: "warn", title: "You check", text: "Does the test check the right thing, or only that the page opened?" },
  ]}
/>

There are two ways to do it:

- **Playwright's own agents:** one plans the tests, one writes them and one repairs them. Set them up for Claude Code with `npx playwright init-agents --loop=claude`.
- **KaneAI:** you describe a test in plain English and it builds it. You can export it as Playwright code. Its maker, LambdaTest, is now called TestMu AI.

**Watch out for "self-healing".** If a button vanished by mistake, a tool that quietly changes the test to pass has hidden a real bug.

## 7. When It Breaks

<div className="lead">

Find how it fails, then try the fix next to it.

</div>

<Choose
  caption="Match the symptom."
  rows={[
    { when: "Passes sometimes, fails other times", pick: "Look for a fixed wait or shared data", why: "This is called a flaky test" },
    { when: "Passes alone, fails with the others", pick: "Give each test its own data", why: "One test is leaving a mess for the next" },
    { when: "Works here, fails on GitHub", pick: "Open the trace", why: "npx playwright show-trace trace.zip replays every step" },
    { when: "Every small change breaks tests", pick: "Test what people see", why: "They're tied to how the code is built" },
    { when: "Everything's green but users find bugs", pick: "Add the edges", why: "And write a test for each bug you fix" },
  ]}
/>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "A rule says \"free from $100\". Which test matters most?", answer: "Exactly $100. Mixing up > and >= is a classic mistake, and only that number shows it." },
    { ask: "Why not make every test end-to-end?", answer: "They're slow, they break easily, and when one fails you don't know which part is wrong." },
    { ask: "What does mocking mean?", answer: "Using a stand-in for the real thing, like a fake server answer, so you control what happens." },
    { ask: "Why is getByRole better than a CSS class?", answer: "It finds the button the way a person does, so a new design doesn't break the test." },
    { ask: "You fixed a bug. What next?", answer: "Write a test that fails without the fix, so the bug can't come back quietly." },
  ]}
/>

## Extra Details

<details>
<summary>Two Famous Failures</summary>

**Knight Capital, 2012.** New trading code went to seven of eight servers. The eighth still had old, forgotten code, which woke up and made millions of trades nobody wanted. It lost about $440 million in 45 minutes.

- Check that every server really got the new version.
- Delete code you don't use.
- Have an off switch.

**Boeing 737 MAX.** A system called MCAS could push the plane's nose down by itself, trusting a single sensor. When that sensor was wrong, so was the plane. Two crashes killed 346 people.

- Ask what happens when an input is **wrong**, not just missing.
- Don't rely on one source with nothing to compare it to.
- What people were told is part of the system too.

</details>

<details>
<summary>A Playwright Settings File</summary>

```ts
// playwright.config.ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,  // only on the build server
  use: {
    baseURL: "http://localhost:3000",  // so tests can say goto("/")
    trace: "on-first-retry",  // record what happened
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
});
```

</details>

<details>
<summary>Test the Server Without Opening a Page</summary>

```ts
test("the product list loads", async ({ request }) => {
  const response = await request.get("/api/products");
  expect(response.status()).toBe(200);

  const body = await response.json();
  expect(Array.isArray(body.products)).toBe(true);
});
```

</details>

<details>
<summary>Test a Slow Connection</summary>

```ts
test("shows a spinner while loading", async ({ page }) => {
  await page.route("**/api/products", async (route) => {
    await new Promise((done) => setTimeout(done, 2000));
    await route.continue();  // now let it through
  });

  await page.goto("/products");
  await expect(page.getByTestId("loading-spinner")).toBeVisible();
});
```

</details>

<details>
<summary>Test That Typed Code Doesn't Run (XSS)</summary>

XSS is when someone types code into a box and your page runs it. Showing it as plain text is fine. Running it isn't.

```ts
test("search doesn't run code someone typed", async ({ page }) => {
  let ran = false;
  page.on("dialog", async (dialog) => {  // listen before you do anything
    ran = true;
    await dialog.dismiss();
  });

  const nasty = "<img src=x onerror=alert(1)>";
  await page.goto("/");
  await page.getByPlaceholder("Search products").fill(nasty);
  await page.keyboard.press("Enter");

  await expect(page.getByText(nasty)).toBeVisible();  // as text
  expect(ran).toBe(false);
});
```

This assumes your page shows what was searched for, like "No results for ...".

</details>

<details>
<summary>Check Accessibility in a Test</summary>

Install it with `npm install -D @axe-core/playwright`.

```ts
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("the homepage is accessible", async ({ page }) => {
  await page.goto("/");
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
```

It finds only some of the problems. See [Accessibility](./accessibility-tools.md) for the rest.

</details>

**Go deeper:** [Playwright best practices](https://playwright.dev/docs/best-practices), [Playwright agents](https://playwright.dev/docs/test-agents), [Vitest](https://vitest.dev/guide/) and [Testing Library](https://testing-library.com/).
