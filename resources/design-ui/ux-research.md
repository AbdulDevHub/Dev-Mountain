---
id: ux-research
title: "UX Research: Finding Out What People Need"
sidebar_label: UX Research
description: "Which research method to use when: interviews, watching people work, designing together, usability tests, questionnaires and accessibility."
tags: [ux, research, usability, accessibility, design-thinking]
---

import { Bars, Choose, Compare, Flow, Tiers } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

You are not your user. You know where every button is, because you put it there. UX research is how you find out what it's like for everyone else, **before** you've built the wrong thing.

## If You Only Remember Five Things

1. **Watch what people do.** It's often not what they say.
2. **Ask about last time, not about "usually" or "would you".**
3. **Five people will show you most of the big problems.** Then fix them and test again.
4. **You're testing the design, not the person.** Tell them so.
5. **Include disabled people from the start.**

<Flow
  caption="Design thinking. In real life you jump back and forth."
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

<Choose
  caption="Start from your question."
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

- **Qualitative** (words, watching) tells you *why*. Few people, much detail.
- **Quantitative** (numbers) tells you *how many*. Many people, little detail.
- Use both. Numbers show where people leave, and watching shows why.

## 2. Contextual Inquiry

Go to where they work, and be their **apprentice**: "Teach me how you do this."

1. **Context:** be there while it's happening.
2. **Partnership:** they lead, you ask as they go.
3. **Interpretation:** say what you think you see, and let them correct you.
4. **Focus:** know what you came to learn.

**Look for workarounds:** the sticky note on the screen, the list kept on paper. Each one is a missing feature.

Afterwards, write one thing you saw on each note and **group them until themes appear** (an *affinity diagram*).

## 3. Asking Good Questions

<Compare
  caption="People want to be nice, and they guess badly about the future."
  items={[
    { level: "bad", title: "Leading", text: "\"Don't you find\nthis easy?\"\n\"Would you use this?\"" },
    { level: "good", title: "Open", text: "\"Tell me about the last\ntime you did this.\"\n\"What happened next?\"" },
  ]}
/>

Stay quiet after an answer. The best part often comes next.

## 4. Designing Together

**Participatory design** started in Scandinavia in the 1970s, with workers who wanted a say in the tools being brought into their jobs. The idea: **people affected by a design should help to make it.**

- Bring things to make with: paper, stickers, cut-out buttons, clay.
- **Bodystorming:** act it out in the room.
- Be honest about what can still change. Asking and then ignoring the answers is worse than not asking.
- Pay people for their time, and see who isn't in the room.

## 5. Usability Testing

Give them a task, not instructions: "You want to return these shoes", not "click Returns". Ask them to think out loud. Then be quiet.

**Measure:** did they finish, how long it took, how many mistakes, and how they felt.

**No users around?** Go through Nielsen's ten rules of thumb yourself (a *heuristic evaluation*). The ones that catch most: show what's happening, use their words, allow undo, be consistent, prevent mistakes, and explain errors in plain language.

### Questionnaires

| Name | Measures | Size |
|---|---|---|
| **SUS** | How usable the whole thing feels | 10 questions |
| **PSSUQ** | Usefulness, information and interface | 16 questions |
| **NASA-TLX** | How hard the task was: mental, physical, time pressure, own performance, effort, frustration | 6 scales |

**Scoring SUS:** for odd questions take the answer minus 1, for even ones take 5 minus the answer. Add up, and multiply by 2.5.

```python
def sus(answers):                      # ten answers from 1 to 5
    points = [a - 1 if i % 2 == 0 else 5 - a for i, a in enumerate(answers)]
    return sum(points) * 2.5

sus([4, 2, 4, 1, 5, 2, 4, 2, 4, 2])  # 80.0
```

It's **not a percentage**.

<Bars
  caption="What a SUS score roughly means. 68 is about average."
  bars={[
    { label: "Poor", value: 50, display: "around 50" },
    { label: "Average", value: 68, display: "68" },
    { label: "Very good", value: 80, display: "80 and up" },
  ]}
/>

<details>
<summary>Measuring the body: heart rate, sweat and eyes</summary>

These catch stress that people don't mention.

| Signal | Hints at |
|---|---|
| **Heart rate variability** | Lower often means more stress or effort |
| **Skin conductance** | Sweat: how excited or alert, but not whether it's good or bad |
| **Eye tracking** | Where they look, and for how long |

Always measure a calm start first (a *baseline*), and combine it with a question. A fast heart may just be the stairs.

</details>

## 6. Accessibility

Disability often comes from the design, not from the person: stairs are a problem, a ramp isn't. And everyone is limited sometimes: a broken arm, bright sun, a baby on one arm.

<Tiers
  caption="The web standard (WCAG) in four words: POUR."
  tiers={[
    { range: "Perceivable", title: "Can they notice it?", note: "Text for images, captions, contrast of at least 4.5 to 1", level: "good" },
    { range: "Operable", title: "Can they use it?", note: "Everything works with a keyboard, with a visible focus", level: "good" },
    { range: "Understandable", title: "Is it clear?", note: "Plain words, helpful errors", level: "good" },
    { range: "Robust", title: "Does it work with their tools?", note: "Real buttons and headings, so screen readers understand", level: "good" },
  ]}
/>

**A two-minute check:** put the mouse away and use only Tab, Enter and the arrow keys. Then zoom to 200%.

For tools that help, see [Accessibility Tools](../quality-testing-performance/accessibility-tools.md). Automatic checkers find only some of the problems. Pretending to be blind for an hour isn't research either: ask people who are.

## 7. Be Decent

- Say what you'll record and why, and get a clear yes.
- They can stop at any time, without a reason.
- Keep names apart from notes, and delete recordings when you're done.

More in [Tech Ethics](../digital-media/tech-ethics.md).

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "Why is 'Would you use this?' a bad question?", answer: "People are polite and guess badly about the future. Ask about the last time they did it." },
    { ask: "What is contextual inquiry?", answer: "Watching people do their own work, where they do it, and asking as they go." },
    { ask: "What's an average SUS score?", answer: "About 68. It's not a percentage." },
    { ask: "How many people do you need for a small usability test?", answer: "About five, then fix things and test again." },
    { ask: "What does POUR stand for?", answer: "Perceivable, operable, understandable, robust." },
  ]}
/>
