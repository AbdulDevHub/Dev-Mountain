---
id: media-theory
title: "Media Theory: How Media Shape Us"
sidebar_label: Media Theory
description: "The big ideas about media, platforms and images in plain words: who said what, and how to use it when you look at an app or an ad."
tags: [media, culture, platforms, rhetoric, theory]
---

import { Choose, Compare, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

We usually talk about what's *on* the screen. Media theory asks what the screen itself does to us: how it changes who can speak, who gets paid and what seems normal.

## If You Only Remember Five Things

1. **"The medium is the message."** The kind of media changes life more than any one post on it.
2. **Platforms are middlemen.** They own the place where others meet, and learn from watching.
3. **Taking part isn't the same as having power.** Millions post, and a few companies set the rules.
4. **Every image is an argument.** Someone chose the frame.
5. **What feels "normal" was made by people,** so it can be changed.

## 1. The Medium Is the Message

<div className="lead">

Marshall McLuhan said this in 1964. He meant that a new kind of media changes our lives more than anything we send through it.

</div>

The light bulb has no content at all, yet it changed everything by giving us the night. In the same way, the phone matters more than any single call.

He also sorted media by how much work they leave to you:

<Compare
  caption="Compare two at a time. It's a sliding scale, not two boxes."
  items={[
    { level: "warn", title: "Hot", text: "Full of detail,\nlittle left to fill in", note: "Film, a photo, radio" },
    { level: "ok", title: "Cool", text: "Little detail,\nyou complete it", note: "A cartoon, a phone call, a conversation" },
  ]}
/>

## 2. Making Things Together

<div className="lead">

The internet lets people make things together, often for free, and companies profit from that work too.

</div>

- **Participatory culture** (Henry Jenkins): it's easy to make and share, people help beginners, and members feel their part matters. Think of fan art, or modding.
- **Convergence:** the same story flows across film, games and posts, and fans carry it.
- **Peer production** (Yochai Benkler): many people build something with no boss and often no pay. Wikipedia, Linux.
- **Free and open source:** "free" as in freedom. You may read, change and share the code.

**The other side:** fans' unpaid work also makes money for the platform.

## 3. Platforms and Gig Work

<div className="lead">

A platform owns the place where others meet or work, and it grows by learning from what they do there.

</div>

<Flow
  caption="Why the big ones keep getting bigger."
  loop="More users"
  steps={[
    { title: "More users" },
    { title: "More data", note: "Everything is recorded" },
    { title: "Better service", note: "And better ads" },
    { title: "Harder to leave", note: "Everyone is already there" },
  ]}
/>

Nick Srnicek calls this **platform capitalism**, and sees five kinds:

<div className="stack">

| Kind | Sells | For example |
|---|---|---|
| **Advertising** | Your attention | Google, Facebook |
| **Cloud** | Computers to rent | AWS |
| **Industrial** | Connected factories | Siemens |
| **Product** | Things as a service | Spotify |
| **Lean** | A match, while owning almost nothing | Uber, Airbnb |

</div>

**Gig work:** freedom to choose your hours, but no sick pay, no steady income, and an app as your boss. The argument is about whether these are really businesses of one, or employees without the rights.

## 4. Cybernetics: Steering by Feedback

<div className="lead">

Cybernetics is the study of steering by feedback. You measure, compare with the goal, then adjust.

</div>

Norbert Wiener named it in 1948. A thermostat works this way, and so do your body, a company and a recommendation feed.

- **Negative feedback** calms things down: too hot, so switch off.
- **Positive feedback** makes them grow: a microphone squealing, or a post going viral.

**Second-order cybernetics** adds that whoever is watching is part of the system too. People who know they're measured act differently.

Gilbert Simondon adds that a machine isn't a finished thing. It develops along with its surroundings, and treating it as a mere tool, or a mysterious threat, means not understanding it.

## 5. Reading an Image

<div className="lead">

A photo feels like proof, but somebody chose the moment, the angle, what to crop and which one to print.

</div>

The belief that a photo simply shows what happened is called the **myth of photographic truth**.

<Choose
  caption="Four ways an ad or a speech persuades you (the first three from Aristotle)."
  rows={[
    { when: "Ethos", pick: "Trust me", why: "A doctor in a white coat" },
    { when: "Pathos", pick: "Feel this", why: "A sad puppy" },
    { when: "Logos", pick: "Here's the proof", why: "9 out of 10 dentists" },
    { when: "Kairos", pick: "Now is the time", why: "Only today" },
  ]}
/>

**Signs have two layers** (Roland Barthes). A rose is a flower (**denotation**), and it means love (**connotation**). The second one depends on your culture. When it seems so obvious that nobody questions it, he calls it a **myth**.

**Questions to ask any image:**

1. Who made it, for whom, and who paid?
2. What's left out of the frame?
3. Who is shown doing things, and who only has things done to them?
4. What does it treat as normal?

## 6. Who Counts as "Normal"?

<div className="lead">

One group's way of life gets treated as the plain default, and everyone else is described by how they differ.

</div>

- **Ideology:** shared beliefs so common that they look like plain facts.
- **Othering** (Edward Said, *Orientalism*): describing a group as strange, so that your own looks normal.
- **Whiteness as the unmarked default** (Richard Dyer): others are described by race, white people are "just people".
- **Habitus** (Pierre Bourdieu): the tastes and manners you grew up with, which feel natural to you and give you away to others.
- **Symbolic violence** (Bourdieu): when people come to accept the ranking that keeps them down.

The same thing happens in software: see [Tech Ethics](./tech-ethics.md).

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What does 'the medium is the message' mean?", answer: "The kind of media changes how we live more than any single thing shown on it." },
    { ask: "Why do platforms tend to grow into giants?", answer: "More users give more data and a better service, which brings more users and makes leaving hard." },
    { ask: "What is participatory culture?", answer: "One where it's easy to make and share things, people help each other, and members feel their part matters." },
    { ask: "What are ethos, pathos and logos?", answer: "Persuading by trust, by feeling and by reason." },
    { ask: "What's the difference between negative and positive feedback?", answer: "Negative pulls things back to the goal. Positive makes a change grow." },
  ]}
/>
