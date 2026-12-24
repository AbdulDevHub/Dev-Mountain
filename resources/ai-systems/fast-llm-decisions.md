---
id: fast-llm-decisions
title: Fast Decisions from an LLM
sidebar_label: Fast LLM Decisions
description: "When you only need a label or a yes, read the model's first scores instead of letting it write. How prefill-only decisions work, with code and the traps."
tags: [llm, inference, kv-cache, classification, pytorch]
---

import { Choose, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Ask someone "spam or not?" and you don't want an essay. You can see the answer on their face before they speak. An AI model is the same: after it has read your question, it already has a **score for every possible next word**. Read those scores, and it never has to write anything.

<Flow
  play
  caption="Reading happens once. Writing repeats for every single word, and that's the part you skip."
  steps={[
    { title: "Read it all", note: "One pass, called prefill" },
    { title: "Look at the scores", note: "A for spam, B for not spam" },
    { title: "Take the highest", note: "Done, without writing a word" },
  ]}
/>

## If You Only Remember Five Things

1. **A model works in two parts:** it reads (**prefill**), then writes one piece at a time (**decode**).
2. **For a choice, a score or a yes/no, you only need the reading part.**
3. **Give each option a short label,** such as A, B and C, and compare only those scores.
4. **The scores aren't real odds.** "0.9" doesn't mean right 9 times out of 10 until you've checked.
5. **Many questions about one text? Read the text once** and keep the model's notes (the **KV cache**).

## 1. When It Helps

<div className="lead">

Use it for lots of small decisions. For anything that needs explaining, let the model write.

</div>

<Choose
  rows={[
    { when: "Which of these is it?", pick: "Choice", why: "Billing, bug or feedback" },
    { when: "How much, from low to high?", pick: "Score", why: "How angry is this customer, from 1 to 5?" },
    { when: "Yes or no?", pick: "Yes/no", why: "Is this spam?" },
    { when: "It needs steps or reasons", pick: "Let it write", why: "Thinking happens while it writes" },
  ]}
  caption="What kind of answer do you need?"
/>

You also get no broken JSON and no surprise answers, because it can only pick from your list.

## 2. How to Do It

<div className="lead">

Put the options in the prompt, run the model once, and compare the scores of the labels.

</div>

```python
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

name = "Qwen/Qwen3-0.6B"
tokenizer = AutoTokenizer.from_pretrained(name)
model = AutoModelForCausalLM.from_pretrained(name).eval()


def decide(text, options):
    labels = "ABCDEFGH"[: len(options)]
    menu = "\n".join(f"{a}. {o}" for a, o in zip(labels, options))
    prompt = f"{text}\n\nWhich one fits best?\n{menu}\n\nAnswer:"

    ids = tokenizer(prompt, return_tensors="pt").input_ids
    with torch.inference_mode():
        scores = model(ids).logits[0, -1]  # one score for every word it knows

    pieces = [tokenizer.encode(f" {a}", add_special_tokens=False) for a in labels]
    assert all(len(p) == 1 for p in pieces), "Each label must be one token"

    chances = scores[[p[0] for p in pieces]].softmax(dim=0)
    return dict(zip(options, chances.tolist()))


decide("My card was charged twice!", ["Billing", "Bug", "Feedback"])
```

- **A token** is a piece of a word, and the model reads and writes in tokens.
- **`logits[0, -1]`** is the row after the last token: what it would write next.
- **`softmax`** turns the scores into numbers that add up to 1, over your options only.

**Using an API instead?** Ask for one token, and turn on `logprobs` and `top_logprobs` if your provider has them. `logprobs` alone scores only the word it picked, and `top_logprobs` adds the runners-up.

## 3. Traps

<div className="lead">

Test it on 50 examples where you know the answer. These four go wrong most.

</div>

<div className="stack">

| Trap | Why | Fix |
| --- | --- | --- |
| Options that start the same | "fraud" and "fraud review" share their first token | Use labels such as A and B |
| It likes one letter | Models often prefer A, or the first option | Shuffle the options, ask again, and average |
| None of them fit | It must pick something from your list | Add "None of these" |
| It sounds too sure | The scores aren't checked against real life | Compare with known answers, then set your own limit |

</div>

## 4. Many Questions, One Text

<div className="lead">

Put the long text **first** and the question last. The model's notes on the text can then be used again.

</div>

<Flow
  play
  caption="Ten questions about one contract. The contract is read only once."
  steps={[
    { title: "Read the contract", note: "Slow, but only once" },
    { title: "Keep the notes", note: "The KV cache" },
    { title: "Add question 1", note: "Only a few new tokens" },
    { title: "Add question 2", note: "To a fresh copy of the notes" },
  ]}
/>

Start each question from the *original* notes. Otherwise question 2 also sees question 1, and the answers change with the order. APIs call this **prompt caching**. It works as long as the start of the prompt stays exactly the same and is long enough. Some do it by themselves, and with others, such as Claude's, you switch it on.

<details>
<summary>Two Kinds of Model</summary>

| | Reads | Good for |
| --- | --- | --- |
| **Decoder** (GPT, Qwen, Llama) | Left to right | Many questions about one long text, because the notes can be kept |
| **Encoder** (BERT) | Both ways at once | One short text and a fixed list of labels. Small and quick |

An encoder usually needs training on your own examples first. It has to read everything again for each new question, because every word looks at every other word.

</details>

<details>
<summary>Making It Better with Training</summary>

- **Distillation:** a big, slow model labels thousands of examples, and a small, fast one learns to copy its chances, not only its final answer.
- **For scores from low to high,** punish a near miss less than a wild one. If the right answer is 5, then 4 is better than 1. A measure that does this is the **ranked probability score**.

</details>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What's the difference between prefill and decode?", answer: "Prefill reads the whole prompt in one go. Decode writes one token at a time." },
    { ask: "Why use A, B and C instead of the option names?", answer: "Names can start with the same token, and then their scores can't be told apart." },
    { ask: "Does 0.9 mean it's right 9 times out of 10?", answer: "No. Check it against known answers first." },
    { ask: "Why put the long text first?", answer: "The model's notes on it can be used again for every question." },
  ]}
/>

**Watch it explained:** [Prefill-Only Inference and Decision Models from Scratch](https://www.youtube.com/watch?v=aZglGvBPQGs) (freeCodeCamp.org, 1 hour 25 minutes, 2026). It's for people who already know PyTorch and how transformers work.

**Related:** [Local Model Guide](./local-model-guide.md) and [PyTorch](../machine-learning/pytorch.md).
