---
id: ux-research
title: "UX Research: Finding Out What People Need"
sidebar_label: UX Research
description: "Which research method to use when: interviews, watching people work, designing together, usability tests, questionnaires and accessibility."
tags: [ux, research, usability, accessibility, design-thinking]
---

import { Bars, Choose, Compare, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

You are not your user, because you know where every button is: you put it there. UX research is how you find out what it's like for everyone else, **before** you've built the wrong thing.

About to talk to people? Read [Asking Good Questions](#3-asking-good-questions) first.

## If You Only Remember Five Things

1. **Watch what people do,** because it's often not what they say.
2. **Ask about last time, not about "usually" or "would you".**
3. **Five people will show you most of the big problems,** so fix those and then test again.
4. **You're testing the design, not the person,** and it helps to tell them so.
5. **Include disabled people from the start.**

<Flow
  caption="Design thinking. In real life you jump back and forth."
  play
  loop="Learn and go again"
  steps={[
    { title: "Empathize", note: "Watch and listen" },
    { title: "Define", note: "Name the real problem" },
    { title: "Ideate", note: "Many ideas, judge later" },
    { title: "Prototype", note: "Rough and quick" },
    { title: "Test", note: "With real people" },
  ]}
/>

## 1. Which Method?

<div className="lead">

Start from your question. Watching and talking tells you **why**, and counting tells you **how many**.

</div>

<Choose
  caption="What do you want to know?"
  rows={[
    { when: "How do they really work?", pick: "Contextual inquiry", why: "Watch them where they do it" },
    { when: "Why do they do that?", pick: "Interview" },
    { when: "What happens over weeks?", pick: "Diary study", why: "Short notes, day by day" },
    { when: "What would they build?", pick: "Participatory design", why: "Make it together" },
    { when: "Can they use it?", pick: "Usability test" },
    { when: "How many people?", pick: "Survey or analytics" },
    { when: "Which one works better?", pick: "A/B test", why: "Needs a lot of visitors" },
  ]}
/>

<div className="stack">

| Kind | Made of | People | Tells you |
|---|---|---|---|
| **Qualitative** | Words and watching | A few | Why |
| **Quantitative** | Numbers | Many | How many |

</div>

Use both, because numbers show where people leave and watching shows why.

## 2. Contextual Inquiry

<div className="lead">

Go to where people work, and be their **apprentice**: "Teach me how you do this."

</div>

It has four parts:

- **Context:** be there while it's happening.
- **Partnership:** they lead, and you ask questions as they go.
- **Interpretation:** say what you think you see, and let them correct you.
- **Focus:** know what you came to learn.

**Look for workarounds,** such as a sticky note on the screen or a list kept on paper. Each one is a missing feature.

Afterwards, write one thing you saw on each note and **group them until themes appear** (an *affinity diagram*).

## 3. Asking Good Questions

<div className="lead">

Ask about something that really happened, then stay quiet. The best part often comes after a pause.

</div>

<Compare
  caption="People want to be nice, and they guess badly about the future."
  items={[
    { level: "bad", title: "Leading", text: "\"Don't you find\nthis easy?\"\n\"Would you use this?\"" },
    { level: "good", title: "Open", text: "\"Tell me about the last\ntime you did this.\"\n\"What happened next?\"" },
  ]}
/>

## 4. Designing Together

<div className="lead">

**People affected by a design should help to make it.** That's the idea behind participatory design.

</div>

It started in Scandinavia in the 1970s, with workers who wanted a say in the tools being brought into their jobs.

- **Bring things to make with,** such as paper, stickers, cut-out buttons or clay.
- **Act it out in the room,** which is called *bodystorming*.
- **Say what can still change.** Asking and then ignoring the answers is worse than not asking.
- **Pay people for their time,** and notice who isn't in the room.

## 5. Usability Testing

<div className="lead">

Give people a task instead of instructions, ask them to think out loud, and then be quiet.

</div>

<Compare
  caption="The task says what they want, and leaves the how to them."
  items={[
    { level: "bad", title: "Instructions", text: "\"Click Returns,\nthen pick the shoes.\"" },
    { level: "good", title: "A task", text: "\"You want to return\nthese shoes.\"" },
  ]}
/>

**What to measure:** whether they finished, how long it took, how many mistakes they made, and how they felt.

### No Users Around?

Go through Nielsen's ten rules of thumb yourself, which is called a *heuristic evaluation*. These six catch the most:

- Show what's happening
- Use their words
- Allow undo
- Be consistent
- Prevent mistakes
- Explain errors in plain language

### Questionnaires

<div className="stack">

| Name | Measures | Size |
|---|---|---|
| **SUS** | How usable the whole thing feels | 10 questions |
| **PSSUQ** | Usefulness, information and interface | 16 questions |
| **NASA-TLX** | How hard the task was: mental, physical, time pressure, own performance, effort, frustration | 6 scales |

</div>

**To score SUS,** take the answer minus 1 for odd questions, and 5 minus the answer for even ones. Add them all up, and multiply by 2.5:

```python
def sus(answers):    # ten answers from 1 to 5
    odd = [a - 1 for a in answers[0::2]]
    even = [5 - a for a in answers[1::2]]
    return sum(odd + even) * 2.5

sus([4, 2, 4, 1, 5, 2, 4, 2, 4, 2])  # 80.0
```

It looks like a percentage, but it **isn't one**:

<Bars
  caption="What a SUS score roughly means. 68 is about average."
  bars={[
    { label: "Poor", value: 50, display: "around 50" },
    { label: "Average", value: 68, display: "68" },
    { label: "Very good", value: 80, display: "80 and up" },
  ]}
/>

<details>
<summary>Measuring the Body: Heart Rate, Sweat and Eyes</summary>

These catch stress that people don't mention.

| Signal | Hints at |
|---|---|
| **Heart rate variability** | Lower often means more stress or effort |
| **Skin conductance** | Sweat: how excited or alert, but not whether it's good or bad |
| **Eye tracking** | Where they look, and for how long |

Always measure a calm start first (a *baseline*), and combine it with a question. A fast heart may just be the stairs.

</details>

## 6. Accessibility

<div className="lead">

Disability often comes from the design, not from the person: stairs are a problem, and a ramp isn't.

</div>

Everyone is limited sometimes, whether by a broken arm, bright sun or a baby on one arm. The web standard (WCAG) sums up what to do in four words, **POUR**:

<div className="stack">

| Word | Ask | For example |
|---|---|---|
| **Perceivable** | Can they notice it? | Text for images, captions, contrast of at least 4.5 to 1 |
| **Operable** | Can they use it? | Everything works with a keyboard, with a visible focus |
| **Understandable** | Is it clear? | Plain words, helpful errors |
| **Robust** | Does it work with their tools? | Real buttons and headings, so screen readers understand |

</div>

**A two-minute check:** put the mouse away and use only Tab, Enter and the arrow keys. Then zoom to 200%.

Automatic checkers find only some of the problems, and pretending to be blind for an hour isn't research either, so ask people who are. For tools that help, see [Accessibility Tools](../quality-testing-performance/accessibility-tools.md).

## 7. Be Decent

<div className="lead">

Say what you'll record and why, and get a clear yes before you start.

</div>

- They can stop at any time, without a reason.
- Keep names apart from notes, and delete recordings when you're done.

More in [Tech Ethics](../digital-media/tech-ethics.md).

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "Why is 'Would you use this?' a bad question?", answer: "People are polite, and they guess badly about the future. Ask about the last time they did it instead." },
    { ask: "What is contextual inquiry?", answer: "Watching people do their own work, where they do it, and asking as they go." },
    { ask: "What's an average SUS score?", answer: "About 68. It's not a percentage." },
    { ask: "How many people do you need for a small usability test?", answer: "About five, then fix things and test again." },
    { ask: "What does POUR stand for?", answer: "Perceivable, operable, understandable, robust." },
  ]}
/>
