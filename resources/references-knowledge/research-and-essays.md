---
id: research-and-essays
title: "Research and Essays: From Question to Finished Paper"
sidebar_label: Research and Essays
description: "Find a question, read papers quickly, build an argument, use sources honestly and edit your writing."
tags: [writing, research, essays, academic, citations]
---

import { Choose, Compare, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

An essay is **one claim, and the reasons to believe it.** Everything that doesn't help the claim can go.

<Flow
  caption="Most of the work happens before the first good sentence."
  steps={[
    { title: "Question", note: "Narrow, and not yes or no" },
    { title: "Read", note: "And take notes in your own words" },
    { title: "Claim", note: "Your answer, in one sentence" },
    { title: "Outline", note: "One reason for each paragraph" },
    { title: "Draft", note: "Quick and bad is fine" },
    { title: "Edit", note: "Big things first" },
  ]}
/>

## If You Only Remember Five Things

1. **A thesis is something a sensible person could disagree with.**
2. **One paragraph, one point.** Say it first.
3. **Don't just drop in a quote. Say what it shows.**
4. **Read a paper in three passes,** not from start to finish.
5. **Note where it came from the moment you write it down.**

## 1. A Question and a Claim

<div className="lead">

A topic is what you write about. A thesis is what you say about it, and someone could disagree.

</div>

<Compare
  caption="From a topic to a thesis."
  items={[
    { level: "bad", title: "A topic", text: "Social media\nand teenagers" },
    { level: "warn", title: "A fact", text: "Many teenagers use\nsocial media", note: "Nobody would disagree" },
    { level: "good", title: "A thesis", text: "Schools should teach how\nfeeds work, because bans only\nmove the problem home" },
  ]}
/>

## 2. Reading a Paper

<div className="lead">

Read it three times, a little deeper each time, and stop as soon as you know it's no use to you.

</div>

1. **Five minutes:** title, abstract, headings, conclusion. Is it any use to me?
2. **Half an hour:** introduction, pictures and results. What did they find?
3. **As long as it takes:** the method. Do I believe it?

**Take four notes:** what they ask, what they did, what they found, and what I think.

**Who said it?** *Peer-reviewed* means other experts checked it. Look at who paid, how old it is, and whether others agree. One good paper gives you ten more: follow its references, and look up who has cited it since.

## 3. Kinds of Research

<div className="lead">

Numbers tell you how many, and interviews tell you why.

</div>

<Choose
  caption="What are you asking?"
  rows={[
    { when: "How many? Is there a link?", pick: "Quantitative", why: "Surveys, experiments, numbers" },
    { when: "Why? What is it like?", pick: "Qualitative", why: "Interviews, watching, themes" },
    { when: "Both", pick: "Mixed methods" },
    { when: "What do we know already?", pick: "Literature review", why: "Group it by idea, not one paper after another" },
  ]}
/>

- **Reliable:** you'd get the same again. **Valid:** it measures what you think it does. A broken scale can be reliable and wrong.
- **Two things that go together don't have to cause each other.** Ice cream and drowning both go up in summer.
- **Who was asked?** 200 students from one university aren't "people".
- **p-value under 0.05:** a result like this would be rare if there were really no effect. It doesn't say that the effect is big, or that you're 95% sure.

## 4. Building It

<div className="lead">

Say why it matters, make one point in each paragraph, answer the best argument against you, then say what it all means.

</div>

**The introduction** moves in three steps (John Swales' *CARS* model):

1. **Why it matters:** what people know already.
2. **The gap:** what's missing or wrong.
3. **Your part:** how you fill it. That's your thesis.

**Each paragraph:** point, evidence, what it shows, link to the next.

**Take on the best argument against you.** Say it fairly, then answer it. It makes you more believable.

**The conclusion** answers "so what?" Don't just repeat yourself.

## 5. Using Sources

<div className="lead">

If the idea isn't yours, say whose it is, even when the words are your own.

</div>

<div className="stack">

| | What it is | Cite it? |
|---|---|---|
| **Quote** | Their exact words, in quotation marks | Yes |
| **Paraphrase** | One idea, fully in your own words | **Yes** |
| **Summary** | The whole thing in short | Yes |
| **Common knowledge** | "Water boils at 100 °C" | No |

</div>

**Swapping a few words isn't paraphrasing.** Close the source, explain it to a friend, write that down, then check it.

Use [Zotero](https://www.zotero.org/) to collect sources and make the list at the end. For styles such as APA and MLA, [Purdue OWL](https://owl.purdue.edu/) has examples of everything.

## 6. Editing

<div className="lead">

Fix the big things first. There's no point in polishing a paragraph you're going to delete.

</div>

1. **Argument:** write down the point of each paragraph. Does that list make sense by itself?
2. **Paragraphs:** one point each?
3. **Sentences:** read it out loud. Where you stumble, fix it.
4. **Spelling and references:** last.

| Instead of | Write |
|---|---|
| due to the fact that | because |
| in order to | to |
| it is important to note that | (nothing) |
| conducted an analysis of | analysed |

**Be as sure as your evidence.** "Suggests" and "may" are honest when you aren't certain. Three of them in one sentence is hiding.

**Asking a friend to read it?** Ask for something specific: "Where did you get lost?" beats "Is it good?"

## 7. Know Who You're Writing For

<div className="lead">

A lab report, a blog post and a grant application have different rules, because different groups read them.

</div>

Before writing in a new form, read three good ones and note what they share. That group, with its own words and habits, is called a **discourse community**.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What makes a sentence a thesis?", answer: "A sensible person could disagree with it, and you can back it up." },
    { ask: "What are the three steps of an introduction?", answer: "Why it matters, what's missing, and how you fill the gap." },
    { ask: "Do you have to cite a paraphrase?", answer: "Yes. The words are yours but the idea isn't." },
    { ask: "What's the difference between reliable and valid?", answer: "Reliable gives the same result again. Valid measures the right thing." },
    { ask: "What do you edit first?", answer: "The argument, then paragraphs, then sentences, then spelling." },
  ]}
/>
