---
id: aws-solutions-architect
title: "AWS Solutions Architect: The Design Choices"
sidebar_label: AWS Architect
description: "What the Associate exam adds to Cloud Practitioner: private networks, surviving failures, storage classes, queues, and picking between services that look alike."
tags: [aws, cloud, certification, system-design, networking]
---

import { Choose, Compare, Flow, Nest } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Cloud Practitioner asks what each service is. **Solutions Architect – Associate** gives you a story and asks which design fits best. Two answers often work, and one word in the story, such as "cheapest" or "without managing servers", picks the winner.

This page is only what's new. For the basics, start with [AWS](./aws.md).

## If You Only Remember Six Things

1. **Read for the deciding word:** cheapest, fastest, least work, or never down.
2. **Public subnet or private subnet?** Only the load balancer needs to be public. Apps and databases stay private.
3. **Multi-AZ is for surviving. Read replicas are for speed.** An AZ, or zone, is one or more data centres with their own power, and Multi-AZ means using two or more.
4. **Put a queue between things** so that one slow part doesn't stop the rest.
5. **Use roles, never saved keys.**
6. **Prefer what AWS runs for you,** unless the story says otherwise.

## 1. The Network (VPC)

<div className="lead">

A VPC is your own fenced-off network. Inside it, a subnet is public if it has a road to the internet, and private if it doesn't.

</div>

<Nest
  boxes={[
    {
      label: "VPC",
      note: "Your fenced-off network in one region",
      inside: [
        { label: "Public subnet", note: "Load balancer, NAT gateway" },
        { label: "Private subnet", note: "Your app" },
        { label: "Private subnet", note: "Your database" },
      ],
    },
  ]}
  caption="The usual layout. Repeat it in at least two zones"
/>

<div className="stack">

| Part | In plain words |
| --- | --- |
| **Internet gateway** | The road to the internet, both ways |
| **Route table** | The signposts: which traffic goes where |
| **NAT gateway** | Lets private things go out, for example for updates, while nobody can come in |
| **Gateway endpoint** | A free private road to S3 and DynamoDB, with no internet needed |
| **Interface endpoint** | The same for most other services, but you pay by the hour |
| **Peering** | Joins two VPCs. Their addresses can't overlap |
| **Transit gateway** | A hub that joins many VPCs |

</div>

**A private app downloads a lot from S3, and the NAT bill is huge?** Use a gateway endpoint. It's a favourite question.

### Two Firewalls

<Compare
  caption="A guest list at the flat's door, and a checkpoint on the street."
  items={[
    { title: "Security group", text: "Around one computer", note: "Only allow rules. It remembers, so answers get back out by themselves", level: "good" },
    { title: "Network ACL", text: "Around a whole subnet", note: "Allow and deny rules. It forgets, so you need rules for both directions", level: "warn" },
  ]}
/>

- **Need to block one bad address?** Of these two, only a network ACL can say no. For a website behind CloudFront or a load balancer, **AWS WAF** does it better, because it sees the visitor's real address.
- **Let security groups point at each other:** the database accepts only the app's group, and the app accepts only the load balancer's.

## 2. Staying Up

<div className="lead">

Assume that anything can fail. Have two of it, in two zones, with something that notices and switches over.

</div>

<Flow
  play
  caption="A zone loses power, and visitors barely notice."
  steps={[
    { title: "A zone fails", note: "Half your servers are gone" },
    { title: "Load balancer notices", note: "Its health checks fail" },
    { title: "Traffic moves", note: "Only healthy servers get visitors" },
    { title: "Auto Scaling replaces", note: "New servers in the other zone" },
  ]}
/>

### Multi-AZ or Read Replicas?

<Compare
  caption="They sound alike, and the exam knows it."
  items={[
    { title: "Multi-AZ", text: "A spare that takes over", note: "Copied at the same moment. For failures, not for speed", level: "good" },
    { title: "Read replica", text: "Extra copies to read from", note: "A moment behind. For speed, and for heavy reports", level: "ok" },
  ]}
/>

A normal Multi-AZ spare can't answer questions while it waits. The newer Multi-AZ **cluster** has two spares that can also be read.

### How Much Can You Lose?

- **RTO** is how long you can be down. **RPO** is how much data you can lose, measured in time.
- Faster recovery costs more. From cheap to expensive: **backup and restore, pilot light, warm standby, multi-site.**

| Plan | What's already running in the other region |
| --- | --- |
| Backup and restore | Nothing, only copies of the data |
| Pilot light | Just the database |
| Warm standby | Everything, but small |
| Multi-site | Everything, at full size |

## 3. Files (S3)

<div className="lead">

Pick a class by how often you open the file, and how long you can wait for it.

</div>

<Choose
  caption="Which storage class?"
  rows={[
    { when: "Used all the time", pick: "Standard" },
    { when: "No idea how often", pick: "Intelligent-Tiering", why: "It moves files by itself" },
    { when: "About once a month, but at once", pick: "Standard-IA", why: "Cheaper to keep, and you pay to read" },
    { when: "The same, and easy to make again", pick: "One Zone-IA", why: "Lost if that zone is lost" },
    { when: "A few times a year, but at once", pick: "Glacier Instant Retrieval" },
    { when: "Archive, and waiting minutes to hours is fine", pick: "Glacier Flexible Retrieval" },
    { when: "Kept for years because of the law", pick: "Glacier Deep Archive", why: "The cheapest. Usually ready within 12 hours" },
  ]}
/>

- **Lifecycle rules** move or delete files by age.
- **Versioning** keeps old copies. Deleting only adds a marker, so you can get the file back. It can be paused, but never fully removed.
- **A presigned URL** is a temporary key to one file. Use it to let someone download or upload without an AWS login.
- **Object Lock** stops anyone from changing or deleting a file for a set time.
- **Copying to another region** needs versioning on both sides, and doesn't copy files that were already there.

**A website from S3:** keep the bucket private, put CloudFront in front, and let only CloudFront in. That's called **origin access control**. CloudFront adds HTTPS on your own domain.

### Three Kinds of Disk

| | Who can use it | Good for |
| --- | --- | --- |
| **EBS** | Normally one computer, in one zone | Its main disk, or a database |
| **EFS** | Many Linux computers, in many zones | A shared folder |
| **Instance store** | One computer, and gone when it stops | Very fast scratch space |

## 4. Joining the Parts

<div className="lead">

Don't let parts wait for each other. Put a message somewhere, and let the next part pick it up.

</div>

<Choose
  caption="Queue, broadcast or stream?"
  rows={[
    { when: "One worker does each job, when it has time", pick: "SQS", why: "A queue. Workers come and ask" },
    { when: "Tell many things at once", pick: "SNS", why: "A loudspeaker. It pushes" },
    { when: "React to events from AWS or other apps, with rules", pick: "EventBridge" },
    { when: "A river of data, in order, read by several apps", pick: "Kinesis Data Streams", why: "And you can read it again" },
    { when: "Many steps, with retries and choices", pick: "Step Functions" },
  ]}
/>

**One event, several jobs that must not get lost?** SNS in front, with one SQS queue for each job. This is called **fan-out**.

**About SQS:**

- **A normal queue may deliver twice or out of order,** so make jobs safe to repeat. A **FIFO** queue keeps the order.
- **When a worker takes a message, it's hidden for 30 seconds** (the visibility timeout). If the job takes longer, raise it, or someone else does the job again.
- **Messages wait 4 days** unless you change it, and 14 at most.
- **Failed again and again?** It goes to a **dead-letter queue**, so you can look at it later.

**About Lambda:** it stops after 15 minutes. Longer jobs go to Fargate or AWS Batch.

## 5. Getting Visitors In

<div className="lead">

Load balancers share visitors out inside a region. Route 53 and CloudFront work across the world.

</div>

<Choose
  caption="Which one?"
  rows={[
    { when: "Websites and APIs, sorted by address or path", pick: "Application Load Balancer" },
    { when: "Huge speed, a fixed IP address, or not HTTP", pick: "Network Load Balancer" },
    { when: "Files and pages, close to everyone", pick: "CloudFront" },
    { when: "Fixed addresses and fast routes, worldwide", pick: "Global Accelerator", why: "It doesn't keep copies" },
  ]}
/>

**Route 53 can answer differently for each visitor:**

| Policy | Sends people |
| --- | --- |
| Weighted | By share, such as 90% old and 10% new |
| Latency | To the region that answers them fastest |
| Failover | To the spare, when the main one is down |
| Geolocation | By their country, for language or law |

## 6. Who May Do What

<div className="lead">

A policy is a list of allowed actions. A role is a set of policies that a person or program puts on for a while.

</div>

- **No rule means no.** An explicit deny always beats an allow.
- **Programs on EC2 or Lambda get a role.** The key is temporary, and nobody has to store it.
- **Another AWS account needs in?** Make a role they can switch to. Don't make a user for them.
- **Secrets Manager** keeps passwords and can change them on a schedule. **Parameter Store** is cheaper for plain settings.
- **KMS** keeps the keys that encrypt your data, and records who used them.
- **Service control policies** set the limits for whole accounts in an organization. They never give access by themselves.

## 7. The Exam

<div className="lead">

65 questions in 130 minutes, and 720 out of 1,000 to pass. There's no penalty for guessing, so answer everything.

</div>

<Choose
  caption="The word that decides."
  rows={[
    { when: "Least operational overhead", pick: "The managed or serverless one", why: "Lambda, Fargate, Aurora Serverless, S3" },
    { when: "Most cost-effective, and can be interrupted", pick: "Spot" },
    { when: "Most cost-effective, and always running", pick: "Savings Plan or Reserved" },
    { when: "Decouple", pick: "SQS, SNS or EventBridge" },
    { when: "Highly available", pick: "Two or more zones", why: "Another region only if the story asks" },
    { when: "Without going over the internet", pick: "A VPC endpoint" },
    { when: "Unpredictable traffic to a simple table", pick: "DynamoDB on demand" },
    { when: "Questions about files in S3, with SQL", pick: "Athena" },
  ]}
/>

**How to practise:** build the classic setup once by hand, with a VPC, a load balancer, two servers and a database. Then delete it the same day, because **NAT gateways, load balancers and databases cost money every hour**, even when nobody visits.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What makes a subnet public?", answer: "Its route table has a road to an internet gateway." },
    { ask: "You must block one IP address. Security group or network ACL?", answer: "A network ACL. Security groups can only allow. For a website, AWS WAF works too." },
    { ask: "Reports slow down the main database. Multi-AZ or a read replica?", answer: "A read replica. Multi-AZ is there for failures." },
    { ask: "Private servers read a lot from S3 through a NAT gateway. How do you cut the bill?", answer: "Add a gateway endpoint for S3. It's free." },
    { ask: "One order must start three separate jobs, and none may be lost. What do you use?", answer: "SNS in front, with one SQS queue for each job." },
    { ask: "A job in the queue is done twice, because it takes a minute. Why?", answer: "The visibility timeout is 30 seconds, so the message showed up again. Raise it." },
  ]}
/>

**Watch it explained** (freeCodeCamp.org):

- [Solutions Architect – Associate](https://www.youtube.com/watch?v=Ia-UEYYR44s): 10 hours, for the 2020 exam. Good for the ideas, but some limits and screens have changed.
- [Solutions Architect – Professional](https://www.youtube.com/watch?v=hyEw7dQ9-JE): 70 hours, for the level after this one. Dip into it when you need one topic.

**Go deeper:** the [official exam guide](https://aws.amazon.com/certification/certified-solutions-architect-associate/).
