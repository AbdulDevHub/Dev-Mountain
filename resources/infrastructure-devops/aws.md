---
id: aws
title: AWS — Cloud Practitioner Notes & Certification Roadmap
sidebar_label: AWS
description: AWS in plain words - the services worth knowing, who looks after what, what it costs, and how I keep my certification.
tags: [aws, cloud, certification]
---

import { Choose, Compare, Flow, Nest } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

AWS rents out computers, storage and databases over the internet. It's like electricity: you plug in, use what you need and pay for what you used, instead of building a power station.

I passed the **Cloud Practitioner** exam. This page is for getting it all back in five minutes.

## If You Only Remember Five Things

1. **EC2 is a computer, S3 is storage, RDS is a database and Lambda runs a bit of code.** Those four cover a lot.
2. **IAM decides who can do what.** Give as little access as you can.
3. **AWS protects the building. You lock your own door.**
4. **Spread across zones**, so one power cut doesn't take you down.
5. **Set a budget alert on day one.** Forgotten things keep costing money.

## 1. Where It All Is

<div className="lead">

AWS runs in **regions** around the world. Each region has several **zones**, each made of one or more data centres with their own power.

</div>

<Nest
  boxes={[
    {
      label: "Region",
      note: "A part of the world, such as Ireland",
      inside: [
        { label: "Zone A", note: "One or more data centres" },
        { label: "Zone B", note: "Its own power and network" },
        { label: "Zone C", note: "Close by, but separate" },
      ],
    },
  ]}
  caption="Use at least two zones. If one fails, the other carries on"
/>

- **Which region?** The one closest to your visitors, unless the law says where data must stay. Prices differ too.
- **Edge locations** are hundreds of smaller sites that keep copies of files close to people.

## 2. Which Service?

<div className="lead">

There are hundreds of services, but these eleven cover most of what people build.

</div>

<Choose
  rows={[
    { when: "A computer I control", pick: "EC2" },
    { when: "Run code now and then, with no server", pick: "Lambda" },
    { when: "Run containers", pick: "ECS", why: "Or EKS, if you want Kubernetes" },
    { when: "Keep files", pick: "S3", why: "Pictures, backups, whole websites" },
    { when: "A normal SQL database", pick: "RDS" },
    { when: "A very fast, simple database that grows by itself", pick: "DynamoDB" },
    { when: "Make a website fast everywhere", pick: "CloudFront", why: "Keeps copies close to visitors" },
    { when: "A web address", pick: "Route 53" },
    { when: "Who can do what", pick: "IAM" },
    { when: "Is it working?", pick: "CloudWatch", why: "Numbers, logs and alarms" },
    { when: "Who changed this?", pick: "CloudTrail", why: "A record of everything people did" },
  ]}
  caption="What do you need?"
/>

<details>
<summary>More Services</summary>

| Service | In plain words |
| --- | --- |
| **Elastic Beanstalk** | Hand over your app, and AWS sets up the servers |
| **EBS** | A hard drive for one EC2 computer |
| **EFS** | A shared folder for many of them |
| **S3 Glacier** | Very cheap storage for things you rarely open |
| **VPC** | Your own private network inside AWS |
| **Security group** | A firewall around a computer |
| **ELB** | Shares visitors between several computers |
| **Auto Scaling** | Adds computers when it's busy and removes them after |
| **Redshift** | A database for big reports |
| **CloudFormation** | Describe everything in a file, and AWS builds it |
| **Organizations** | Several accounts with one bill |
| **Trusted Advisor** | Tips for saving money and staying safe |

</details>

## 3. Who Looks After What?

<div className="lead">

AWS keeps its machines safe, and you keep your data and settings safe. It's called the **shared responsibility model**, and the exam loves it.

</div>

<Compare
  items={[
    { title: "AWS", text: "Security of the cloud", note: "Buildings, machines, cables and the services themselves", level: "good" },
    { title: "You", text: "Security in the cloud", note: "Your data, passwords, who has access and your settings", level: "warn" },
  ]}
  caption="Who does what"
/>

**The split moves.** On EC2, you update the operating system yourself. On Lambda or RDS, AWS does that. Your data and who can see it are always yours.

### Keep Your Account Safe

- **Turn on two-step login (MFA) for the root user**, the account you signed up with. Then don't use it day to day.
- **Give each person their own login**, with only the access they need. That's called **least privilege**.
- **Use roles for programs.** A role is a visitor badge that expires. A saved key works until someone steals it.

## 4. What It Costs

<div className="lead">

You pay for what you use, and you pay less if you promise to stay or can put up with interruptions.

</div>

<div className="stack">

| Way to pay | Good for |
| --- | --- |
| **On-Demand** | Trying things. Pay for what you use |
| **Savings Plans and Reserved** | Things that always run. Promise 1 or 3 years and pay less |
| **Spot** | Work that can be interrupted. Up to 90% off, but AWS can take it back with two minutes' notice |

</div>

- **New accounts** get up to [$200 in credit](https://aws.amazon.com/free/free-tier-faqs/). The free plan ends after 6 months, or when the credit runs out.
- **AWS Budgets** warns you, **Cost Explorer** shows where the money went, and the **Pricing Calculator** guesses before you start.
- **Support plans** go from Basic (free) to Business Support+, Enterprise and Unified Operations.

<details>
<summary>The Six Pillars (for the Exam)</summary>

AWS's checklist for a good setup, called the **Well-Architected Framework**:

1. **Operational excellence:** run it well, and keep improving
2. **Security:** protect it
3. **Reliability:** it recovers when something fails
4. **Performance efficiency:** the right tool and size
5. **Cost optimization:** don't waste money
6. **Sustainability:** don't waste energy

</details>

<details>
<summary>Exam Words</summary>

| Word | Means |
| --- | --- |
| **CapEx** | Money you spend up front, such as buying servers |
| **OpEx** | Money you spend as you go, such as renting them |
| **Elasticity** | Growing and shrinking by itself |
| **High availability** | It keeps working when a part fails |
| **TCO** | What something really costs, with everything counted |
| **SLA** | A promise about how often it works |

</details>

## 5. Keep My Certification

<div className="lead">

It lasts **3 years** from the day I passed, and a free game renews it.

</div>

<Flow
  steps={[
    { title: "Find the end date", note: "In your AWS Certification account" },
    { title: "6 months before", value: "Cloud Quest", note: "It opens up then" },
    { title: "Finish the game", note: "Free, with no exam" },
    { title: "3 more years", note: "From the day you finish" },
  ]}
  caption="The free way to renew"
/>

- **Do it before it runs out.** After that, you have to take the exam again.
- **Or pass a higher exam.** Any Associate or Professional one renews it too.
- Start here: [Cloud Quest: Recertify Cloud Practitioner](https://skillbuilder.aws/learn/WWVDFJCJVB/aws-cloud-quest-recertify-cloud-practitioner/8CK11R6JYW), and [AWS's rules](https://aws.amazon.com/certification/recertification/).

## 6. What's Next?

<div className="lead">

**My plan: Solutions Architect – Associate.** It builds on what I know, and moves on to real design choices. My notes for it are in [AWS Architect](./aws-solutions-architect.md).

</div>

<Choose
  rows={[
    { when: "Design whole systems", pick: "Solutions Architect", why: "Associate, then Professional" },
    { when: "Write apps on AWS", pick: "Developer", why: "Then DevOps or Generative AI Developer Professional" },
    { when: "Keep systems running", pick: "CloudOps Engineer", why: "Used to be called SysOps. Then DevOps Professional" },
    { when: "Move and shape data", pick: "Data Engineer" },
    { when: "AI and machine learning", pick: "AI Practitioner", why: "Then Machine Learning Engineer" },
    { when: "Security or networking", pick: "A Specialty", why: "After an Associate one" },
  ]}
  caption="What do you want to do?"
/>

| Level | Price in US dollars | How hard |
| --- | --- | --- |
| Foundational | $100 | No experience needed |
| Associate | $150 | Some hands-on practice |
| Professional and Specialty | $300 | Two or more years |

- **You can skip levels.** AWS suggests an order, but doesn't check.
- **Passing one gives you half off the next.**

<details>
<summary>Every Exam, as of December 2026</summary>

<div className="stack">

| Level | Exams |
| --- | --- |
| **Foundational** | Cloud Practitioner (CLF-C02) ✅, AI Practitioner (AIF-C01) |
| **Associate** | Solutions Architect (SAA-C03), Developer (DVA-C03), CloudOps Engineer (SOA-C03), Data Engineer (DEA-C01), Machine Learning Engineer (MLA) |
| **Professional** | Solutions Architect (SAP-C03), DevOps Engineer (DOP-C02), Generative AI Developer (AIP-C01) |
| **Specialty** | Security (SCS-C03), Advanced Networking (ANS-C01) |

</div>

An AI Business Strategist exam is being tried out too. The Machine Learning Specialty ended in March 2026. Exams change often, so check [the official list](https://aws.amazon.com/certification/).

</details>

## Quick Check

<QuickCheck
  questions={[
    { ask: "Which service keeps files, and which runs a computer?", answer: "S3 keeps files. EC2 is a computer." },
    { ask: "CloudWatch or CloudTrail: which one tells you who deleted something?", answer: "CloudTrail. CloudWatch tells you how things are running." },
    { ask: "Someone guesses your weak password. Whose fault is it, yours or AWS's?", answer: "Yours. Who has access is always your side." },
    { ask: "Why use two zones?", answer: "If one loses power, the other keeps your site up." },
    { ask: "How do I renew Cloud Practitioner for free?", answer: "Finish Cloud Quest: Recertify in the last 6 months before it ends." },
  ]}
/>

## Links

- [Cloud Practitioner Essentials](https://skillbuilder.aws/learn/94T2BEN85A/aws-cloud-practitioner-essentials/8D79F3AVR7?parentId=1J2VTQSGU2): the course that made it click. **Start here if it's all gone.**
- [Solutions Architect – Associate exam prep](https://skillbuilder.aws/learning-plan/UYRXS2DF85/exam-prep-plan-aws-certified-solutions-architect--associate-saac03--english/U991QUF9C3): my likely next one.
