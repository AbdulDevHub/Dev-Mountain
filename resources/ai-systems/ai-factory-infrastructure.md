---
title: "Inside an AI Factory: Power, Cooling and GPUs"
sidebar_label: AI Factory Infrastructure
description: A plain-language guide to how AI data centers turn electricity into AI answers, with diagrams for power, cooling, networking and cost.
tags: [ai, infrastructure, gpus, data-centers, hardware, notes]
---

import { Flow, Bars } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

An AI factory is a giant building full of computers that run AI. Electricity goes in and AI answers come out, and nearly all of that electricity ends up as heat that has to be removed.

<Flow
  play
  caption="The whole page in one line."
  steps={[
    { title: "Electricity", note: "From the grid or on-site gas" },
    { title: "Racks", note: "Tall cabinets of computers" },
    { title: "GPUs", note: "The chips that run AI" },
    { title: "Tokens", note: "Pieces of words: the product" },
    { title: "Heat", note: "Carried away by liquid" },
  ]}
/>

## If You Only Remember Five Things

1. **Power is the limit.** You can buy more chips, but getting enough electricity can take years.
2. **Electricity travels at high voltage and is used at low voltage,** so less is wasted on the way.
3. **There is always a backup,** and batteries cover the gap until generators start.
4. **Water beats air for cooling,** because it carries far more heat.
5. **GPUs work as a team,** so the cables between them matter as much as the chips.

## 1. How Electricity Reaches a Chip

<div className="lead">

Electricity arrives at a very high voltage and is stepped down again and again, until a chip gets about 1 volt.

</div>

Think of water in a pipe, where **voltage** is the pressure and **current** is how much is flowing. **Power** is the two multiplied together.

You can deliver the same power with high pressure and a small flow, or low pressure and a big flow. A big flow heats up the wires and wastes energy, so the voltage stays as high as it can for as long as it can.

<Flow
  play
  caption="Voltage drops at each stop. A kV is 1,000 volts; a home outlet is 120 or 230."
  steps={[
    { value: "345 kV", title: "Grid", note: "Long-distance lines" },
    { value: "34.5 kV", title: "Campus", note: "Shared between buildings" },
    { value: "480 V", title: "Hall", note: "One room of racks" },
    { value: "50 V", title: "Rack", note: "One cabinet" },
    { value: "~1 V", title: "Chip", note: "What a GPU uses" },
  ]}
/>

**The current changes type too.** The grid sends **AC**, which constantly switches direction, but chips need **DC**, which flows one way. So it has to be converted, and today that happens inside the rack.

<details>
<summary>Names of the Equipment</summary>

| Name | What it does |
|---|---|
| **Transformer** | Raises or lowers the voltage |
| **Rectifier** | Turns AC into DC |
| **Inverter** | Turns DC into AC |
| **Power supply (PSU)** | Turns AC into the DC a computer uses, like a laptop charger |
| **UPS** | A big battery that takes over instantly |

**PUE** is a score for how little power a building wastes. It is total power divided by the power that reaches the computers. A perfect score is 1.

</details>

## 2. What Happens in a Power Cut

<div className="lead">

Three backups take turns, each lasting just long enough for the next to start, so nothing switches off even for a moment.

</div>

<Flow
  play
  caption="Like passing a baton: small and instant first, big and slow last."
  steps={[
    { value: "Instantly", title: "Capacitors", note: "Tiny energy stores" },
    { value: "~0.01 seconds", title: "Batteries", note: "Hold for a few minutes" },
    { value: "1 to 2 minutes", title: "Generators", note: "Run until the grid is back" },
  ]}
/>

## 3. What the GPUs Do All Day

<div className="lead">

They either teach a model (**training**) or answer people with one (**inference**).

</div>

- **In training,** the model reads huge amounts of text, guesses, checks how wrong it was and adjusts, again and again.
- **Inference** is what happens when you send a message to a chatbot:

<Flow
  play
  caption="Why a chatbot pauses, then types word by word."
  steps={[
    { title: "Your message" },
    { title: "Read it", note: "All at once. This is the short pause." },
    { title: "Take notes", note: "Kept in memory so it never re-reads" },
    { title: "Write", note: "One token at a time" },
    { title: "The answer" },
  ]}
/>

**Long chats cost more** because those notes take up memory. Four times the text means roughly a quarter as many people can use the same GPU at once.

<details>
<summary>The Proper Names</summary>

| Plain words | Real term | Slowed down by |
|---|---|---|
| Read it | **Prefill** | How fast the chip can calculate |
| Take notes | **KV cache** | How much memory there is |
| Write | **Decode** | How fast memory can be read |

</details>

## 4. How the GPUs Talk to Each Other

<div className="lead">

One GPU is too small for a big model, so thousands share the work. A slow connection leaves expensive chips waiting.

</div>

<div className="stack">

| Where | Connection | Think of it as |
|---|---|---|
| **Same rack** | NVLink | People at one table |
| **Between racks** | InfiniBand | Phone calls between offices |
| **Between cities** | Fiber | A private line between branches |

</div>

**Copper or fiber?** Copper is cheap and simple, but it only works up to about 2 metres. Fiber uses light and reaches much further.

## 5. How They Stay Cool

<div className="lead">

A rack makes as much heat as dozens of electric heaters, in the space of a cupboard. Fans can't keep up, so liquid does the work.

</div>

<Bars
  caption="How much must flow past every second to cool the same 100 kW of equipment, drawn to scale."
  bars={[
    { label: "Air", value: 8292, display: "8,292 litres" },
    { label: "Water", value: 2.39, display: "2.39 litres" },
  ]}
/>

So liquid runs right up to the chips, much like the radiator in a car:

<Flow
  caption="There are really two loops. They swap heat in the middle but never mix, so the building's water never reaches the chips."
  loop="Cool liquid goes back"
  steps={[
    { title: "Chip", note: "Gets hot" },
    { title: "Cold plate", note: "Metal block on the chip, full of liquid" },
    { title: "Heat exchanger", note: "Passes heat to the building's water" },
    { title: "Outside", note: "Fans blow the heat away" },
  ]}
/>

**Does it use lots of water?** It depends. Some sites evaporate water to cool down, like sweating, and need constant top-ups. Others use fans and sealed loops, which need very little, and dry places like Texas tend to choose those.

## 6. Where All That Power Comes From

<div className="lead">

A big campus can need over a gigawatt, about what one large nuclear reactor makes.

</div>

Joining the grid can take years, so many sites start with their own gas generators and keep them as backup later.

| Option | In plain words |
|---|---|
| **Grid** | Buy it like everyone else, with your own backup |
| **Grid plus own** | Make some, buy more at busy times |
| **Behind the meter** | Make all of it, with no grid connection |

## 7. What's Changing Next

<div className="lead">

The plan is to move the AC to DC conversion out of the rack, which frees space for more chips.

</div>

Racks keep getting more powerful and are running out of room, so the conversion moves out in steps:

<Flow
  caption="The new version sends 800 volts of DC to the racks, which also needs less copper."
  steps={[
    { value: "Now", title: "Inside the rack", note: "Takes up space" },
    { value: "2026 to 2028", title: "Next to the rack", note: "In its own cabinet" },
    { value: "2028 to 2029", title: "In its own room", note: "One for the whole hall" },
  ]}
/>

## 8. Who Pays for It

<div className="lead">

These cost billions, so several companies split the job, and long contracts hold it all together.

</div>

This is the **Abilene** campus in Texas, part of the Stargate project:

<Flow
  caption="It only works while the company at the end keeps paying."
  steps={[
    { title: "Crusoe", note: "Builds it" },
    { title: "Oracle", note: "Rents it out" },
    { title: "OpenAI", note: "Uses it" },
  ]}
/>

Lenders want proof that someone will pay for years before they fund the building, and that's why long contracts matter so much.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    {
      ask: "What usually limits how big an AI factory can get?",
      answer: "Electricity. You can buy more chips, but getting enough power can take years.",
    },
    {
      ask: "Why does electricity travel at high voltage?",
      answer: "High voltage needs less current for the same power, so less is wasted as heat in the wires.",
    },
    {
      ask: "The power goes out. What takes over, in order?",
      answer: "Capacitors, then batteries, then generators.",
    },
    {
      ask: "Why does a chatbot pause before it starts typing?",
      answer: "It reads your whole message first. Then it writes one token at a time.",
    },
  ]}
/>

## Extra Details

<details>
<summary>Numbers from the Video</summary>

<div className="stack">

| What | Number |
|---|---|
| One NVIDIA GB300 rack | 72 GPUs, about 1.5 tons |
| Power for that rack | About 142 kW at its busiest, with supplies for 264 kW in case some fail |
| Abilene campus | 1.2 GW planned, about 75% ready by September 2026 |
| Gas at Abilene | 350 MW made on site |
| Power lost in a UPS | About 5% |
| Cable loss at 100 kW | 434 W with 480 V AC, 312.5 W with 800 V DC |
| Fiber reach | 50 m (multimode) or 500 m (single-mode) |

</div>

**Checked since (December 2026)**

- **Abilene:** Oracle now says the campus is [finished and fully running](https://www.datacenterdynamics.com/en/news/oracle-completes-openais-abilene-stargate-campus-in-texas-ahead-of-schedule/).
- **Gas:** the permit filing says [up to 360.5 MW](https://datacenterdynamics.com/en/news/natural-gas-plant-planned-for-stargate-ai-data-center-campus-report).
- **Rack power:** Lenovo lists short peaks of [up to 155 kW](https://lenovopress.lenovo.com/lp2357).

</details>

<details>
<summary>More Terms You May Run into</summary>

<div className="stack">

| Term | Meaning |
|---|---|
| **Tokens per watt** | How much AI output you get for the power. The key score for these sites. |
| **Scale-up / scale-out** | Connecting GPUs inside one rack / across many racks |
| **Leaf and spine** | Two layers of network switches. Racks plug into a leaf; leaves connect through the spine. |
| **CDU** | The heat exchanger box between the two cooling loops |
| **Immersion cooling** | Sinking computers in a liquid that does not conduct electricity |
| **Greenfield / brownfield** | Building on empty land / reusing an old building |
| **Simple / combined cycle** | Gas turbines: cheap and quick to start / efficient but only worth it if run most of the year |

</div>

</details>

**Source:** [Inside an AI Factory: Power, Cooling, and GPUs Explained](https://www.youtube.com/watch?v=QKNsHZatiWU) (freeCodeCamp.org). Figures are as stated in the video, unless a link says otherwise.
