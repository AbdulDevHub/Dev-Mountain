---
id: tech-ethics
title: "Tech Ethics: Should We Build It?"
sidebar_label: Tech Ethics
description: "How to think through right and wrong in software: biased algorithms, dark patterns, privacy, and machines that make decisions."
tags: [ethics, ai, bias, privacy, dark-patterns]
---

import { Choose, Compare, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Engineers ask "can we build it?" Ethics asks **"should we, and who pays if it goes wrong?"** Software makes the same decision millions of times, so a small unfairness becomes a very big one.

## If You Only Remember Five Things

1. **No system is neutral.** Someone chose the data, the goal and the defaults.
2. **Biased data in, biased decisions out,** now with the look of maths.
3. **Ask who is missing** from the data, from the tests and from the room.
4. **If people wouldn't choose it when they understood it, it's a trick.**
5. **"The algorithm decided" is never an answer.** A person must be responsible.

## 1. Four Ways to Think About Right and Wrong

<div className="lead">

Look at a choice through four lenses: what happens, which lines you'd cross, what a good person would do, and who depends on you.

</div>

<Choose
  caption="They often disagree. Trying all four shows you what you missed."
  rows={[
    { when: "Consequences", pick: "What does the most good and least harm?", why: "Weak spot: a few people can be sacrificed for the many" },
    { when: "Duties and rights", pick: "Is there a line we must not cross?", why: "Weak spot: rules can clash" },
    { when: "Character", pick: "What would a good person do?", why: "Weak spot: vague when you need an answer today" },
    { when: "Care", pick: "Who depends on us, and what do they need?", why: "Weak spot: hard to use for millions of strangers" },
  ]}
/>

**Saying "every culture is different" doesn't end the talk.** You can respect other views and still give reasons for yours.

## 2. How Bias Gets In

<div className="lead">

Bias rarely comes from one bad line of code. It enters with the data, the goal and the way people use the result.

</div>

<Flow
  caption="It can enter at every step, and the last arrow makes it worse."
  loop="Its decisions become the next data"
  steps={[
    { title: "The world", note: "Already unfair" },
    { title: "The data", note: "Some people are missing" },
    { title: "The goal", note: "Measures the wrong thing" },
    { title: "The use", note: "Trusted too much" },
  ]}
/>

<div className="stack">

| Real case | What went wrong |
|---|---|
| **Face analysis** (Gender Shades study, 2018) | Commercial systems were wrong up to about 35% of the time for darker-skinned women, and under 1% for lighter-skinned men. The data was mostly lighter faces. |
| **A hiring tool** (Amazon, reported in 2018) | It learned from past hiring, which was mostly men, and marked down CVs that mentioned "women's". It was scrapped. |
| **Health care in the US** (2019 study) | It used past *cost* to stand for *need*. Less had been spent on Black patients, so they were scored as healthier than they were. |

</div>

**Leaving out race or gender doesn't fix it.** A postal code or a school name can give it away.

### What Does "Fair" Mean?

- The same share of each group is accepted.
- People who deserve a yes are equally likely to get one in each group.
- A score of 80% means the same for everybody.

**You usually can't have all of these at once** if the groups start from different places. So choosing one is a human decision, not a technical one. Say which one you chose, and why.

## 3. Persuasion and Tricks

<div className="lead">

Persuasion is open about its aim and lets you say no. A **dark pattern** hides something, or makes no difficult.

</div>

<Compare
  caption="Both change what people do. One respects them."
  items={[
    { level: "good", title: "Persuasion", text: "Open about its aim.\nEasy to say no.", note: "A reminder you asked for" },
    { level: "bad", title: "Dark pattern", text: "Hides something, or\nmakes no difficult", note: "Joining takes one click, leaving takes a phone call" },
  ]}
/>

**Common tricks:** fake countdowns, hidden costs at the end, boxes already ticked, "No thanks, I hate saving money", and random rewards that keep you scrolling (the same trick as a slot machine). They hit hardest on children, tired people, and those who find it hard to resist.

**A simple test:** would you be happy to explain the design to the person it's used on?

## 4. Privacy

<div className="lead">

**Privacy means that information flows the way people expect in that setting.** The same fact in the wrong place is a harm.

</div>

"It's public anyway" misses the point. You tell your doctor things you wouldn't tell your boss. Helen Nissenbaum calls this *contextual integrity*.

- Collect only what you need, and delete it when you're done.
- Ask in plain words, with a real choice to say no.
- Data with the names removed can often be matched back to people.

More on the practical side: [Learn Cybersecurity](../security-privacy/learn-cybersecurity.md).

## 5. Machines That Decide

<div className="lead">

When a machine makes the decision, a person should still answer for it.

</div>

**A robot isn't one thing.** It's people, companies, data and rules, with a machine at the end. That's a **socio-technical system**, and it's why blame gets lost: everyone points at someone else.

The sharpest case is weapons that choose their own targets.

| For | Against |
|---|---|
| Fewer soldiers at risk | Starting a war becomes easier |
| A machine doesn't panic or take revenge | It can't understand a surrender, or mercy |
| Faster than a person | Mistakes happen faster too, and nobody clearly answers for them |

The usual demand is **meaningful human control**: a person who understands, has time to think, and can say stop. Clicking "OK" on whatever the machine says doesn't count.

**It applies to small things as well.** Lean on a helper for everything, and the skill fades: map reading, writing, deciding.

## 6. A Checklist Before You Ship

<div className="lead">

Seven questions to answer while you can still change the design.

</div>

1. Who could this hurt, even if it works perfectly?
2. Who isn't in our data, or in this room?
3. Does it work equally well for different groups? **Did we measure it?**
4. Can someone understand the decision, and appeal it?
5. How could a bad person use this?
6. Who is responsible, by name?
7. Can we switch it off?

For how these models work, see [Machine Learning Basics](../machine-learning/machine-learning-basics.md).

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "Why isn't an algorithm neutral?", answer: "People chose its data, its goal and its defaults." },
    { ask: "Why doesn't removing race from the data fix bias?", answer: "Other things, such as a postal code, can stand in for it." },
    { ask: "What makes something a dark pattern?", answer: "It works by hiding something or by making it hard to say no." },
    { ask: "What is contextual integrity?", answer: "Information should only flow the way people expect in the setting where they shared it." },
    { ask: "What does meaningful human control need?", answer: "A person who understands, has time to think, and can stop it." },
  ]}
/>
