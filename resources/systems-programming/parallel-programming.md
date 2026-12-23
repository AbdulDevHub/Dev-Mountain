---
id: parallel-programming
title: "Parallel Programming: Many Workers at Once"
sidebar_label: Parallel Programming
description: "How to split work across CPU cores and GPUs, why it's never as fast as you hope, and how to avoid race conditions and deadlock."
tags: [concurrency, parallel, threads, race-conditions, performance]
---

import { Bars, Choose, Compare, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

One cook makes dinner in an hour. Four cooks don't make it in 15 minutes. The oven still takes 30, they bump into each other, and someone has to hand out the jobs.

That's parallel programming: the splitting is easy, and the waiting and bumping are the hard part.

## If You Only Remember Five Things

1. **The part you can't split sets the limit.** (Amdahl's law.)
2. **A race condition** is when the result depends on who gets there first.
3. **Best fix: don't share.** Give each worker its own piece, and combine at the end.
4. **If you must share, use a lock,** and hold it briefly.
5. **Measure first.** Using better data order often beats adding workers.

## 1. Concurrent or Parallel?

- **Concurrent:** one cook with several dishes on the go, switching between them. Good for *waiting*, such as web requests.
- **Parallel:** several cooks working at the same moment. Good for *calculating*.

<Choose
  caption="Which tool?"
  rows={[
    { when: "Lots of waiting: network, files", pick: "async, or threads" },
    { when: "Heavy calculation, one computer", pick: "One worker per core", why: "Threads in C, Java, Rust. Processes in Python." },
    { when: "The same small sum on millions of numbers", pick: "A GPU" },
    { when: "Too big for one computer", pick: "Many computers that send messages", why: "MPI, Spark" },
  ]}
/>

:::note Python
In standard Python, only one thread runs Python code at a time (the **GIL**). For calculating, use processes, or a library like NumPy that does the work outside Python. A version without this limit exists, but isn't the default.
:::

## 2. How Much Faster Can It Get?

**Speedup** = old time ÷ new time. If 10% of the work can't be split, then even with endless workers you never get past 10 times faster.

<Bars
  caption="Best possible speedup when 90% of the work can be split."
  bars={[
    { label: "2 workers", value: 1.82, display: "1.8x" },
    { label: "4 workers", value: 3.08, display: "3.1x" },
    { label: "8 workers", value: 4.71, display: "4.7x" },
    { label: "64 workers", value: 8.77, display: "8.8x" },
    { label: "Endless", value: 10, display: "10x" },
  ]}
/>

```python
def best_speedup(can_split, workers):
    return round(1 / ((1 - can_split) + can_split / workers), 2)

best_speedup(0.9, 8)  # 4.71
```

**The hopeful side (Gustafson's law):** with more workers, people usually take on *bigger* jobs, and the part that can't be split often stays about the same size.

## 3. Race Conditions

`count += 1` looks like one step, but it's three: read, add, write.

<Compare
  caption="Two workers each add 1 to a count of 5."
  items={[
    { level: "bad", title: "Unlucky timing", text: "A reads 5\nB reads 5\nA writes 6\nB writes 6", note: "One was lost" },
    { level: "good", title: "With a lock", text: "A reads 5, writes 6\nB waits\nB reads 6, writes 7" },
  ]}
/>

**These bugs hide.** The program can work a thousand times, then fail in front of a customer. Adding a print can make them disappear, because it changes the timing.

| Fix | Use it when |
|---|---|
| **Don't share** | Each worker has its own total, added up at the end. Try this first. |
| **Never change it** | Data that never changes is always safe to share |
| **Atomic** | A single counter or flag. The CPU does it in one go. |
| **Lock (mutex)** | Several things must change together |
| **Queue** | One worker makes things, another uses them |

```python
from concurrent.futures import ProcessPoolExecutor

def count_primes(limits):
    lo, hi = limits
    return sum(n > 1 and all(n % d for d in range(2, int(n**0.5) + 1)) for n in range(lo, hi))

if __name__ == "__main__":
    pieces = [(i, i + 25_000) for i in range(0, 100_000, 25_000)]
    with ProcessPoolExecutor() as workers:
        print(sum(workers.map(count_primes, pieces)))      # 9592
```

Each worker counts its own piece. Nothing is shared, so nothing can go wrong.

## 4. Deadlock

Two people meet in a narrow corridor, and each waits for the other to move.

Worker 1 holds lock A and wants B. Worker 2 holds B and wants A. Both wait forever.

**How to avoid it:**

- **Always take locks in the same order.** This alone solves most cases.
- Hold only one at a time if you can.
- Never wait for something slow, such as the network, while holding one.
- Give up after a while, let go, and try again.

## 5. Ways to Split the Work

<Flow
  caption="The most useful pattern of all."
  steps={[
    { title: "Split", note: "Into pieces that don't need each other" },
    { title: "Map", note: "Each worker does its own" },
    { title: "Reduce", note: "Combine: add, take the biggest..." },
  ]}
/>

- **Equal pieces** are simple. If some are harder, workers sit idle.
- **A shared to-do list** fixes that: finish one, take the next. Don't make the pieces tiny, or handing them out costs more than doing them.
- **Pipeline:** each worker does one stage, like an assembly line.

With C, **OpenMP** does the splitting in one line:

```c
double total = 0;
#pragma omp parallel for reduction(+:total)
for (int i = 0; i < n; i++) {
    total += work(i);          // each thread has its own total, added up at the end
}
```

## 6. Why Is It Still Slow?

| Cause | What's going on | Try |
|---|---|---|
| **Too little work** | Starting workers takes longer than the job | Bigger pieces, or no workers |
| **Everyone waits for one lock** | It's a queue again | Share less |
| **Uneven pieces** | One worker is still going | A shared to-do list |
| **Memory is the limit** | All cores are waiting for data | Read in order, use less memory |
| **False sharing** | Two workers change *different* values that sit side by side, and the CPU keeps passing that block back and forth | Keep results in local variables until the end |

## 7. GPUs

A CPU is a few brilliant cooks. A GPU is thousands of beginners who all follow the same instruction at once: perfect for chopping ten thousand onions, hopeless when every dish is different.

- **Great:** the same sum on lots of data, such as [neural networks](../machine-learning/neural-networks.md) and graphics.
- **Bad:** lots of `if`s, or small jobs, because sending data to the GPU takes time.

More on the hardware in [AI Factory Infrastructure](../ai-systems/ai-factory-infrastructure.md).

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "10% of a job can't be split. What's the most speedup you can get?", answer: "10 times, however many workers you add." },
    { ask: "What is a race condition?", answer: "The result depends on which worker gets there first." },
    { ask: "What's the best way to avoid one?", answer: "Don't share. Each worker keeps its own result, and you combine them at the end." },
    { ask: "What's the simplest way to prevent deadlock?", answer: "Everyone takes the locks in the same order." },
    { ask: "When is a GPU a bad choice?", answer: "For small jobs, or work where every item needs different steps." },
  ]}
/>
