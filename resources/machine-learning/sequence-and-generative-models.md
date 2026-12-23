---
id: sequence-and-generative-models
title: "Text and Generative Models: RNNs to Transformers"
sidebar_label: Text and Generative Models
description: "How models read and write text, why transformers replaced RNNs, what attention does, and how machines make new pictures."
tags: [machine-learning, deep-learning, transformers, attention, generative-ai]
---

import { Bars, Choose, Compare, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Order matters in a sentence: "dog bites man" isn't "man bites dog". These models handle things that come in order, and some can make new ones.

A chatbot does one simple thing again and again: **guess the next word.**

<Flow
  caption="Each new word is added to the text, and the model reads it all again."
  loop="Until it's finished"
  steps={[
    { title: "The text so far", note: "\"The cat sat on the\"" },
    { title: "The model", note: "Gives every word a chance" },
    { title: "Pick one", note: "\"mat\"" },
    { title: "Add it to the text" },
  ]}
/>

New to networks? Read [Neural Networks](./neural-networks.md) first.

## If You Only Remember Five Things

1. **An RNN reads one word at a time** and carries a small memory. It forgets the start of long texts.
2. **Attention** lets each word look directly at every other word.
3. **A transformer is attention plus ordinary layers, stacked.** It reads everything at once, so it trains fast.
4. **ChatGPT, Claude and Gemini are transformers** trained to guess the next piece of text.
5. **Making pictures** is usually done by removing noise, a little at a time.

## 1. Turning Words Into Numbers

Text is cut into **tokens** (words or pieces of words). Each one becomes a list of numbers called an **embedding**. Words with similar meanings get similar numbers, so "cat" lands near "kitten". There's more in [RAG Fundamentals](../ai-systems/rag-fundamentals.md).

## 2. RNNs: Reading With a Small Memory

A **recurrent neural network** reads left to right. After each word it updates one summary, the **hidden state**, and uses the same weights each time.

It's like retelling a story while you hear it, and you're allowed only one sticky note.

**The trouble:** learning goes backwards through every word, multiplying at each step.

<Compare
  caption="Multiply by the same number 50 times and see where you end up."
  items={[
    { level: "warn", title: "A bit under 1", text: "0.9 fifty times\n= 0.005", note: "Vanishing: the start of the text teaches nothing" },
    { level: "bad", title: "A bit over 1", text: "1.1 fifty times\n= 117", note: "Exploding: the weights fly off" },
  ]}
/>

- **Exploding?** Cap the size of each step (**gradient clipping**).
- **Vanishing?** Use an **LSTM** or **GRU**. They add small gates that decide what to keep, what to forget and what to show, so a memory can survive for longer.

## 3. Attention

In "The animal didn't cross the street because **it** was tired", what does "it" mean? You glance back and settle on "animal". Attention does that glance.

<Bars
  caption="Where 'it' looks, as an example. The amounts add up to 100%."
  bars={[
    { label: "animal", value: 72, display: "72%" },
    { label: "street", value: 13, display: "13%" },
    { label: "tired", value: 10, display: "10%" },
    { label: "the rest", value: 5, display: "5%" },
  ]}
/>

Think of a library. Every word makes three things:

| Name | Like |
|---|---|
| **Query** | What I'm looking for |
| **Key** | The label on my spine |
| **Value** | What I actually contain |

Compare my query with everyone's key, turn the matches into percentages, and mix the values in those amounts.

```python
import numpy as np

def attention(Q, K, V):
    match = Q @ K.T / np.sqrt(K.shape[-1])           # how well each pair fits
    match -= match.max(axis=-1, keepdims=True)
    share = np.exp(match)
    share /= share.sum(axis=-1, keepdims=True)       # percentages
    return share @ V                                 # a mix of the values

attention(np.array([[9, 0]]), np.array([[9, 0], [0, 9]]), np.array([[1.0], [5.0]])).round(2).tolist()  # [[1.0]]
```

The query matched the first key, so it got almost all of the first value.

## 4. Transformers

A **transformer** block is attention (words share information), then an ordinary small network (each word thinks alone), with shortcuts around both. Stack many of them.

| Part | Why it's there |
|---|---|
| **Several heads** | Each looks for something different: grammar, names, who did what |
| **Position information** | Attention alone doesn't know the order, so it has to be added |
| **A mask** | When writing, hide the words that come later. No peeking. |
| **Shortcuts and normalization** | So that very deep stacks still train |

**Why they won:** an RNN has to go word by word. A transformer handles the whole text at the same time, which is just what GPUs are good at.

**The price:** every word looks at every word, so twice the text is about four times the attention work.

<Choose
  caption="The three shapes."
  rows={[
    { when: "Understand or sort text", pick: "Encoder only", why: "BERT. Reads both ways." },
    { when: "Write text", pick: "Decoder only", why: "GPT, Claude, Llama. Only looks back." },
    { when: "Turn one text into another", pick: "Encoder and decoder", why: "The original one, made for translation" },
  ]}
/>

<details>
<summary>From "next word" to a helpful assistant</summary>

1. **Pretraining:** guess the next token on a huge amount of text. It learns grammar, facts and patterns.
2. **Instruction tuning:** examples of good answers to real requests.
3. **Learning from preferences:** people, or another model, say which of two answers is better, and it learns to give more of those.

It's trained to write *likely* text, not *true* text. That's why it can make things up with confidence.

</details>

<details>
<summary>Temperature: how adventurous?</summary>

The model gives every token a chance. **Temperature** near 0 nearly always takes the most likely one, which is steady and a bit dull. Higher values take more risks. More in [Prompt Engineering](../ai-systems/prompt-engineering-fundamentals.md).

</details>

## 5. Making New Things

| Kind | The idea | Known for |
|---|---|---|
| **Autoencoder** | Squeeze a picture into a few numbers, then rebuild it | Compression, spotting odd ones out |
| **VAE** | The same, but the few numbers are kept smooth, so you can pick new ones | Blending faces |
| **GAN** | A forger and a detective train against each other | Sharp faces, but hard to train |
| **Diffusion** | Learn to remove noise, then start from pure noise | Stable Diffusion and most image tools |

**The usual GAN problem is mode collapse:** the forger finds one fake that works and makes it over and over.

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "Why do RNNs forget the start of a long text?", answer: "Learning is multiplied at every step on the way back, so it shrinks to almost nothing." },
    { ask: "What does attention do?", answer: "It lets each word look at every other word and take in more from the ones that matter to it." },
    { ask: "What are query, key and value?", answer: "What I'm looking for, the label others can match, and the content I hand over." },
    { ask: "Why did transformers replace RNNs?", answer: "They read all the words at once, so they train much faster and link words that are far apart." },
    { ask: "Why can a chatbot be confidently wrong?", answer: "It's trained to write likely text, not to check that it's true." },
  ]}
/>
