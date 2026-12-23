---
id: how-a-cpu-works
title: "How a CPU Works: From Switches to Assembly"
sidebar_label: How a CPU Works
description: "How billions of tiny switches run your code: binary, logic gates, memory, the fetch-and-run loop, and reading simple assembly."
tags: [computer-architecture, cpu, assembly, binary, logic-gates]
---

import { Bars, Flow, Nest } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

A CPU is billions of tiny switches. Each one is on or off. By wiring switches together, you can add numbers. By adding numbers and choosing what to do next, you can do everything else.

<Nest
  caption="Each layer is built from the one inside it, and hides the details."
  boxes={[
    { label: "Your program", note: "Python, Java, C", inside: [
      { label: "Assembly", note: "Tiny steps: add, load, jump", inside: [
        { label: "CPU parts", note: "Registers, a calculator, control", inside: [
          { label: "Logic gates", note: "AND, OR, NOT", inside: [
            { label: "Transistors", note: "Switches", on: true },
          ] },
        ] },
      ] },
    ] },
  ]}
/>

## If You Only Remember Five Things

1. **Everything is on or off,** written as 1 and 0.
2. **Gates** make simple decisions. Enough of them can calculate anything.
3. **The CPU repeats one loop:** fetch the next instruction, work out what it says, do it.
4. **Registers are its hands.** Memory is the shelf across the room, and very slow by comparison.
5. **Negative numbers use two's complement:** flip every bit, then add 1.

## 1. Numbers in Binary

Each place is worth twice the one to its right: ... 8, 4, 2, 1.

`1011` = 8 + 0 + 2 + 1 = **11**

| Name | Meaning |
|---|---|
| **Bit** | One 0 or 1 |
| **Byte** | 8 bits: 256 different values |
| **Hexadecimal** | Four bits written as one symbol, 0 to 9 then A to F. `0xFF` = 255. |

**Negative numbers:** flip the bits and add 1. With 8 bits, 5 is `00000101`, so -5 is `11111011`. The nice part is that ordinary adding just works: 5 + (-5) overflows to 0.

**Overflow:** 8 signed bits hold -128 to 127. Add 1 to 127 and you get -128.

```python
def to_bits(n, size=8):
    return format(n & (2**size - 1), f"0{size}b")

to_bits(-5)  # '11111011'
```

**Decimals:** a **float** stores a number like scientific notation, in binary. 0.1 can't be written exactly, just as 1/3 can't in decimal. That's why `0.1 + 0.2` isn't quite `0.3`.

## 2. Logic Gates

| A | B | AND | OR | XOR | NAND |
|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 1 |
| 0 | 1 | 0 | 1 | 1 | 1 |
| 1 | 0 | 0 | 1 | 1 | 1 |
| 1 | 1 | 1 | 1 | 0 | 0 |

**NAND can build all the others.** So you could make a whole computer out of one kind of part.

**Adding two bits:** the result is `A XOR B`, and the carry is `A AND B`. Chain them, and you can add numbers of any size:

```python
def add(a, b):
    while b:
        a, b = a ^ b, (a & b) << 1      # sum without carries, then the carries
    return a

add(11, 6)  # 17
```

**Two kinds of circuit:**

- **Combinational:** the output depends only on the input right now. Adding, choosing.
- **Sequential:** it also remembers. A **flip-flop** holds one bit and changes only when the **clock** ticks. A row of them is a **register**.

The clock is the drumbeat. At 4 GHz it ticks 4 billion times a second. A signal must get through all the gates between two ticks, and that limits the speed.

## 3. The Loop Inside a CPU

<Flow
  caption="This is all it ever does."
  loop="Billions of times a second"
  steps={[
    { title: "Fetch", note: "Get the next instruction" },
    { title: "Decode", note: "What does it say?" },
    { title: "Execute", note: "Add, compare..." },
    { title: "Memory", note: "Read or write, if needed" },
    { title: "Write back", note: "Save the result in a register" },
  ]}
/>

| Part | Job |
|---|---|
| **Program counter (PC)** | Where the next instruction is |
| **Registers** | A few dozen very fast boxes to work in |
| **ALU** | The calculator |
| **Control unit** | Reads the instruction and sets the switches |

**Pipelining** is an assembly line: while one instruction executes, the next is being decoded. If there's an `if`, the CPU *guesses* which way it will go so it can keep going. A wrong guess throws that work away.

<details>
<summary>When the assembly line gets stuck: hazards</summary>

| Hazard | Problem | Fix |
|---|---|---|
| **Data** | The next instruction needs a result that isn't saved yet | **Forwarding:** hand it over directly. After a load, you still wait one tick. |
| **Control** | We don't know yet which way the `if` goes | Guess, and throw the work away if wrong |
| **Structural** | Two steps need the same part | Have two of it |

A pipeline with `k` stages needs `n + k - 1` ticks for `n` instructions. One instruction doesn't get faster, but far more of them finish each second.

</details>

<details>
<summary>How long will a program take?</summary>

`time = instructions x ticks per instruction (CPI) / clock speed`

So a higher GHz alone doesn't win. At 3 GHz with a CPI of 1.5 you get 2 billion instructions a second. At 2.5 GHz with a CPI of 1, you get 2.5 billion.

</details>

## 4. Reading Assembly

Assembly is the CPU's own steps in readable form. This is **RISC-V**, a small, tidy and open version. ARM (phones, Macs) looks similar.

```asm
        li   t0, 0             # total = 0
        li   t1, 1             # i = 1
        li   t2, 5             # the last number
loop:   bgt  t1, t2, done      # if i > 5, go to done
        add  t0, t0, t1        # total = total + i
        addi t1, t1, 1         # i = i + 1
        j    loop              # go back
done:                          # total is 15
```

A `while` loop is just a test and a jump backwards. An `if` is a jump over some lines.

| Step | Meaning |
|---|---|
| `add t0, t1, t2` | t0 = t1 + t2 |
| `lw t0, 8(s0)` | Load from memory, 8 bytes after the address in `s0` |
| `sw t0, 0(s0)` | Store into memory |
| `beq t0, t1, label` | Jump if they're equal |
| `jal function` | Call: remember where to come back to (in `ra`), then jump |
| `ret` (or `jr ra`) | Return |

**An array is just an address.** Item `i` of a list of 4-byte numbers is at `start + 4 x i`. That's what `a[i]` means, and why counting starts at 0. See [C Pointers](../programming-languages/c-pointers.md).

**The stack:** when a function calls another, it saves its registers and return address in memory, then restores them later. Endless recursion fills that space: a stack overflow.

**By habit,** `a0` to `a7` hold what you pass to a function, and `a0` holds the answer. A function may overwrite the `t` registers, but must put the `s` registers back as it found them.

<details>
<summary>From C to a running program, and where things live</summary>

1. **Preprocessor:** pastes in the `#include` files.
2. **Compiler:** turns C into assembly.
3. **Assembler:** turns assembly into machine code.
4. **Linker:** joins your files and the libraries into one program.
5. **Loader:** puts it in memory and starts it.

| Part of memory | Holds |
|---|---|
| **Stack** (grows down) | Local variables, return addresses |
| **Heap** (grows up) | What you ask for with `malloc` |
| **Data** | Global variables |
| **Text** | The instructions |

</details>

## 5. Memory Is Slow

<Bars
  caption="Rough waiting time, in CPU ticks. A disk (SSD) would be over 100,000."
  bars={[
    { label: "Register", value: 1, display: "1" },
    { label: "L1 cache", value: 4, display: "about 4" },
    { label: "L2 cache", value: 14, display: "about 14" },
    { label: "L3 cache", value: 50, display: "about 50" },
    { label: "Main memory", value: 200, display: "about 200" },
  ]}
/>

A **cache** keeps recently used data close by. It also fetches the neighbours, 64 bytes at a time. So walking through a list in order is much faster than jumping around, even when Big-O says they're the same.

- **Spatial locality:** you'll probably need the neighbours soon. (Going through a list.)
- **Temporal locality:** you'll probably need the same thing again. (A loop counter.)

<details>
<summary>How a cache finds things</summary>

The address is cut into three parts:

| Tag | Index | Offset |
|---|---|---|
| Is it really the one I want? | Which shelf to look on | Which byte in the block |

- **Direct-mapped:** each block has one possible place. Quick, but two blocks can keep pushing each other out.
- **Set-associative:** a few possible places. The usual choice.
- **Fully associative:** anywhere. Fewest clashes, slowest to search.

**When it's full,** throw out the one that hasn't been used for longest (**LRU**).

**Average wait** = time for a hit + share of misses x time for a miss. With 1 tick, 5% and 100 ticks, that's 6 ticks. So a few misses matter a lot.

**Why it wasn't there:** never loaded before (*compulsory*), the cache is too small (*capacity*), or pushed out by another block (*conflict*).

**Writing:** *write-through* updates memory every time. *Write-back* waits until the block is thrown out, which is faster.

</details>

**Read next:** [Processes and Pipes](./processes-and-pipes.md).

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "What is 1011 in decimal?", answer: "8 + 2 + 1 = 11." },
    { ask: "How do you write a negative number in binary?", answer: "Take the positive one, flip every bit and add 1." },
    { ask: "What does a CPU do, over and over?", answer: "Fetch an instruction, decode it, execute it, and store the result." },
    { ask: "What's the difference between a register and memory?", answer: "Registers are a few boxes inside the CPU, about 200 times quicker to reach than main memory." },
    { ask: "Why is reading a list in order so fast?", answer: "The cache loads neighbours together, so the next items are already close." },
  ]}
/>
