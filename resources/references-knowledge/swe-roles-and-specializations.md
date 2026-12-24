---
id: swe-roles-and-specializations
title: Software Engineering Roles & Salaries
sidebar_label: SWE Roles & Salaries
description: "A plain-language map of software job titles: what each one does all day, how similar ones differ, rough pay, and which might suit you."
tags: [career, roles, salaries, reference]
---

import { Bars, Choose, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Most software jobs come down to one question: **which part of the product do you look after?**

<Flow
  caption="Follow one app from the screen to the servers. Each stop is somebody's job."
  steps={[
    { title: "What you see", note: "Front-end, UI/UX, mobile" },
    { title: "The logic behind it", note: "Back-end" },
    { title: "The data", note: "Data and AI" },
    { title: "Where it runs", note: "DevOps, cloud, SRE" },
  ]}
/>

Two jobs cover the whole line: **testing** checks it works, and **security** keeps attackers out.

## If You Only Remember Four Things

1. **Titles are loose.** Two companies can use the same title for different jobs, so read the posting.
2. **On the testing path, more coding usually means more pay.** An SDET builds the test tools; a QA Engineer uses them.
3. **"Software Engineer" keeps the most doors open.** You can specialize later.
4. **DevOps ships it, SRE keeps it up, Cloud designs what it runs on.**

## 1. Which One Suits Me?

<div className="lead">

Start from what you enjoy doing, not from the title.

</div>

<Choose
  caption="Pick the line that sounds most like you."
  rows={[
    { when: "I like how things look and feel", pick: "Front-End or UI/UX Engineer" },
    { when: "I like logic, data and how systems fit together", pick: "Back-End Engineer" },
    { when: "I want the most options later", pick: "Software Engineer or Full-Stack" },
    { when: "I like finding bugs and odd cases", pick: "QA, then Test Automation" },
    { when: "I like building the tools that test things", pick: "SDET" },
    { when: "I like asking \"what happens if this breaks at 3am?\"", pick: "SRE or DevOps" },
    { when: "I like math, and things that learn", pick: "Machine Learning / AI Engineer" },
    { when: "I like breaking things to make them safer", pick: "Security Engineer" },
    { when: "I like code that controls real devices", pick: "Embedded Systems Engineer" },
  ]}
/>

## 2. What Each One Does

<div className="lead">

The jobs fall into four groups: building the product, testing it, keeping it running, and working with its data.

</div>

### Building the Product

<div className="stack">

| Role | What they do | Tools you'd see |
| :--- | :--- | :--- |
| **Software Engineer** | A bit of everything: design, write and maintain code | Java, Python, C++, Go |
| **Front-End Engineer** | The part you see and click | HTML, CSS, JavaScript, React |
| **UI/UX Engineer** | Between design and code: how it looks and how easy it is to use | Figma, CSS, animation, accessibility |
| **Back-End Engineer** | The hidden part: servers, databases, security | Java, Python, C#, SQL, Redis |
| **Full-Stack Developer** | Both front and back | React, Node.js, SQL, APIs |
| **Mobile Developer** | Phone apps | Swift (iPhone), Kotlin (Android), Flutter, React Native |
| **Game Developer** | Game logic, physics and graphics | C++, C#, Unity, Unreal |
| **Embedded Systems Engineer** | Code inside devices: cars, medical tools, robots | C, C++, microcontrollers |

</div>

### Testing It

<div className="stack">

| Role | What they do | Tools you'd see |
| :--- | :--- | :--- |
| **QA Engineer** | Plans tests and tries to break the product, often by hand | Test plans, Jira |
| **Test Automation Engineer** | Writes code that does the testing | Playwright, Cypress, Selenium |
| **SDET** | Builds the systems the tests run on, and writes product code too | Full-stack skills, Docker |

</div>

The topic itself is covered in [Software Testing](../quality-testing-performance/software-testing.md) and [Accessibility Tools](../quality-testing-performance/accessibility-tools.md).

### Keeping It Running

<div className="stack">

| Role | What they do | Tools you'd see |
| :--- | :--- | :--- |
| **DevOps Engineer** | Makes it quick and safe to get code live | Docker, Kubernetes, GitHub Actions, Terraform |
| **Site Reliability Engineer (SRE)** | Keeps it up, and fixes it when it breaks | Prometheus, Grafana, Python, Go |
| **Cloud Architect** | Designs the servers and networks underneath | AWS, Azure, Google Cloud |
| **Integration Engineer** | Gets separate company systems talking to each other | Message queues, APIs, MuleSoft |
| **Security Engineer** | Finds the weak spots before attackers do | Penetration testing, OWASP Top 10 |

</div>

### Working With Data

<div className="stack">

| Role | What they do | Tools you'd see |
| :--- | :--- | :--- |
| **Data Engineer** | Moves and cleans huge amounts of data so others can use it | SQL, Python, Spark, Airflow |
| **Machine Learning / AI Engineer** | Trains models and gets them into real products | Python, PyTorch, TensorFlow |

</div>

## 3. Easy to Mix Up

<div className="lead">

Some titles sound alike. The difference is usually what the person is responsible for.

</div>

<div className="stack">

| Pair | The difference |
|---|---|
| **QA or SDET?** | QA tests the product. An SDET builds the tools that test it. |
| **Front-End or UI/UX?** | Front-End is judged on the code. UI/UX is judged on how it looks and feels to use. |
| **DevOps or SRE?** | DevOps gets code live. SRE keeps it healthy after that. |
| **Data Engineer or ML Engineer?** | One prepares the data. The other teaches a model with it. |

</div>

## 4. Rough Pay

<div className="lead">

In the US, most of these jobs have a middle salary between $93k and $140k a year.

</div>

:::note
These are **US medians from May 2025**: half of people earn more, half earn less. Pay depends on place, experience and company. Use them to compare roles, not to negotiate.
:::

<Bars
  caption="Middle yearly pay in the US, in US dollars, drawn to scale."
  bars={[
    { label: "Database Architect", value: 139.5, display: "$140k" },
    { label: "Software Developer", value: 135.98, display: "$136k" },
    { label: "Network Architect", value: 134.05, display: "$134k" },
    { label: "Security Analyst", value: 129.18, display: "$129k" },
    { label: "Data Scientist", value: 120.23, display: "$120k" },
    { label: "QA / Tester", value: 104.3, display: "$104k" },
    { label: "UI Designer", value: 104, display: "$104k" },
    { label: "Web Developer", value: 92.65, display: "$93k" },
  ]}
/>

**Your title isn't here?** The US government counts broader groups than job ads do, so there is no official number for SRE, DevOps, SDET or ML Engineer. Check [Levels.fyi](https://www.levels.fyi) for those.

**Coming from QA?** Test Automation is the natural next step, then SDET. Each step adds more coding, and usually more pay.

**Source:** US Bureau of Labor Statistics pages for [software and QA](https://www.bls.gov/ooh/computer-and-information-technology/software-developers.htm), [web and UI design](https://www.bls.gov/ooh/computer-and-information-technology/web-developers.htm), [security](https://www.bls.gov/ooh/computer-and-information-technology/information-security-analysts.htm), [networks](https://www.bls.gov/ooh/computer-and-information-technology/computer-network-architects.htm), [databases](https://www.bls.gov/ooh/computer-and-information-technology/database-administrators.htm) and [data science](https://www.bls.gov/ooh/math/data-scientists.htm).

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What's the difference between a QA Engineer and an SDET?", answer: "QA tests the product. An SDET builds the tools and systems that test it, and writes product code too." },
    { ask: "DevOps, SRE, Cloud Architect: who does what?", answer: "DevOps gets code live, SRE keeps it running, and the Cloud Architect designs what it runs on." },
    { ask: "Which title keeps the most options open?", answer: "Software Engineer. You can specialize later." },
    { ask: "What does a Data Engineer do for an ML Engineer?", answer: "Gets the data clean and ready, so a model can learn from it." },
  ]}
/>
