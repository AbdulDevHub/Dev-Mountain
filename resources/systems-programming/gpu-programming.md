---
id: gpu-programming
title: "GPU Programming: Thousands of Simple Workers"
sidebar_label: GPU Programming
description: "How GPUs get through so much work, how CUDA code is laid out, and the handful of things that make it fast or slow."
tags: [gpu, cuda, parallel, performance, nvidia]
---

import { Bars, Cells, Choose, Compare, Flow, Nest } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

A CPU is a few brilliant cooks. A GPU is a stadium of beginners who all follow the same recipe card at the same time, and if you give them ten thousand onions to chop, nobody can beat them.

New to splitting up work? Start with [Parallel Programming](./parallel-programming.md). Is your GPU code slow? Go to the [Checklist](#checklist).

## If You Only Remember Five Things

1. **A GPU is for the same small job, thousands of times.**
2. **Getting data to it is the slow part,** so copy rarely and in big batches.
3. **You write the code for one thread,** and each one works out which item is its own.
4. **Threads run in groups of 32, in step.** If an `if` splits a group, it does both sides, one after the other.
5. **Neighbouring threads should read neighbouring data.**

:::tip You may not need to write any of this
PyTorch, CuPy and other libraries already run on the GPU. Knowing how it works still tells you why your code is slow.
:::

## 1. Why Is It Fast?

<div className="lead">

A GPU has thousands of simple cores, and it switches between threads instead of waiting for memory.

</div>

<div className="stack">

| | CPU | GPU |
|---|---|---|
| **Built to** | Finish one job quickly | Finish many jobs in total |
| **Cores** | A few, clever | Thousands, simple |
| **When memory is slow** | Keeps a big cache, to avoid waiting | Switches to other threads while it waits |
| **Good at** | Decisions, one step after another | The same sum on lots of data |

</div>

It's like a cook with many pots who never watches one boil. Swapping threads costs almost nothing, but it only helps if there are **thousands** of them to swap between.

<Bars
  caption="Time to move 1 GB. Rough figures: they vary a lot by model."
  bars={[
    { label: "CPU to GPU (PCIe 4.0 x16)", value: 31, display: "about 31 ms" },
    { label: "GPU's own memory (1 TB/s)", value: 1, display: "about 1 ms" },
  ]}
/>

Because of that trip, adding two arrays on a GPU often isn't worth it: the copy takes longer than the sum. It pays off when you do **a lot of work on each byte**, or leave the data there for many steps.

## 2. The Shape of a CUDA Program

<div className="lead">

Copy the data in, launch thousands of threads, and copy the result out. The two copies are the slow part.

</div>

**CUDA** is NVIDIA's version of C++ for GPUs. A function that runs on the GPU is called a **kernel**. The CPU's side is the **host**, and the GPU's side is the **device**.

<Flow
  play
  caption="Nearly every program does this."
  steps={[
    { title: "Make room", note: "In the GPU's memory" },
    { title: "Copy in", note: "Slow" },
    { title: "Launch", note: "Thousands of threads" },
    { title: "Wait" },
    { title: "Copy out", note: "Slow" },
  ]}
/>

```cpp
__global__ void scale(float *a, int n, float k) {
    // my item
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    if (i < n) a[i] *= k;  // spare threads stop
}

void scale_on_gpu(float *a, int n) {
    float *d_a;
    cudaMalloc(&d_a, n * sizeof(float));
    size_t bytes = n * sizeof(float);
    cudaMemcpy(d_a, a, bytes, cudaMemcpyHostToDevice);

    int threads = 256;
    int blocks = (n + threads - 1) / threads;  // round up
    scale<<<blocks, threads>>>(d_a, n, 2.0f);

    // This copy waits for the kernel to finish
    cudaMemcpy(a, d_a, bytes, cudaMemcpyDeviceToHost);
    cudaFree(d_a);
}
```

**There's no loop,** because each thread does one item.

## 3. Threads, Blocks and Grids

<div className="lead">

Threads are grouped like a school: pupils sit in rows, rows make a classroom, and classrooms make the school.

</div>

<Nest
  caption="Only a block can wait for its own threads. The whole grid can't."
  boxes={[
    { label: "Grid", note: "The school: one launch", inside: [
      { label: "Block", note: "A classroom: shares a whiteboard, can wait for each other", inside: [
        { label: "Warp", note: "A row of 32 who move together", inside: [
          { label: "Thread", note: "One pupil", on: true },
        ] },
      ] },
    ] },
  ]}
/>

| Name | Tells a thread | At school |
|---|---|---|
| `threadIdx` | Its place in the block | Seat number |
| `blockIdx` | Which block it's in | Classroom number |
| `blockDim` | Threads per block | Seats per classroom |
| `gridDim` | Blocks in the grid | Number of classrooms |

**My item = classroom number x seats per classroom + my seat.** With 256 threads per block, seat 10 in block 2 does item 2 x 256 + 10 = 522.

**Pictures and matrices** use two directions. `x` runs across (columns), `y` runs down (rows), and `dim3(x, y)` takes `x` first:

```cpp
int col = blockIdx.x * blockDim.x + threadIdx.x;
int row = blockIdx.y * blockDim.y + threadIdx.y;
```

**To wait for each other,** use `__syncthreads()`, which is a barrier for **one block**. Nothing inside a normal kernel waits for the whole grid, because some blocks may not have started yet. If you need everyone to finish, end the kernel and launch another.

<details>
<summary>More Items Than Threads</summary>

A block can have at most 1,024 threads. When each thread should do several items, let it jump ahead by the total number of threads:

```cpp
for (int i = first; i < n; i += blockDim.x * gridDim.x)
    work(i);
```

They jump, instead of taking one long piece each, so that neighbouring threads always read neighbouring items. Section 5 shows why that matters.

</details>

## 4. Kinds of Memory

<div className="lead">

Registers and shared memory are small, fast and seen by few threads. Global memory is big and seen by all, but slow.

</div>

<div className="stack">

| Memory | Who can see it | Speed | Use it for |
|---|---|---|---|
| **Registers** | One thread | Fastest | Normal variables |
| **Shared** | One block | Very fast, but small | Working together: the whiteboard |
| **Global** | Everyone | Slow, but big | Your data |
| **Constant** | Everyone, read only | Fast if all read the same thing | Settings, filter weights |
| **Local** | One thread | **Slow** | Overflow, when registers run out |

</div>

**Two of the names are misleading.** *Local* memory isn't close by, because it lives in global memory. *Shared* memory is shared only within a block, not by everyone.

## 5. Four Things That Make It Slow

<div className="lead">

Keep each group of 32 threads together: the same path through the code, and data that sits side by side.

</div>

### An If That Splits a Warp

The 32 threads of a warp run one instruction at a time. If half take the `if` and half the `else`, the warp does **both**, and each half sits out in turn. This is called **divergence**.

<Compare
  caption="Splitting by whole warps costs nothing."
  items={[
    { level: "bad", title: "Every second thread", text: "if (threadIdx.x % 2 == 0)", note: "Splits every warp" },
    { level: "good", title: "Whole warps", text: "if (threadIdx.x / 32 % 2 == 0)", note: "Each warp agrees with itself" },
  ]}
/>

### Scattered Reading

Global memory arrives in chunks of 32 bytes. If 32 threads read 32 numbers in a row, 4 chunks are enough. If the numbers are far apart, it takes 32. Reading close together is called **coalescing**.

<Cells
  caption="A matrix stored row by row. Boxes: what 4 threads read at the same moment."
  rows={[
    { label: "One column each: together", cells: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], on: [0, 1, 2, 3] },
    { label: "One row each: scattered", cells: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], on: [0, 4, 8, 12] },
  ]}
/>

**This is the opposite of a CPU,** where one thread should walk along a row. Here, what counts is what the *neighbours* read at the same moment.

### Everyone Changing the Same Number

`atomicAdd` is safe, but thousands of threads adding to a few counters stand in a queue. Let each block count on its own whiteboard (shared memory), then add each block's result to the total once.

### Too Few Threads

With too little to swap between, the GPU waits. One cause is a kernel with many variables. A fixed number of registers is divided among all threads, so when each needs more, fewer threads fit. How full the GPU is, is called **occupancy**. Low is bad, but past a point, more doesn't help.

<details>
<summary>A Fifth One: Bank Conflicts in Shared Memory</summary>

Shared memory works like 32 checkouts. Word 0 is at checkout 0, word 1 at checkout 1, and word 32 is back at checkout 0. If each thread of a warp goes to a different one, all are served at once.

If every thread reads every *second* word, two threads meet at each used checkout, and it takes twice as long. All reading the *same* word is fine: it's called out once for everybody.

</details>

## 6. Example: Adding Up a Big List

<div className="lead">

Work in rounds, like a knockout tournament, so that eight numbers need only 3 rounds.

</div>

<Cells
  caption="Fold the back half onto the front half until one number is left."
  rows={[
    { label: "Start", cells: [3, 1, 4, 1, 5, 9, 2, 6] },
    { label: "Round 1", cells: [8, 10, 6, 7, "", "", "", ""], on: [0, 1, 2, 3] },
    { label: "Round 2", cells: [14, 17, "", "", "", "", "", ""], on: [0, 1] },
    { label: "Round 3", cells: [31, "", "", "", "", "", "", ""], on: [0] },
  ]}
/>

**Why fold it, instead of adding neighbours in pairs?** The totals stay side by side at the front. So the busy threads sit together, which avoids split warps, and they read words next to each other, which avoids queues.

To do it well:

1. Each block copies its part to shared memory, and folds it with a `__syncthreads()` between rounds.
2. That leaves one total per block. A second launch adds those up.
3. **Let each thread add up many numbers alone first.** Otherwise half of them stop after the first round.
4. Stop when you reach the memory's top speed. Adding is so easy that reading the numbers is the real work, so measure **GB per second**, not sums per second.

<details>
<summary>Shortcuts for Experts</summary>

- **Unrolling:** write out the last rounds by hand, so there's no loop to manage.
- **Shuffle instructions** (`__shfl_down_sync`): threads in a warp read each other's variables directly, without the whiteboard.
- **Or don't write it:** the Thrust and CUB libraries come with CUDA, and have a fast `reduce` ready.

</details>

## 7. Copy Faster

<div className="lead">

One big copy beats many small ones. Each copy has a fixed start-up cost, like driving to the post office for every letter.

</div>

### Pinned Memory

The operating system may move normal memory around, so the GPU can't safely fetch from it. The data is first copied to a fixed spot, and then sent. If you ask for fixed (*pinned*) memory with `cudaMallocHost`, the first step disappears. Don't overdo it, because other programs can't use that memory.

### Streams

Streams let copying and calculating overlap. A stream is a to-do list: jobs in one list run in order, but different lists can run at once. It's like laundry, where you wash the next load while one dries.

<Cells
  caption="Four pieces of data, each needing three steps. Each column is one moment: 6 instead of 12."
  rows={[
    { label: "Copy in", cells: [1, 2, 3, 4, "", ""], on: [0, 1, 2, 3] },
    { label: "Kernel", cells: ["", 1, 2, 3, 4, ""], on: [1, 2, 3, 4] },
    { label: "Copy out", cells: ["", "", 1, 2, 3, 4], on: [2, 3, 4, 5] },
  ]}
/>

To overlap a copy with a kernel you need **all three**: different streams, pinned memory, and `cudaMemcpyAsync` instead of `cudaMemcpy`. Real gains are smaller than the picture, and they're best when the three steps take about equally long.

<details>
<summary>The Stream Calls</summary>

```cpp
float *a, *d_a;
cudaMallocHost(&a, bytes);  // pinned
cudaMalloc(&d_a, bytes);

cudaStream_t s;
cudaStreamCreate(&s);
cudaMemcpyAsync(d_a, a, bytes, cudaMemcpyHostToDevice, s);
// the 4th value is the stream
scale<<<blocks, threads, 0, s>>>(d_a, n, 2.0f);
cudaMemcpyAsync(a, d_a, bytes, cudaMemcpyDeviceToHost, s);
cudaStreamSynchronize(s);   // now a is safe to read
```

- The CPU doesn't wait for any of these until the last line.
- `cudaDeviceSynchronize()` waits for *everything* on the GPU. Simple, but heavy-handed.
- If you name no stream, you get the default one, which normally waits for the others. So don't mix it in.

</details>

<details>
<summary>Letting the Driver Move the Data (unified memory)</summary>

`cudaMallocManaged` gives you one pointer that works on both sides, and data moves when somebody touches it. It's much easier to write. But if a kernel keeps running into data that isn't there yet, it's slow. Send it ahead with `cudaMemPrefetchAsync`.

</details>

## Checklist

<div className="lead">

Measure first. Then check the usual suspects, such as copying and scattered reads.

</div>

<Choose
  caption="My GPU code is slow. What should I look at?"
  rows={[
    { when: "Is most of the time spent copying?", pick: "Copy less often", why: "Batch it, pin it, keep data on the GPU" },
    { when: "Only a few hundred threads?", pick: "Give it more to do", why: "Or use the CPU" },
    { when: "Do neighbours read far apart?", pick: "Change the order", why: "Or how the data is laid out" },
    { when: "Lots of ifs?", pick: "Sort similar items together", why: "So that warps agree" },
    { when: "Many atomics on a few counters?", pick: "Count per block first" },
  ]}
/>

To measure it, NVIDIA's **Nsight Systems** shows when copies and kernels run, and **Nsight Compute** looks inside one kernel.

**More:** the official [CUDA Programming Guide](https://docs.nvidia.com/cuda/cuda-programming-guide/), and [AI Factory Infrastructure](../ai-systems/ai-factory-infrastructure.md) for the hardware.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "Why might a GPU be slower at adding two arrays?", answer: "Copying the data there and back takes longer than the adding." },
    { ask: "Blocks of 256 threads. Which item belongs to thread 10 of block 2?", answer: "2 x 256 + 10 = 522." },
    { ask: "What is warp divergence?", answer: "Threads in the same group of 32 take different sides of an if, so the group has to run both sides." },
    { ask: "What does __syncthreads() wait for?", answer: "Only the threads in the same block, not the whole grid." },
    { ask: "A matrix is stored row by row. Should each GPU thread take a row or a column?", answer: "A column. Then neighbouring threads read neighbouring numbers at the same moment." },
    { ask: "What do you need to copy and calculate at the same time?", answer: "Different streams, pinned memory, and cudaMemcpyAsync." },
  ]}
/>
