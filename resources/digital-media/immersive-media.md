---
id: immersive-media
title: "Immersive Media and VR: Feeling Like You're There"
sidebar_label: Immersive Media and VR
description: "Immersion, presence and embodiment in plain words, what VR is really good for, and how not to make people sick."
tags: [vr, ar, immersion, presence, media]
---

import { Choose, Compare } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Stand on a virtual plank high above a street. You *know* you're on a carpet, and your legs shake anyway. That gap, between what you know and what your body believes, is what immersive media is about.

## If You Only Remember Five Things

1. **Immersion is what the equipment does. Presence is what you feel.**
2. **The world must react.** A beautiful world that ignores you breaks the spell.
3. **Never move the camera without the player.** That's what makes people sick.
4. **Your virtual body changes how you act.**
5. **Use VR when being there matters.** Otherwise a video is cheaper and better.

## 1. The Words

<div className="lead">

Two words get mixed up most. **Immersion** describes the equipment, and **presence** describes the feeling.

</div>

<Compare
  caption="You can measure the first. You have to ask people about the second"
  items={[
    { level: "ok", title: "Immersion", text: "Wide view, sharp picture,\nsound from all sides,\nfollows your head", note: "A fact about the system (Slater and Wilbur)" },
    { level: "good", title: "Presence", text: "\"I'm there\"", note: "A feeling. A good book can give it too." },
  ]}
/>

| Word | Meaning |
|---|---|
| **AR** | Adds things to the real world |
| **VR** | Replaces the real world |
| **MR / XR** | A mix / all of these together |
| **3DoF** | Follows only the turning of your head |
| **6DoF** | Also follows you when you walk and lean |
| **Embodiment** | Feeling that the virtual body is yours |
| **Social presence** | Feeling that someone else is really there |

**Presence needs two things** (Mel Slater): this *place* feels real, and what *happens* feels real. If a character looks at you when you walk in, the second one jumps up.

## 2. Your Avatar Changes You

<div className="lead">

People act the way they think their avatar would. This is called the **Proteus effect**.

</div>

In a well-known study (Yee and Bailenson, 2007), people given taller avatars bargained harder, and people with more attractive ones stood closer to others.

That makes VR useful for practice, and worth some care.

**Is VR an "empathy machine"?** Partly. It can bring people closer to a story, but ten minutes in someone's shoes isn't their life, and the visitor can take the headset off.

## 3. What Is It Good For?

<div className="lead">

Use it for things that are dangerous, impossible, expensive or rare in real life.

</div>

<Choose
  caption="What is the experience for?"
  rows={[
    { when: "Dangerous", pick: "Fire drills, surgery, flying" },
    { when: "Impossible", pick: "Walking inside a cell, or ancient Rome" },
    { when: "Frightening", pick: "Treating a fear of heights, step by step" },
    { when: "Space and size matter", pick: "Looking round a building before it's built" },
    { when: "Reading facts", pick: "Not VR", why: "A page is faster and easier" },
  ]}
/>

## 4. Don't Make People Sick

<div className="lead">

**Cybersickness** happens when your eyes say "moving" and your inner ear says "standing still".

</div>

- **Let people move themselves,** or jump from point to point.
- **Keep it smooth:** at least 72 to 90 pictures a second. One stutter is felt.
- **Narrow the view** while moving, and give them something still to look at, such as a cockpit.
- **Start short,** and make stopping easy.

**After long sessions,** some people feel dizzy, a little clumsy or oddly unreal for a while. Take breaks, and don't drive straight afterwards.

## 5. Telling Stories When They Can Look Anywhere

<div className="lead">

You've lost the film director's best tool, the frame, so you guide people with sound, light and time.

</div>

- **Guide with sound and light,** not with cuts. People turn towards a noise.
- **Give them a moment to look around** before anything important happens.
- **Decide who they are:** a ghost, a visitor or a character?
- **Let them touch things.** If a door looks like it opens, it should.
- **Sound that comes from the right place** adds more than better graphics, and costs less.

## 6. Watch the Data

<div className="lead">

A headset can record how you move, where you look and what your room looks like, so collect as little as you can.

</div>

Movement alone can be enough to recognize a person. For more on data, see [Tech Ethics](./tech-ethics.md).

**Related:** [Game Design](./game-design.md).

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What's the difference between immersion and presence?", answer: "Immersion is what the system offers. Presence is the feeling of being there." },
    { ask: "What causes cybersickness?", answer: "Your eyes see movement that your inner ear doesn't feel." },
    { ask: "What is the Proteus effect?", answer: "People start to act like the avatar they're wearing." },
    { ask: "When is VR worth it?", answer: "When the real thing is dangerous, impossible, expensive or rare, or when space and size matter." },
    { ask: "How do you guide attention without a frame?", answer: "With sound, light and time to look around." },
  ]}
/>
