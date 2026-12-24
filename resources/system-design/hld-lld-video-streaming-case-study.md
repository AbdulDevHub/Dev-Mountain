---
id: hld-lld-video-streaming-case-study
title: "HLD vs. LLD: A Live-Streaming Case Study"
sidebar_label: HLD vs. LLD Case Study
description: High-level and low-level design explained by designing a YouTube-style live-streaming app, first the big picture and then the code.
tags: [system-design, interview-prep, oop]
---

import { Flow, Choose, Compare } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Designing software happens at two zoom levels. Think of building a house:

<Compare
  caption="Always start zoomed out."
  items={[
    { title: "High-level design (HLD)", text: "The floor plan.\nWhich rooms, and how do they connect?", note: "Services, databases, how data moves", level: "ok" },
    { title: "Low-level design (LLD)", text: "The wiring in one room.\nHow exactly is this built?", note: "Classes, functions, code", level: "ok" },
  ]}
/>

This page does both for a live-streaming app like YouTube.

## If You Only Remember Four Things

1. **HLD is the boxes, and LLD is what's inside one box.**
2. **Start from what people need to do**, not from the technology.
3. **Different data belongs in different places.** Video files don't go in a normal database.
4. **Video is cut into short pieces,** and that's what makes everything else possible.

## Part 1: The Big Picture

<div className="lead">

Decide what people can do first. Then work out what to store and how to send it, and only then pick the technology.

</div>

### Start With What People Do

<Flow
  play
  caption="The technology comes fourth, not first."
  steps={[
    { title: "What do people do?", note: "Watch, comment, like" },
    { title: "What gets stored?", note: "Videos, comments, likes" },
    { title: "What can you ask for?", note: "\"Give me this video from 2:30\"" },
    { title: "How is it sent?", note: "Only now pick the technology" },
    { title: "Will it cope?", note: "Estimate and test before building it all" },
  ]}
/>

### How a Live Video Reaches You

<Flow
  play
  caption="From the camera to your phone."
  steps={[
    { title: "Camera", note: "One high-quality stream" },
    { title: "Server", note: "Cuts it into pieces of a few seconds" },
    { title: "Convert", note: "Each piece in 1080p, 720p, 480p" },
    { title: "Copies nearby", note: "A CDN, close to viewers" },
    { title: "You", note: "Get the size your internet can handle" },
  ]}
/>

**Why pieces?** Many computers can convert different pieces at the same time. Your phone can also switch quality between pieces, which is why a video goes blurry instead of stopping. That's called **adaptive bitrate streaming**.

**The two halves care about different things.** From the camera to the server, nothing may be lost. From the server to you, it mustn't stop playing.

### Where Everything Is Kept

<Choose
  caption="Match the storage to the data."
  rows={[
    { when: "The video files", pick: "File storage", why: "Such as Amazon S3. Made for huge files." },
    { when: "Comments and accounts", pick: "SQL database", why: "They're linked: who said what, on which video" },
    { when: "View counts", pick: "Fast key-value store", why: "Changes constantly, and needn't be perfect" },
    { when: "What everyone is watching now", pick: "Cache and CDN", why: "Don't fetch the same piece a million times" },
  ]}
/>

More on these in the [Database Selection Guide](./database-selection-guide.md).

### Telling a Million Followers

When a celebrity goes live, telling every follower one by one would tie up the server. Instead, it announces it **once**, and a separate system passes it on. This is **publish-subscribe** (pub/sub), the same idea as the [Observer](../cs-concepts/design-patterns.md) pattern.

<details>
<summary>The Technical Names</summary>

| Name | What it does |
| --- | --- |
| **RTMP** | Carries video from the camera to the server |
| **HLS, MPEG-DASH** | Carry video from the server to viewers, in pieces |
| **HTTP** | Everything ordinary, such as posting a comment |
| **Transcoding** | Converting video into other sizes and formats |
| **H.264** | A common video format |
| **MapReduce** | Split a big job up, do the parts at the same time, combine the results |

</details>

## Part 2: Inside One Box

<div className="lead">

Now zoom in on one box, the video player, and design its code.

</div>

### Step 1: What Must It Do?

1. Play from any moment.
2. Carry on where you left off.
3. Pick the right quality.
4. Load ahead so it never stops.

Number 3 is already handled by the way the video is sent, **so don't build it again**. Checking for that is a good habit.

### Step 2: What Are the Pieces?

```mermaid
classDiagram
    direction LR
    class Video {
        id
        metadata
        get_frame(timestamp)
    }
    class Frame {
        bytes
        start_time
        end_time
    }
    class User {
        id
        name
        email
    }
    class WatchedVideo {
        seek_timestamp
    }
    Video "1" *-- "many" Frame : made of
    User "1" --> "many" WatchedVideo : has watched
    WatchedVideo --> Video : where you stopped
```

A `Frame` here is a short piece of video. `WatchedVideo` remembers where each person stopped. New to these arrows? See [UML Diagrams](../cs-concepts/uml-diagrams.md).

### Step 3: Who Asks Whom?

```mermaid
sequenceDiagram
    actor User
    User->>VideoConsumingService: Play video 7
    VideoConsumingService->>VideoConsumingService: Where did they stop? 2:30
    VideoConsumingService->>VideoService: Video 7 from 2:30
    VideoService->>File storage: Get that piece
    File storage-->>VideoService: The bytes
    VideoService-->>User: Plays from 2:30
```

Drawing the order shows mistakes that a list of classes hides, such as needing something before you've fetched it.

### Step 4: Lessons for Any Code

- **Fail loudly.** If someone asks for minute 90 of a 60-minute video, raise a clear error, because quietly returning nothing pushes the problem onto everyone else.
- **Keep facts with the thing they describe.** The length of a piece belongs to that piece, not to one setting for the whole app. One day they won't all be the same.
- **Hide where data comes from.** Only `VideoService` touches the storage, so you can change the storage without changing anything else.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    {
      ask: "What's the difference between HLD and LLD?",
      answer: "HLD is the floor plan: the boxes and how they connect. LLD is how one box is built.",
    },
    {
      ask: "Why is video cut into short pieces?",
      answer: "Many computers can convert pieces at the same time, and your phone can change quality between them.",
    },
    {
      ask: "Where should the video files live, and why?",
      answer: "In file storage. Normal databases aren't made for huge files.",
    },
  ]}
/>

**Next:** [System Design Fundamentals](./system-design-fundamentals.md) explains caches, queues and load balancers. For more examples, design a [hotel booking app](./booking-system-case-study.md) or a [chat app](./chat-app-case-study.md).
