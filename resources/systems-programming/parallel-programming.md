---
id: parallel-programming
title: "Parallel Programming: Many Workers at Once"
sidebar_label: Parallel Programming
description: "How to split work across CPU cores and GPUs, why it's never as fast as you hope, and how to avoid race conditions and deadlock."
tags: [concurrency, parallel, threads, race-conditions, performance, cache-coherence]
---

import { Bars, Choose, Flow, Nodes } from "@site/src/components/Diagrams"
import { RaceFilm } from "@site/src/components/CodeFilms"
import QuickCheck from "@site/src/components/QuickCheck"

One cook makes dinner in an hour, but four cooks don't make it in 15 minutes. The oven still takes 30, the cooks bump into each other, and someone has to hand out the jobs.

Parallel programming has the same problem. Splitting up the work is often the easy part, and most of the effort goes into keeping the workers from waiting for each other or getting in each other's way.

Is your program already parallel, but slow? Go to [Why Is It Still Slow?](#7-why-is-it-still-slow)

## If You Only Remember Five Things

1. **The part you can't split sets the limit**, however many workers you add. This is known as Amdahl's law.
2. **A race condition** is when the result depends on which worker gets there first.
3. **The best fix is not to share.** Give each worker its own piece, and combine the results at the end.
4. **If you must share, use a lock**, and hold it for as short a time as you can.
5. **Measure first**, because putting your data in a better order often helps more than adding workers.

## 1. Concurrent or Parallel?

<div className="lead">

**Concurrent** means one cook has several dishes on the go and switches between them. **Parallel** means several cooks are working at the same moment.

</div>

Switching helps when most of the time goes into *waiting*, and more cooks help when most of it goes into *calculating*:

<Choose
  caption="Which tool?"
  rows={[
    { when: "Lots of waiting: network, files", pick: "async, or threads" },
    { when: "Heavy calculation, one computer", pick: "One worker per core", why: "Use threads in C, Java or Rust, and processes in Python" },
    { when: "The same small sum on millions of numbers", pick: "A GPU" },
    { when: "Too big for one computer", pick: "Many computers that send messages", why: "MPI, Spark" },
  ]}
/>

**"Fast" can mean two things.** **Latency** is how long one job takes, and **throughput** is how many jobs get done per minute. When a shop opens four checkouts, your own basket isn't scanned any quicker, but more people are served.

:::note[Python Is Different]

In standard Python, only one thread runs Python code at a time, because of a lock called the **GIL**. For calculating, use processes instead, or a library like NumPy that does the work outside Python. A version of Python without this limit exists, but it isn't the default.

:::

## 2. How Much Faster Can It Get?

<div className="lead">

Less than you'd hope. If 10% of the work can't be split, you never get past 10 times faster, even with endless workers.

</div>

That's because the 10% takes just as long however many workers you have. **Speedup** is the old time divided by the new time:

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

- **Choose carefully what you speed up.** Working on a part that only takes 5% of the time is wasted effort.
- **Measure again after each fix**, because once the slowest part is faster, something else becomes the slowest.
- **There's a hopeful side too**, known as Gustafson's law. With more workers, people usually take on *bigger* jobs, and the part that can't be split often stays about the same size, so it matters less and less.

<details>
<summary>The Formula</summary>

```python
def best_speedup(can_split, workers):
    return round(1 / ((1 - can_split) + can_split / workers), 2)

best_speedup(0.9, 8)  # 4.71
```

</details>

<details>
<summary>Is It Worth the Extra Workers?</summary>

Say a job takes 60 seconds with one worker, and 10 seconds with 8 workers.

| Measure | How | Here |
|---|---|---|
| **Speedup** | old time ÷ new time | 60 ÷ 10 = 6 times |
| **Efficiency** | speedup ÷ workers | 6 ÷ 8 = 75% of their time was useful |
| **Cost** | workers x new time | 8 x 10 = 80 worker-seconds paid for |
| **Overhead** | cost - old time | 80 - 60 = 20 worker-seconds wasted |

The waste always comes from one of three things: **waiting**, **talking**, or **doing work twice**.

- **Compare with the best normal version** and not a slow one, because beating a bad method proves nothing.
- **Being more than 8 times faster with 8 workers** can happen. Each worker's smaller piece may fit in its cache, or in a search, somebody may simply find the answer early.
- **Cost-optimal** means that the total you pay grows no faster than the work itself. Adding `n` numbers with `n` workers isn't cost-optimal, because most of them sit idle after the first round. It's better to give each worker a good pile to add alone, and then combine the few totals at the end.

</details>

## 3. Plan the Split

<div className="lead">

Before you write any code, work out what the pieces are and which ones have to wait for each other. The longest chain of waiting is the soonest you can finish.

</div>

Draw each piece as a box, with an arrow to whatever has to wait for it. The slowest route through the drawing is called the **critical path**:

<Nodes
  caption="Launching a page. Design, build and test take 12 hours, so 12 hours is the best you can do, even with 100 people."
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

- **To finish sooner, shorten the green route.** Writing faster changes nothing.
- **More people don't help here.** All the work adds up to 17 hours, so on average only 17 ÷ 12 = 1.4 people are busy, and a third person would have nothing to do.

### Ways to Cut Up a Job

<Choose
  caption="Four ways to cut up a job."
  rows={[
    { when: "The same step on lots of data", pick: "Split the data", why: "Each worker takes some of the rows. This is the most common way." },
    { when: "It breaks into smaller copies of itself", pick: "Divide and conquer", why: "Merge sort does this: sort each half, then merge them" },
    { when: "You're searching for something", pick: "Split the places to look", why: "Everyone stops when one worker finds it" },
    { when: "You're waiting to learn which way to go", pick: "Start both, keep one", why: "You waste some work to save time" },
  ]}
/>

### How Big Should a Piece Be?

It depends on how expensive it is for the workers to talk:

<div className="stack">

| | Why | The catch | Best |
| --- | --- | --- | --- |
| **Many small pieces** | Everyone stays busy | But there's more handing out and more talking | Best between threads that share memory, where talking is cheap |
| **A few big pieces** | There's little talking | But one slow piece holds everybody up | Best between separate computers, where talking is slow |

</div>

<details>
<summary>Splitting by Input or by Output</summary>

Imagine you're counting words in a pile of books:

- **By output:** worker 1 counts "apple" in every book, and worker 2 counts "bread" in every book. There's nothing to combine afterwards, but everyone has to read everything.
- **By input:** each worker counts all the words in their own books. That means less reading, but the counts must be added up at the end.

If the answer is a single number, such as a sum, you can only split by input.

</details>

<details>
<summary>Who Does Which Piece?</summary>

1. Put pieces that **don't depend on each other** on different workers.
2. Start the pieces on the **critical path** first.
3. Put pieces that **talk a lot** on the same worker.

These rules pull against each other. If one worker does everything, nobody ever has to talk, but nothing runs in parallel either.

- **Static** means you decide before you start. It costs nothing while the program runs, and it works best when all pieces are equal.
- **Dynamic** means you decide while the program is running. It works best when you can't tell how long each piece will take.

</details>

## 4. Race Conditions

<div className="lead">

`count += 1` looks like one step, but the computer does it in three: read the number, add one, write it back. If another worker gets in between, one of the updates is lost.

</div>

<RaceFilm />

**These bugs are good at hiding.** The program can work a thousand times and then fail in front of a customer. Even adding a print can make the bug disappear, because it changes the timing.

### How to Fix One

Try these from the top:

<div className="stack">

| Fix | Use it when |
|---|---|
| **Don't share** | Each worker can keep its own total, added up at the end |
| **Never change it** | The data can stay the same, because data that never changes is always safe to share |
| **Atomic** | You have a single counter or flag, which the CPU can update in one go |
| **Lock (mutex)** | Several things must change together |
| **Queue** | One worker makes things and another uses them |

</div>

Here each worker counts the primes in its own piece, so nothing is shared and nobody can spoil another one's result:

```python
from concurrent.futures import ProcessPoolExecutor

def is_prime(n):
    return n > 1 and all(n % d for d in range(2, int(n**0.5) + 1))

def count_primes(piece):
    start, end = piece
    return sum(is_prime(n) for n in range(start, end))

if __name__ == "__main__":
    size = 25_000
    pieces = [(i, i + size) for i in range(0, 100_000, size)]
    with ProcessPoolExecutor() as workers:
        print(sum(workers.map(count_primes, pieces)))  # 9592
```

**What do threads share?** Global variables and anything that comes from `malloc` or `new`. Each thread has its own local variables.

### Four Classic Mistakes With Locks

1. **Reading without the lock.** If anyone might be writing at that moment, reading needs the lock too.
2. **Leaving without unlocking**, through an early `return` or an error. Everyone else then waits forever.
3. **Checking, letting go, and then acting.** You see that one ticket is left, unlock, and go to buy it, but someone else got there first. Check and act under the *same* lock.
4. **Locking inside a busy loop.** It's faster to count in a local variable and lock once at the end.

<details>
<summary>Waiting for Something: Condition Variables and Barriers</summary>

A lock lets one worker in at a time. Sometimes a worker needs to wait for something to happen instead, and there are other tools for that.

| Tool | What it does | Like |
|---|---|---|
| **Condition variable** | Sleep until someone says things have changed | A restaurant buzzer |
| **Barrier** | Nobody goes on until everybody has arrived | Meeting at the bus |
| **Read-write lock** | Many readers together, or one writer alone | Visitors can look at a painting together, but the restorer needs an empty room |
| **Semaphore** | Lets a set number in at once | A car park with 50 spaces |

```python
from threading import Condition

ready = Condition()
items = []

def take():
    with ready:
        while not items:  # while, not if: it may be gone again
            ready.wait()  # lets go of the lock while asleep
        return items.pop()

def put(item):
    with ready:
        items.append(item)
        ready.notify()        # lost if nobody is waiting
```

</details>

<details>
<summary>How Is a Lock Made?</summary>

Checking whether a lock is free and taking it has to be one step that nobody can interrupt. Otherwise two workers could both see "free" and both take it. The CPU has special instructions for this:

- **Test-and-set** writes "taken" and tells you what was there before. If it was "free", the lock is yours.
- **Compare-and-swap (CAS)** writes the new value only if the old one is still what you expect.

A **spinlock** keeps trying in a loop, which is fine for a very short wait but burns CPU time in a longer one. A normal lock puts the thread to sleep instead.

</details>

## 5. Deadlock

<div className="lead">

Two workers each hold a lock that the other one needs, so both of them wait forever. **Always take locks in the same order**, and most cases can't happen.

</div>

<Nodes
  caption="Worker 1 wants lock B, but worker 2 holds it. Worker 2 wants lock A, but worker 1 holds it. The arrows go round in a circle, so nobody can move."
  width={440}
  height={190}
  arrows
  nodes={[
    { id: "w1", label: "Worker 1", x: 80, y: 40, on: true },
    { id: "b", label: "Lock B", x: 340, y: 40 },
    { id: "w2", label: "Worker 2", x: 340, y: 145, on: true },
    { id: "a", label: "Lock A", x: 80, y: 145 },
  ]}
  edges={[["w1", "b"], ["b", "w2"], ["w2", "a"], ["a", "w1"]]}
/>

**Why the same order works:** everyone has to take A first, so nobody can hold B while waiting for A.

**Other things that help:**

- Hold only one lock at a time if you can.
- Don't wait for something slow, such as the network, while you're holding one.
- If you've waited too long, give up, let go of what you hold, and try again.

**Two related problems:**

- **Livelock** is when two people in a corridor both step aside, then both step back, and so on forever. Everyone is busy, but nothing gets done. It helps if each one waits a random moment before trying again.
- **Starvation** is when one unlucky worker never gets a turn.

## 6. Patterns That Work

<div className="lead">

Split the work into pieces that don't need each other, let each worker do its own, and combine the results at the end.

</div>

<Flow
  caption="The most useful pattern of all, known as map and reduce."
  steps={[
    { title: "Split", note: "Into pieces that don't need each other" },
    { title: "Map", note: "Each worker does its own" },
    { title: "Reduce", note: "Combine: add, take the biggest..." },
  ]}
/>

### Ways to Hand Out the Work

<div className="stack">

| Way | How it works | Watch out for |
| --- | --- | --- |
| **Equal pieces** | Everyone gets the same amount | If some pieces are harder, the other workers sit idle |
| **A shared to-do list** | Each worker finishes one job and takes the next | With tiny jobs, handing them out costs more than doing them |
| **A pipeline** | Each worker does one stage, like an assembly line | The slowest stage sets the pace |
| **A manager with workers** | One worker hands out the jobs | With too many workers, they all queue at the manager's desk |

</div>

### Talk Less

Talking is slow, so do less of it:

- Keep results to yourself, and hand them over once at the end.
- Fetch ten jobs at a time instead of one.
- Give everyone their own copy of data that never changes.
- Ask for what you need early, and do something useful while it's on its way.

[OpenMP and MPI](./openmp-and-mpi.md) turns these patterns into code.

## 7. Why Is It Still Slow?

<div className="lead">

Usually the workers are waiting: for a lock, for each other, or for memory.

</div>

<div className="stack">

| Cause | What's going on | Try |
|---|---|---|
| **Too little work** | Starting workers takes longer than the job | Bigger pieces, or no workers |
| **Everyone waits for one lock** | It's a queue again | Share less |
| **Uneven pieces** | One worker is still going | A shared to-do list |
| **Memory is the limit** | All cores are waiting for data | Read in order, use less memory |
| **False sharing** | Two workers change different values that sit side by side | Keep results in local variables until the end |

</div>

### Why Sharing Is Slow

Every core keeps its own copy of recent data in its cache. When one core changes a value, the other copies are out of date, so the hardware throws them away:

<Flow
  play
  caption="Two cores taking turns to write the same block."
  loop="Every write starts it again"
  steps={[
    { title: "Core A Writes", note: "Core B's copy is thrown away" },
    { title: "Core B Wants It", note: "It's gone, so wait" },
    { title: "Core A Sends It Over", note: "Much slower than its own cache" },
    { title: "Core B Writes", note: "Now core A's copy is thrown away" },
  ]}
/>

- **The rule:** many cores may read a block of memory, but only one at a time may write to it. Keeping all the copies in step like this is called **cache coherence**.
- **Why false sharing hurts:** the hardware does this for blocks of about 64 bytes and not for single values. Two workers who never touch each other's numbers still fight over them when both numbers sit in the same block.

<details>
<summary>The Three States of a Cached Block (MSI)</summary>

| State | Meaning | If I write | If another core writes |
|---|---|---|---|
| **Modified** | Only I have the newest version. Memory is out of date. | Free | I send it over and lose mine |
| **Shared** | I have a clean copy, and others may too | Everyone else's is thrown away | I lose mine |
| **Invalid** | I have nothing usable | I fetch it first | Nothing |

Real CPUs add a state or two (MESI, MOESI) to save messages.

**The cores need a way to find out about each other's changes.** With **snooping**, every cache listens to every message, which is simple but gets noisy with many cores. With a **directory**, a table remembers who has a copy, so only those cores are told. That works better with many cores, but it takes extra memory and a lookup.

</details>

<details>
<summary>Kinds of Parallel Machine</summary>

| Name | Meaning |
|---|---|
| **SIMD** | One instruction works on many pieces of data. A CPU's vector instructions do this, and GPUs are similar. |
| **MIMD** | Each core runs its own instructions, as in every normal multi-core CPU. |
| **Shared memory** | All cores can read everything, as with threads and OpenMP. |
| **Distributed memory** | Each computer has its own memory and sends messages to the others, as with MPI. |
| **NUMA** | Memory is shared, but some of it is closer to you, so keep a thread near its data. It's common on servers with two CPUs. |

**There's parallel work inside a single core too.** A modern core starts several instructions per tick, and reorders them when they don't depend on each other. [How a CPU Works](./how-a-cpu-works.md) explains this in more detail.

</details>

## 8. GPUs

<div className="lead">

Use a GPU when lots of data needs the same sum. When every item needs different steps, a CPU is the better choice.

</div>

A CPU is like a few brilliant cooks, and a GPU is like thousands of beginners who all follow the same instruction at once. The beginners are perfect for chopping ten thousand onions, but hopeless when every dish is different.

- **A GPU is great for** [neural networks](../machine-learning/neural-networks.md) and graphics.
- **It's bad for** code with lots of `if`s, and for small jobs, because sending the data to the GPU takes time.

[GPU Programming](./gpu-programming.md) shows how to write for one, and [AI Factory Infrastructure](../ai-systems/ai-factory-infrastructure.md) has more on the hardware.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "10% of a job can't be split. What's the most speedup you can get?", answer: "10 times, however many workers you add, because that 10% always takes the same time." },
    { ask: "What is a race condition?", answer: "A bug where the result depends on which worker gets there first." },
    { ask: "What's the best way to avoid one?", answer: "Don't share. Each worker keeps its own result, and you combine them at the end." },
    { ask: "What's the simplest way to prevent deadlock?", answer: "Make everyone take the locks in the same order." },
    { ask: "What is the critical path?", answer: "The longest chain of steps that must wait for each other. You can't finish sooner than that, however many workers you have." },
    { ask: "What is false sharing?", answer: "Workers change different values that sit in the same small block of memory, so the cores keep taking that block from each other." },
    { ask: "Why wait in a while loop, not an if?", answer: "Between the wake-up call and your turn, someone else may have taken the item, so you have to check again." },
    { ask: "When is a GPU a bad choice?", answer: "For small jobs, and for work where every item needs different steps." },
  ]}
/>
