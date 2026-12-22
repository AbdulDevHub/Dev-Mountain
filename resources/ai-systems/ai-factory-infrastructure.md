---
title: "Inside an AI Factory: Power, Cooling and GPUs"
sidebar_label: AI Factory Infrastructure
description: A visual guide to how AI data centers turn grid power into tokens, covering electricity, racks, networking, cooling, construction and economics.
tags: [ai, infrastructure, gpus, data-centers, hardware, notes]
---

import { Flow, Bars } from "@site/src/components/Diagrams"

An AI factory turns **electricity into tokens**, then has to get rid of the heat. Power is the scarce part, so the number to watch is **tokens per watt**.

<Flow
  caption="The whole page in one line. Almost every watt that reaches a GPU leaves again as heat."
  steps={[
    { title: "Power", note: "Grid or on-site gas" },
    { title: "Rack", note: "AC becomes DC" },
    { title: "GPUs", note: "Linked by a fast network" },
    { title: "Tokens", note: "What gets sold" },
    { title: "Heat", note: "Carried out by liquid" },
  ]}
/>

:::note Source
Notes from [Inside an AI Factory: Power, Cooling, and GPUs Explained](https://www.youtube.com/watch?v=QKNsHZatiWU) (freeCodeCamp.org). Figures are as stated in the video. The main example is Abilene, the Stargate campus in Texas.
:::

## 1. From the Grid to the Chip

<Flow
  caption="Voltage steps down at every stage. These are the Abilene figures, with a GB300 rack at the end."
  steps={[
    { value: "345 kV", title: "Grid", note: "Long-distance lines" },
    { value: "34.5 kV", title: "Substation", note: "Feeds each hall" },
    { value: "480 V", title: "Hall", note: "Rows, racks, pumps" },
    { value: "50 V DC", title: "Rack", note: "Power shelves and bus bar" },
    { value: "~1 V", title: "Chip", note: "Regulators beside the GPU" },
  ]}
/>

- **Why start so high?** Heat loss grows with the square of the current. High voltage means low current, so less is wasted on the way.
- **Why convert so late?** At 1 V the current is massive, so the last step happens as close to the chip as possible.

| Device | Job |
|---|---|
| **Transformer** | Steps AC voltage up or down |
| **Rectifier** | AC to DC |
| **Inverter** | DC to AC |
| **Power supply unit (PSU)** | AC to the DC that electronics use |
| **UPS** | Rectifier + battery + inverter, so the load never sees a gap |

**PUE** (power usage effectiveness) is total facility power divided by IT power. Closer to 1 is better: 1,800 / 1,500 = 1.2.

## 2. When the Power Fails

<Flow
  caption="Each layer only has to last until the next one takes over."
  steps={[
    { value: "Instant", title: "Capacitors", note: "Cover the first ~10 ms" },
    { value: "~10 ms", title: "Batteries", note: "Inside the UPS" },
    { value: "1 to 2 min", title: "Generators", note: "Diesel or gas" },
  ]}
/>

- A UPS always converts AC to DC and back, with the battery in the middle, so there is no switchover. The cost is about 5% of the power.
- If the inverter breaks, a **static bypass** feeds the load directly. Until it is fixed, a grid failure would drop the load.

## 3. Inside a GB300 NVL72 Rack

| Part | GB300 NVL72 |
|---|---|
| **GPUs** | 72 |
| **Weight** | About 1.5 tons |
| **Power supplies** | 8 shelves x 6 PSUs = 48, hot swappable |
| **Supply vs peak load** | About 264 kW vs 142 kW; the extra is redundancy |
| **Bus bar** | 50 to 51 V DC |

## 4. What the GPUs Are Doing

**Training** repeats a forward pass, loss, backward pass and update. **Inference** has two phases, each with a different bottleneck:

<Flow
  caption="Inference. Some sites run prefill and decode on different hardware."
  steps={[
    { title: "Prompt" },
    { title: "Prefill", note: "Limited by compute. Sets time to first token." },
    { title: "KV cache", note: "Saved work for earlier tokens. Uses memory." },
    { title: "Decode", note: "Limited by memory bandwidth. Sets the gap between tokens." },
    { title: "Answer" },
  ]}
/>

- **Longer requests mean fewer users.** In the video's example, 64 GB of cache fits about 25 requests of 8,000 tokens, but only about 6 at four times the length.
- **Throughput** is tokens per second for everyone. **Interactivity** is tokens per second per user: 40 means a new token every 25 ms.
- **Mixture of experts** uses only part of the model at each step (95 billion of 2.4 trillion parameters in the example).

## 5. Connecting the GPUs

| Distance | Technology | Notes |
|---|---|---|
| **Inside a rack** (scale-up) | NVLink | Every GPU is one hop from the other 71 |
| **Between racks** (scale-out) | InfiniBand | Needed to train across racks |
| **Between sites** | Dedicated fiber | Microsoft links Atlanta and Wisconsin |

**Spine-leaf** is the usual layout between racks. Racks plug into a **leaf** switch, and leaves connect through **spine** switches. Traffic between GPUs on the same leaf stays on that leaf; everything else goes up through the spine.

- **Oversubscription** means more ports down than up. At 2:1, moving 256 Gb takes 0.32 s instead of 0.16 s.
- Google's TPUs use mirror-based **optical circuit switches** that route around faults.

| Cable | Reach |
|---|---|
| **Passive copper** | Up to 2 m: simple and low power |
| **Multimode fiber** | Up to 50 m |
| **Single-mode fiber (DR4)** | Up to 500 m |

## 6. Getting the Heat Out

<Bars
  caption="Flow needed to remove 100 kW with a 10 °C rise, in litres per second, drawn to scale. This is why AI racks use liquid."
  bars={[
    { label: "Air", value: 8292, display: "8,292 L/s" },
    { label: "Water", value: 2.39, display: "2.39 L/s" },
  ]}
/>

<Flow
  caption="Two separate loops meet at the CDU (coolant distribution unit), so facility water never touches the chips."
  loop="Cooled liquid returns"
  steps={[
    { title: "Chip", note: "Makes the heat" },
    { title: "Cold plate", note: "Copper block with coolant" },
    { title: "CDU", note: "Hands heat to facility water" },
    { title: "Chiller", note: "Releases it outdoors" },
  ]}
/>

| Method | How it works |
|---|---|
| **Air** | Fans and room air handlers; the older approach |
| **Cold plate** | Coolant through plates on each chip |
| **Rear door exchanger** | Radiator on the rack catches leftover heat |
| **Immersion** | Racks sit in non-conductive fluid; less common for AI |

**Releasing it outdoors:** dry coolers and air-cooled chillers use little water. Wet cooling evaporates water, so it needs constant top-ups. Abilene uses air-cooled chillers because the region is dry.

:::tip Watch the chip, not just the coolant
Halving the flow doubles the temperature rise. In one case, half the flow pushed a chip to 85 °C against an 80 °C limit, although the water arrived at a normal 30 °C.
:::

## 7. Finding Enough Power

Joining the grid can take years, so many sites make their own power first. Abilene uses 350 MW of on-site gas as a bridge, which becomes backup once the grid takes over.

| Supply model | Meaning |
|---|---|
| **Grid supply** | Utility first, separate backup |
| **Grid parallel** | Own generation, grid for peaks |
| **Export only** | Own generation, surplus sold |
| **Behind the meter** | No grid connection |

| Gas turbine | Efficiency | Best for |
|---|---|---|
| **Simple cycle** | 30 to 40% | Short peaks: cheaper, starts faster |
| **Combined cycle** | Up to 64% | Running most of the year (the video's break-even is about 4,800 of 8,760 hours, depending on fuel price) |

**Building it:**

- **Greenfield** starts from empty land (Abilene). **Brownfield** reuses a building (Colossus 1 was an Electrolux factory).
- Capacity arrives in phases, so early halls earn while later ones are built.
- Turbines have multi-year lead times, so some operators repurpose truck, plane and ship engines.
- Crusoe makes its own switchboards in Tulsa to avoid waiting on suppliers.

## 8. What's Next: 800 V DC

<Flow
  caption="Moving the AC to DC conversion out of the rack frees space for more compute."
  steps={[
    { value: "Now", title: "In the Rack", note: "PSUs convert AC inside" },
    { value: "2026 to 2028", title: "Sidecar", note: "A side rack makes 800 V DC" },
    { value: "2028 to 2029", title: "Power Room", note: "The whole hall runs on DC" },
  ]}
/>

<Bars
  caption="Power lost in the cables when delivering 100 kW (10 milliohms per conductor). DC also needs about a third less copper."
  bars={[
    { label: "480 V AC", value: 434, display: "434 W" },
    { label: "800 V DC", value: 312.5, display: "312.5 W" },
  ]}
/>

## 9. Who Pays for It

<Flow
  caption="The Abilene deal. The financing depends on OpenAI continuing to pay."
  steps={[
    { title: "Crusoe", note: "Builds the campus" },
    { title: "Oracle", note: "Runs it as cloud capacity" },
    { title: "OpenAI", note: "Runs its workloads on it" },
  ]}
/>

- **Two ways to sell:** rent out GPU hours, or sell tokens through an API.
- **Long contracts matter:** CoreWeave made 98% of its 2025 revenue from committed contracts.
- **Backstops help financing:** NVIDIA agreed to buy CoreWeave's unsold capacity through April 2032, which helped it finance a $6.3 billion cluster.
- **Delays are normal:** Abilene had about 75% of its planned 1.2 GW by September 2026, against a mid-2026 target.

## Formulas

<details>
<summary>The five worth knowing</summary>

| Formula | Example |
|---|---|
| **Ohm's law**: V = I x R | 12 V across 6 ohms gives 2 A |
| **Power**: P = I x V | 100 kW at 800 V DC needs 125 A |
| **Power factor** | At 0.8, the same power needs 25% more current |
| **Heat removed** = mass flow x specific heat x temperature rise | Double the flow, half the rise |
| **Thermal resistance** (°C per watt) | At 0.2, a 100 W chip runs 20 °C above its coolant |

</details>
