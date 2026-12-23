---
id: openmp-and-mpi
title: "OpenMP and MPI: Sharing Work in C"
sidebar_label: OpenMP and MPI
description: "OpenMP splits a loop across the cores of one computer with a single line. MPI sends messages between many computers. How each works, and the traps."
tags: [openmp, mpi, parallel, threads, c, message-passing]
---

import { Cells, Choose, Compare, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

**OpenMP** is one kitchen: all the cooks share the same counter. **MPI** is kitchens in different cities: nobody can see your counter, so you post parcels to each other.

New to this? Start with [Parallel Programming](./parallel-programming.md).

## If You Only Remember Five Things

1. **OpenMP:** put `#pragma omp parallel for` above a loop, and the threads share it out.
2. **Adding up? Use `reduction`.** Otherwise the threads overwrite each other.
3. **MPI:** the same program runs many times. Each copy has a number, its **rank**, and decides its job from that.
4. **Every send needs a matching receive,** and if everybody sends first, everybody may wait forever.
5. **Use the ready-made group calls** (broadcast, scatter, reduce) instead of writing your own loops of sends.

<Choose
  caption="Which one?"
  rows={[
    { when: "One computer, loops over arrays", pick: "OpenMP", why: "A line or two on top of normal code" },
    { when: "Too big for one computer", pick: "MPI", why: "You write all the messages yourself" },
    { when: "A cluster of many-core computers", pick: "Both", why: "MPI between them, OpenMP inside each" },
    { when: "The same sum on millions of items", pick: "A GPU", why: "See GPU Programming" },
  ]}
/>

## 1. OpenMP: Split a Loop

<Flow
  caption="Fork and join. The program is normal except in the middle."
  steps={[
    { title: "One thread", note: "Normal code" },
    { title: "Fork", note: "Helpers appear" },
    { title: "All work", note: "Each on its share" },
    { title: "Join", note: "Wait for the last one" },
    { title: "Back to one", note: "Carry on" },
  ]}
/>

```c
#include <omp.h>
#include <stdio.h>

int main(void) {
    const int n = 1000000;
    double total = 0;

    #pragma omp parallel for reduction(+:total)
    for (int i = 1; i <= n; i++) {
        total += 1.0 / i;        // each thread has its own total
    }                            // added together here

    printf("%.4f\n", total);     // 14.3927
}
```

```bash
gcc -fopenmp sum.c -o sum
OMP_NUM_THREADS=8 ./sum
```

Without `-fopenmp` the `#pragma` lines are ignored, and the program still runs, on one thread.

:::warning `parallel` alone doesn't share the loop
`#pragma omp parallel` makes *every* thread run the whole block. It's the word `for` that shares out the loop.
:::

## 2. Shared or Private?

Shared is the whiteboard on the wall. Private is your own notebook.

- Made **before** the parallel part: **shared**. Everyone sees the same one.
- Made **inside** it: **private**. So is the loop counter.

| Say | And each thread gets |
|---|---|
| `shared(x)` | The same `x` |
| `private(x)` | Its own `x`, **with rubbish in it** at first |
| `firstprivate(x)` | Its own `x`, starting with the value from before |
| `lastprivate(x)` | Its own `x`. Afterwards, `x` holds the value from the loop's last step. |
| `reduction(+:x)` | Its own `x` starting at 0. All are added together at the end. |

Write `default(none)` and the compiler makes you list each one. It catches accidents.

**Four ways to add up safely,** slowest first:

1. `critical`: a lock at every step. Often slower than one thread.
2. `atomic`: a quick hardware step, but still a million of them.
3. Your own local total, with one `atomic` at the end. Good.
4. `reduction`: does number 3 for you. **Use this.**

:::note
Inside the parallel part, a reduction variable holds only *this thread's* share. Read the total after it ends.
:::

## 3. Who Gets Which Steps?

<Cells
  caption="12 steps shared by 3 threads. Each box shows which thread does that step."
  rows={[
    { label: "static", cells: [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2], on: [0, 1, 2, 3] },
    { label: "static, 2", cells: [0, 0, 1, 1, 2, 2, 0, 0, 1, 1, 2, 2], on: [0, 1, 6, 7] },
    { label: "static, 1", cells: [0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2], on: [0, 3, 6, 9] },
  ]}
/>

<Choose
  caption="Written as schedule(dynamic, 4), for example. The number is how many steps to take at once."
  rows={[
    { when: "Every step takes the same time", pick: "static", why: "Decided up front, so no overhead" },
    { when: "Some steps are much slower", pick: "dynamic", why: "Finish a batch, take the next" },
    { when: "Uneven, and handing out is costly", pick: "guided", why: "Big batches first, then smaller ones" },
    { when: "You want to try them all", pick: "runtime", why: "Set OMP_SCHEDULE, no recompiling" },
  ]}
/>

**Loops inside loops:** share out the **outer** one. Then the threads are set up once, and each works through whole rows, which sit together in memory. If the outer loop has only a few steps, `collapse(2)` joins both loops into one long one.

**What can't be shared out:** a loop with `break`, one where nobody knows the number of steps in advance, or one where a step needs the result of the step before.

## 4. Waiting for Each Other

| Line | What happens | Do the others wait? |
|---|---|---|
| `barrier` | Everyone stops until all have arrived | Yes |
| `single` | One thread does it, whoever comes first | Yes |
| `masked` | Only thread 0 does it | No |
| `critical` | One at a time | Only for their turn |
| `atomic` | One small update, such as `x += 1` | Barely |

After every shared-out loop there's a **hidden barrier**. If the next part doesn't need this loop's results, add `nowait` to skip it.

A barrier must be reached by **all** threads or **none**. Put it in an `if` that only some take, and the program hangs.

<details>
<summary>More OpenMP</summary>

- **Different jobs, not one loop:** `sections` gives each block to one thread. `task` is more flexible, and suits recursion.
- **In order:** `ordered` makes one part of the loop run in its normal order. It's slow, so use it rarely.
- **Named locks:** `critical(money)` and `critical(names)` don't block each other. Those without a name all share one lock.
- **Only when it's worth it:** `if(n > 10000)` skips the threads for small jobs.
- **`omp_get_num_threads()` says 1** when you call it outside a parallel part. Use `omp_get_max_threads()` there.
- **Timing:** `omp_get_wtime()` gives seconds.
- **Older names:** you may see `master`, now `masked` (5.1), and `OMP_NESTED`, now `OMP_MAX_ACTIVE_LEVELS` (5.0).

</details>

## 5. MPI: Send Messages

You start, say, 8 copies of the same program. Each has its own memory. They learn who they are, and act on it.

```c
#include <mpi.h>
#include <stdio.h>

int main(int argc, char **argv) {
    int rank, size, value = 0;
    MPI_Init(&argc, &argv);
    MPI_Comm_rank(MPI_COMM_WORLD, &rank);    // who am I?
    MPI_Comm_size(MPI_COMM_WORLD, &size);    // how many are we?

    if (rank == 0) {
        value = 42;
        for (int to = 1; to < size; to++)
            MPI_Send(&value, 1, MPI_INT, to, 0, MPI_COMM_WORLD);
    } else {
        MPI_Recv(&value, 1, MPI_INT, 0, 0, MPI_COMM_WORLD,
                 MPI_STATUS_IGNORE);
        printf("Rank %d got %d\n", rank, value);
    }

    MPI_Finalize();
}
```

```bash
mpicc hello.c -o hello
mpirun -np 4 ./hello
```

| Word | Meaning |
|---|---|
| **Process** | One running copy, with its own memory |
| **Rank** | Its number: 0, 1, 2... |
| **Communicator** | A group chat. `MPI_COMM_WORLD` is everyone. |
| **Tag** | A label on a message, like an email subject. Sender and receiver must use the same one. |

Messages are slow compared with calculating. So send **few and big**, not many and small.

## 6. When Everyone Waits

`MPI_Recv` waits until the message is here. `MPI_Send` *may* wait until somebody is ready to take it. Small messages often go straight through, so a bad program can pass every test, then hang on real data.

<Compare
  caption="Two processes swapping a value."
  items={[
    { level: "bad", title: "Can hang", text: "0: send, then receive\n1: send, then receive", note: "Both hold out a parcel, and nobody has a free hand" },
    { level: "good", title: "Safe", text: "0: send, then receive\n1: receive, then send", note: "One of them goes the other way round" },
  ]}
/>

**Three fixes:**

- **Swap the order** for half of them: even ranks send first, odd ranks receive first.
- **`MPI_Sendrecv`** does both in one call, and can't get stuck this way.
- **Don't wait:** `MPI_Isend` and `MPI_Irecv` start the transfer and return at once.

```c
MPI_Request req[2];
int left = (rank + size - 1) % size, right = (rank + 1) % size;

MPI_Irecv(&incoming, 1, MPI_INT, left,  0, MPI_COMM_WORLD, &req[0]);
MPI_Isend(&outgoing, 1, MPI_INT, right, 0, MPI_COMM_WORLD, &req[1]);
do_other_work();                          // the messages travel
MPI_Waitall(2, req, MPI_STATUSES_IGNORE);  // now it's safe
```

Until the wait is over, don't read `incoming` and don't change `outgoing`. A barrier is **not** enough: it doesn't check your messages.

## 7. Group Calls

Picture a teacher (the **root**, usually rank 0) and a class.

| Call | What happens | In class |
|---|---|---|
| `MPI_Bcast` | Everyone gets the same thing | An announcement |
| `MPI_Scatter` | Everyone gets a different piece | Handing out one page each |
| `MPI_Gather` | The pieces come back, in order | Collecting the pages |
| `MPI_Reduce` | All values become one: sum, max... | Adding up everyone's score |
| `MPI_Scan` | A running total | You, plus all those before you |
| `MPI_Alltoall` | Everyone sends each other person something different | Swapping cards |
| `MPI_Barrier` | Wait for everyone | Nobody leaves early |

`Allgather` and `Allreduce` do the same, but **everyone** gets the answer, not only the root.

<Cells
  caption="Four processes with one number each. A box is what that rank holds."
  rows={[
    { label: "At first", cells: [3, 1, 4, 2] },
    { label: "Reduce (sum)", cells: [10, "", "", ""], on: [0] },
    { label: "Allreduce (sum)", cells: [10, 10, 10, 10], on: [0, 1, 2, 3] },
    { label: "Scan (sum)", cells: [3, 4, 8, 10], on: [0, 1, 2, 3] },
  ]}
/>

:::warning Everyone makes the same call
For a broadcast, the receivers call `MPI_Bcast` too, **not** `MPI_Recv`. If one rank skips a group call, the rest can hang.
:::

**The usual recipe:** scatter the data, let each rank work on its piece, reduce the results.

**A trap:** the most common item overall isn't always the most common item in anyone's own piece. So combine the full counts first, then pick the winner.

**Why not a loop of sends?** The root would send 7 times to reach 7 others. A broadcast can work like a phone tree: 1 knows, then 2, then 4, then 8. That's 3 rounds.

<details>
<summary>Uneven pieces, grids and joining tables</summary>

- **Pieces of different sizes:** `MPI_Scatterv` and `MPI_Gatherv`.
- **A grid of processes:** `MPI_Cart_create` arranges the ranks in rows and columns, and `MPI_Cart_shift` tells you your neighbours. At an edge you get `MPI_PROC_NULL`, and sending there simply does nothing.
- **Joining two tables:** rows that belong together must be on the same process. Either split both tables by the same key, or give everyone a full copy of the smaller table.
- **One file, many writers:** `MPI_File_write_at` lets each rank write its own part.

</details>

<details>
<summary>Multiplying big matrices: Cannon's algorithm</summary>

Each process in a square grid works out one block of the answer. Giving each one the whole row and column it needs would take a lot of memory. Instead, each holds **one** block of A and **one** of B, and passes them on like dishes on a sushi belt:

1. **Line up:** slide row `i` of A left by `i` places, and column `j` of B up by `j` places. Now each process holds two blocks that belong together.
2. **Multiply** them and add the result to your block.
3. **Pass on:** A one place left, B one place up, wrapping round at the edges.
4. Repeat 2 and 3 until every block has passed by.

The memory each process needs stays small, and it only ever talks to its neighbours.

</details>

**Read next:** [GPU Programming](./gpu-programming.md).

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "What does reduction(+:total) do?", answer: "Gives each thread its own total starting at 0, and adds them all together when the loop ends." },
    { ask: "Some loop steps are much slower than others. Which schedule?", answer: "dynamic, or guided. A thread that finishes early takes more work." },
    { ask: "What's the difference between private and firstprivate?", answer: "Both give each thread its own copy. Only firstprivate starts with the old value. A private copy starts with rubbish." },
    { ask: "Two MPI processes both send first, then receive. What can go wrong?", answer: "Each send may wait for the other to receive, so both wait forever. Let one receive first, or use MPI_Sendrecv." },
    { ask: "Reduce or Allreduce?", answer: "Reduce gives the answer to one process. Allreduce gives it to all of them." },
    { ask: "When can you touch the data after MPI_Isend?", answer: "Only after MPI_Wait, or once MPI_Test says it's finished." },
  ]}
/>
