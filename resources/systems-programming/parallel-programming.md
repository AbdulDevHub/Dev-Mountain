---
id: parallel-programming
title: "Parallel Programming: Many Workers at Once"
sidebar_label: Parallel Programming
description: "How to split work across CPU cores and GPUs, why it's never as fast as you hope, and how to avoid race conditions and deadlock."
tags: [concurrency, parallel, threads, race-conditions, performance, cache-coherence]
---

import { Bars, Choose, Compare, Flow, Nodes } from "@site/src/components/Diagrams"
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

Two words for "fast" that mean different things:

- **Latency:** how long one job takes, from start to finish.
- **Throughput:** how many jobs get done per minute. Opening four checkouts doesn't scan your basket any quicker, but the shop serves more people.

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

**The lesson:** speeding up a part that's only 5% of the time is wasted effort. And once you fix the slowest part, something else becomes the slowest part. So measure again.

**The hopeful side (Gustafson's law):** with more workers, people usually take on *bigger* jobs, and the part that can't be split often stays about the same size.

<details>
<summary>Is it worth the extra workers? Efficiency and cost</summary>

Say a job takes 60 seconds alone, and 10 seconds with 8 workers.

| Measure | How | Here |
|---|---|---|
| **Speedup** | old time ÷ new time | 60 ÷ 10 = 6 times |
| **Efficiency** | speedup ÷ workers | 6 ÷ 8 = 75% of their time was useful |
| **Cost** | workers x new time | 8 x 10 = 80 worker-seconds paid for |
| **Overhead** | cost - old time | 80 - 60 = 20 worker-seconds wasted |

The waste is always one of three things: **waiting**, **talking**, or **doing work twice**.

- **Compare with the best normal version,** not a slow one. Beating a bad method proves nothing.
- **More than 8 times faster with 8 workers** can happen. Each worker's smaller piece may fit in its cache, or in a search, somebody may simply find the answer early.
- **Cost-optimal** means the total paid grows no faster than the work itself. Adding `n` numbers with `n` workers isn't: most of them sit idle after the first round. Give each worker a good pile to add alone first, and combine the few totals at the end.

</details>

## 3. Plan the Split

Two questions: **what are the pieces**, and **who does which?**

Draw each piece as a box, with an arrow to whatever has to wait for it. The slowest route through is the **critical path**. No number of workers can beat it.

<Nodes
  caption="Launching a page. Design, build, test takes 12 hours, so 12 hours is the best you can do, even with 100 people."
  width={520}
  height={190}
  arrows
  nodes={[
    { id: "design", label: "Design 4h", x: 70, y: 45, on: true },
    { id: "build", label: "Build 6h", x: 240, y: 45, on: true },
    { id: "write", label: "Write 3h", x: 70, y: 145 },
    { id: "translate", label: "Translate 2h", x: 240, y: 145 },
    { id: "test", label: "Test 2h", x: 430, y: 95, on: true },
  ]}
  edges={[["design", "build"], ["build", "test"], ["write", "translate"], ["translate", "test"]]}
/>

All the work adds up to 17 hours, so on average 17 ÷ 12 = 1.4 people are busy. A third person would have nothing to do. To finish sooner, shorten the green route: writing faster changes nothing.

**How big should a piece be?**

- **Many small pieces** keep everyone busy, but cost more handing out and more talking. Fine when talking is cheap (threads sharing memory).
- **A few big pieces** mean little talking, but one slow piece holds everybody up. Better when talking is slow (separate computers).

<Choose
  caption="Four ways to cut up a job."
  rows={[
    { when: "The same step on lots of data", pick: "Split the data", why: "Each worker takes some rows. The most common way." },
    { when: "It breaks into smaller copies of itself", pick: "Divide and conquer", why: "Merge sort: sort each half, then merge" },
    { when: "You're searching for something", pick: "Split the places to look", why: "Everyone stops when one finds it" },
    { when: "You're waiting to learn which way to go", pick: "Start both, keep one", why: "Wastes work to save time" },
  ]}
/>

<details>
<summary>Splitting by input or by output</summary>

Counting words in a pile of books:

- **By output:** worker 1 counts "apple" in every book, worker 2 counts "bread" in every book. Nothing to combine, but everyone reads everything.
- **By input:** each worker counts all the words in their own books. Less reading, but the counts must be added up at the end.

If the answer is one number, such as a sum, you can only split by input.

</details>

<details>
<summary>Who does which piece?</summary>

1. Put pieces that **don't depend on each other** on different workers.
2. Start the **critical path** first.
3. Put pieces that **talk a lot** on the same worker.

These pull against each other. One worker doing everything never has to talk, but nothing is parallel.

- **Static:** decided before you start. No overhead, and best when all pieces are equal.
- **Dynamic:** decided while running. Best when you can't tell how long each piece will take.

</details>

## 4. Race Conditions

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

**What do threads share?** Global variables and anything from `malloc` or `new`. Each thread has its own local variables.

**Four classic lock mistakes:**

1. **Reading without the lock.** If anyone might be writing, reading needs the lock too.
2. **Leaving without unlocking,** through an early `return` or an error. Everyone else waits forever.
3. **Check, let go, then act.** You see one ticket left, unlock, then buy it, but someone else got there first. Check and act under the *same* lock.
4. **Locking inside a busy loop.** Count in a local variable, and lock once at the end.

<details>
<summary>Waiting for something to happen: condition variables and barriers</summary>

A lock means "one at a time". Sometimes you need "wait until".

| Tool | What it does | Like |
|---|---|---|
| **Condition variable** | Sleep until someone says things have changed | A restaurant buzzer |
| **Barrier** | Nobody goes on until everybody has arrived | Meeting at the bus |
| **Read-write lock** | Many readers together, or one writer alone | Visitors look at a painting together. The restorer needs an empty room. |
| **Semaphore** | Lets a set number in at once | A car park with 50 spaces |

```python
from threading import Condition

ready = Condition()
items = []

def take():
    with ready:
        while not items:      # while, not if: it may be gone again
            ready.wait()      # lets go of the lock while asleep
        return items.pop()

def put(item):
    with ready:
        items.append(item)
        ready.notify()        # lost if nobody is waiting
```

</details>

<details>
<summary>How is a lock made?</summary>

"Is it free? Then take it" has to be one step that nobody can interrupt, so the CPU has special instructions for it:

- **Test-and-set:** write "taken" and tell me what was there before. If it was "free", the lock is yours.
- **Compare-and-swap (CAS):** write the new value only if the old one is still what I expect.

A **spinlock** keeps trying in a loop. That's fine for a very short wait, but otherwise it burns CPU time. A normal lock puts the thread to sleep instead.

</details>

## 5. Deadlock

Two people meet in a narrow corridor, and each waits for the other to move.

Worker 1 holds lock A and wants B. Worker 2 holds B and wants A. Both wait forever.

**How to avoid it:**

- **Always take locks in the same order.** This alone solves most cases.
- Hold only one at a time if you can.
- Never wait for something slow, such as the network, while holding one.
- Give up after a while, let go, and try again.

**Two relatives:**

- **Livelock:** both step aside, then both step back, forever. Everyone is busy, and nothing gets done. Waiting a random moment before trying again helps.
- **Starvation:** one unlucky worker never gets a turn.

## 6. Patterns That Work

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
- **Manager and workers:** one hands out the jobs. Simple, but with too many workers they all queue at the manager's desk.

**Talk less, and talk cheaper:**

- Keep results to yourself, and hand them over once at the end.
- Fetch ten jobs at a time, not one.
- Give everyone their own copy of data that never changes.
- Ask for what you need early, and do something useful while it's on its way.

**Next step:** [OpenMP and MPI](./openmp-and-mpi.md) turns these patterns into code.

## 7. Why Is It Still Slow?

| Cause | What's going on | Try |
|---|---|---|
| **Too little work** | Starting workers takes longer than the job | Bigger pieces, or no workers |
| **Everyone waits for one lock** | It's a queue again | Share less |
| **Uneven pieces** | One worker is still going | A shared to-do list |
| **Memory is the limit** | All cores are waiting for data | Read in order, use less memory |
| **False sharing** | Two workers change *different* values that sit side by side, and the CPU keeps passing that block back and forth | Keep results in local variables until the end |

### Why Sharing Is Slow

Every core keeps its own copy of recent data in its cache. When one core changes a value, the other copies are out of date, so the hardware has to throw them away. Keeping the copies in step is called **cache coherence**.

The rule is: **many may read, but only one may write.**

<Flow
  caption="Two cores taking turns to write the same block."
  loop="Every write starts it again"
  steps={[
    { title: "Core A writes", note: "Core B's copy is thrown away" },
    { title: "Core B wants it", note: "It's gone, so wait" },
    { title: "Core A sends it over", note: "Much slower than its own cache" },
    { title: "Core B writes", note: "Now core A's copy is thrown away" },
  ]}
/>

This works on blocks of about 64 bytes, not on single values. That's why **false sharing** hurts: two workers who never touch each other's numbers still fight, because the numbers sit in the same block.

<details>
<summary>The three states of a cached block (MSI)</summary>

| State | Meaning | If I write | If another core writes |
|---|---|---|---|
| **Modified** | Only I have the newest version. Memory is out of date. | Free | I send it over and lose mine |
| **Shared** | I have a clean copy, and others may too | Everyone else's is thrown away | I lose mine |
| **Invalid** | I have nothing usable | I fetch it first | Nothing |

Real CPUs add a state or two (MESI, MOESI) to save messages.

**How do the cores find out?** With **snooping**, every cache listens to every message: simple, but noisy with many cores. With a **directory**, a table remembers who has a copy, so only they are told. It scales better, but takes extra memory and a lookup.

</details>

<details>
<summary>Kinds of parallel machine</summary>

| Name | Meaning |
|---|---|
| **SIMD** | One instruction, many pieces of data. A CPU's vector instructions work this way, and GPUs are similar. |
| **MIMD** | Each core runs its own instructions. Every normal multi-core CPU. |
| **Shared memory** | All cores can read everything. Threads, OpenMP. |
| **Distributed memory** | Each computer has its own, and sends messages. MPI. |
| **NUMA** | Shared, but some memory is closer to you. Common on servers with two CPUs. Keep a thread near its data. |

**Inside one core** there's parallel work too. A modern core starts several instructions per tick, and reorders them when they don't depend on each other. More in [How a CPU Works](./how-a-cpu-works.md).

</details>

## 8. GPUs

A CPU is a few brilliant cooks. A GPU is thousands of beginners who all follow the same instruction at once: perfect for chopping ten thousand onions, hopeless when every dish is different.

- **Great:** the same sum on lots of data, such as [neural networks](../machine-learning/neural-networks.md) and graphics.
- **Bad:** lots of `if`s, or small jobs, because sending data to the GPU takes time.

How to write for one: [GPU Programming](./gpu-programming.md). More on the hardware in [AI Factory Infrastructure](../ai-systems/ai-factory-infrastructure.md).

**Read next:** [OpenMP and MPI](./openmp-and-mpi.md), then [GPU Programming](./gpu-programming.md).

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "10% of a job can't be split. What's the most speedup you can get?", answer: "10 times, however many workers you add." },
    { ask: "What is a race condition?", answer: "The result depends on which worker gets there first." },
    { ask: "What's the best way to avoid one?", answer: "Don't share. Each worker keeps its own result, and you combine them at the end." },
    { ask: "What's the simplest way to prevent deadlock?", answer: "Everyone takes the locks in the same order." },
    { ask: "What is the critical path?", answer: "The longest chain of steps that must wait for each other. You can't finish sooner than that, however many workers you have." },
    { ask: "What is false sharing?", answer: "Workers change different values that sit in the same small block of memory, so the cores keep taking that block from each other." },
    { ask: "Why wait in a while loop, not an if?", answer: "Between the wake-up call and your turn, someone else may have taken the item. So check again." },
    { ask: "When is a GPU a bad choice?", answer: "For small jobs, or work where every item needs different steps." },
  ]}
/>
