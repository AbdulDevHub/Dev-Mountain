---
title: RAG Fundamentals
sidebar_label: RAG
description: How to let an AI answer from your own documents, in plain words, with diagrams for searching by meaning, chunking and the full pipeline.
tags: [rag, langchain, embeddings, vector-db, ai-agents]
---

import { Flow, Compare, Choose, WordMap } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

An AI only knows what it was trained on, so it has never seen your company's holiday policy or your notes. **RAG** fixes that by finding the right page and handing it over with your question. It turns a closed-book exam into an **open-book exam**.

<Flow
  play
  caption="RAG stands for the last three steps: Retrieval, Augmented, Generation."
  steps={[
    { title: "You ask", note: "\"How much can I claim for a desk?\"" },
    { title: "Find", note: "Search the documents for the right part" },
    { title: "Add", note: "Paste that part next to the question" },
    { title: "Answer", note: "\"Up to $500, once\"" },
  ]}
/>

## If You Only Remember Five Things

1. **RAG is an open-book exam,** where the AI reads the page and then answers.
2. **It searches by meaning, not exact words,** so "allowance" finds "reimbursement".
3. **Documents are cut into small pieces first**, so it can find just the part it needs.
4. **To update what it knows, update the documents.** You don't have to retrain anything.
5. **If the answer is wrong, check the search first,** because it often found the wrong page.

## 1. Is RAG What I Need?

<div className="lead">

Try the simple way first. If the text is short enough, paste it in and skip RAG.

</div>

<Choose
  caption="What are you trying to add?"
  rows={[
    { when: "The text is short enough to paste in", pick: "Just put it in the prompt", why: "Quickest and cheapest" },
    { when: "There are lots of facts, or they change often", pick: "RAG", why: "Looks up the current version each time" },
    { when: "I want a certain style or tone every time", pick: "Fine-tuning", why: "Extra training. Poor for facts that change." },
  ]}
/>

## 2. How It Finds the Right Page

<div className="lead">

The computer puts every piece of text on a giant map, where similar meanings land close together. Then it takes whatever is nearest to your question.

</div>

<Compare
  caption="You search for: reimbursement. The document says: allowance."
  items={[
    { title: "Search by keyword", text: "Looks for the exact word.\n\nResult: nothing found", note: "Fast, and good for names and codes", level: "bad" },
    { title: "Search by meaning", text: "Knows the two words are related.\n\nResult: found it", note: "Good for normal questions", level: "good" },
  ]}
/>

That works even when two pieces have no words in common:

<WordMap
  caption="A simplified map. The real one has hundreds of directions instead of two."
  groups={[
    { cx: 105, cy: 65, words: ["reimbursement", "allowance", "expenses"] },
    { cx: 310, cy: 80, words: ["work from home", "home office"] },
    { cx: 175, cy: 175, words: ["holiday", "time off"] },
  ]}
/>

The position of a piece of text is called its **embedding**, and it's just a long list of numbers. A **vector database** stores all those positions, so each document only has to be processed once. Chroma and Pinecone are two examples.

## 3. Cutting Documents Into Pieces

<div className="lead">

Cut your documents so that each piece holds one complete idea. This is called **chunking**.

</div>

<Compare
  caption="Three ways to cut the same handbook."
  items={[
    { title: "Too big", text: "The whole 40-page handbook", note: "The answer is buried", level: "bad" },
    { title: "About right", text: "The paragraph on home office costs", note: "One complete idea", level: "good" },
    { title: "Too small", text: "\"up to $500\"", note: "For what? No context", level: "bad" },
  ]}
/>

- **Cut at natural breaks**, such as paragraphs, not in the middle of a sentence.
- **Let pieces overlap a little**, so a fact on the edge isn't cut in half.

## 4. The Whole Thing

<div className="lead">

There are two parts: getting the documents ready once, and answering a question every time someone asks.

</div>

The first part runs once, and again when a document changes:

<Flow
  play
  caption="Getting ready: like making the index at the back of a book."
  steps={[
    { title: "Documents" },
    { title: "Cut up", note: "Into small pieces" },
    { title: "Place on the map", note: "Make embeddings" },
    { title: "Store", note: "In a vector database" },
  ]}
/>

The second runs every time someone asks:

<Flow
  play
  caption="Answering a question."
  steps={[
    { title: "Question", note: "Placed on the same map" },
    { title: "Nearest pieces", note: "The closest few" },
    { title: "AI", note: "Gets the question and the pieces" },
    { title: "Answer", note: "Ideally with its source" },
  ]}
/>

**LangChain** is a popular toolkit with ready-made parts for all of these steps.

## 5. Making It Reliable

<div className="lead">

Most problems have a known fix. Start with the one that's bothering you.

</div>

| Problem | What helps |
|---|---|
| It's slow or costly | **Caching**: save answers to repeated questions |
| Answers slowly get worse | **Monitoring**: keep checking that it finds the right pages |
| Something breaks | A friendly message, not a wall of error text |
| It makes things up | Tell it to say "I don't know" when the pages don't have the answer |

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    {
      ask: "Explain RAG using an exam.",
      answer: "It's an open-book exam. The AI finds the right page, reads it, then answers.",
    },
    {
      ask: "Why does searching for \"reimbursement\" find a page about \"allowance\"?",
      answer: "It searches by meaning. Similar meanings sit close together on the map.",
    },
    {
      ask: "What goes wrong when pieces are too big, or too small?",
      answer: "Too big buries the answer. Too small loses the context.",
    },
    {
      ask: "RAG gives a wrong answer. What do you check first?",
      answer: "The search. It often found the wrong page, and then the AI can't answer well.",
    },
  ]}
/>

## Extra Details

<details>
<summary>What the Code Looks Like (outline)</summary>

This shows the shape only. The functions stand in for whichever tools you pick.

```python
def answer(question: str) -> str:
    try:
        pieces = vector_db.search(embed(question), limit=5)
        return llm.generate(question, context=pieces)
    except VectorDBError:
        return "I can't search the documents right now."
    except LLMError:
        return "I found the page but couldn't write an answer."
```

</details>

<details>
<summary>Terms You May Run into</summary>

<div className="stack">

| Term | Meaning |
|---|---|
| **TF-IDF, BM25** | Ways to score keyword matches. Rare words count for more. |
| **Vector** | The list of numbers that marks a position on the map |
| **Dot product, cosine similarity** | Ways to measure how close two positions are |
| **HNSW, IVF, LSH** | Shortcuts that find near matches quickly without checking every item |
| **RecursiveCharacterTextSplitter** | LangChain's chunker. Tries paragraphs, then sentences, then words. |
| **Kubernetes** | A system for running the parts of a large app across many computers |

</div>

</details>

**Next:** RAG gives an AI *facts*. To let it *do things*, see [MCP](./mcp-fundamentals.md).
