---
title: "Inside an AI Factory: Power, Cooling and GPUs"
sidebar_label: AI Factory Infrastructure
description: Consolidated notes on how AI data centers turn grid power into tokens, covering electricity, racks, networking, cooling, construction and economics.
tags: [ai, infrastructure, gpus, data-centers, hardware, notes]
---

Consolidated course notes from [Inside an AI Factory: Power, Cooling, and GPUs Explained](https://www.youtube.com/watch?v=QKNsHZatiWU) (freeCodeCamp.org, 16 chapters, "From Watts to Tokens"). The course follows electricity from the grid to the GPUs, then the heat back outside, and ends with a real campus (Abilene, the Stargate site in Texas).

## 1. Electrical Primer

### Core Quantities
- **Current** (amps, I) is the flow of electrons; **voltage** is the difference in electrical potential between two points. Voltage still exists across an open circuit, like water pressure behind a closed valve.
- **Ohm's law**: V = I x R. A 12 V source across a 6 ohm resistor gives 2 A.
- **Power**: P = I x V. Heat loss grows with the square of current, so long-distance transmission uses high voltage and low current.

### AC, Three-Phase and Power Factor
- **Three-phase AC** adds three offset waves into steady power, while a single phase swings between zero and peak.
- **Power factor** measures how in sync current and voltage are. At a factor of 0.8, delivering the same power needs 25% more current (1 / 0.8).

### Key Equipment
| Device | Job |
|---|---|
| **Transformer** | Steps AC voltage up or down |
| **Rectifier** | Converts AC to DC |
| **Inverter** | Converts DC to AC |
| **Power supply unit (PSU)** | Converts AC to the DC that electronics consume |
| **UPS** | Rectifier plus inverter plus battery, so the load never sees an interruption |

- A UPS converts AC to DC and back to AC on purpose. The battery sits on the DC link, so when the grid fails the inverter keeps feeding the load with no switchover gap.
- Those two conversions are not free: 100 kW in may return about 95 kW.
- **Capacitors** cover the roughly 10 ms a battery needs to respond.

## 2. The Power Path From Grid to GPU

### Sources
- Thermal (nuclear, gas, coal) makes steam to spin turbines; wind and hydro are mechanical; **solar** and **fuel cells** (for example Bloom Energy) produce DC directly. The grid itself is AC.
- Transmission plus distribution is roughly 95% efficient, and on-site generation avoids most of that loss.
- Some sites run **behind the meter** (not on the utility grid), as xAI, SpaceX and Crusoe do. The benefit is skipping the grid interconnect queue.

### Site Power Chain
- High-voltage grid, then campus **substation**, then medium voltage building distribution, then rack **power shelves** (PSUs), then DC to the GPUs.
- Generators take one to two minutes to start, so the UPS bridges the gap. Diesel engines or gas turbines usually supply backup.

### GB300 NVL72 Rack
- Heavy (about 1.5 tons), with **8 power shelves** (4 top, 4 bottom), each holding **6 PSUs**, so 48 in total.
- Shelves supply about 264 kW against a peak load near 142 kW. The extra capacity is **redundancy**, and shelves are **hot swappable**.
- PSUs output about 50 to 51 V DC onto a vertical **bus bar** that feeds the compute trays.
- Hierarchy: chip, tray, rack, cluster. **Scale-up domain** is inside one rack; **scale-out domain** spans racks and beyond.

## 3. Workloads

### Why It Matters
- **Tokens per watt** is a key metric because power is the constraint. With a fixed power budget, tokens produced determine revenue.
- Size supply from the workload's **power trace** (peak, energy, transition speed), since ML loads are not steady.

### Training and Inference
- **Training**: forward pass, loss, backward pass, optimizer update. Models are sharded across devices using parallelism.
- **Inference**: **prefill** processes the prompt and builds the **KV cache**, then **decode** generates one token at a time.

| Phase | Bottleneck | Key metric |
|---|---|---|
| **Prefill** | Compute | Time to first token (TTFT) |
| **Decode** | Memory bandwidth | Inter-token latency |

- **Prefill/decode disaggregation** uses different hardware for each phase.
- **Throughput** is total tokens per second across users. **Interactivity** is tokens per second per user. At 40 tokens per second per user, inter-token latency is 25 ms.
- **Mixture of experts**: only a fraction of parameters is active per step (the example model activates 95 billion of 2.4 trillion).

### KV Cache and Memory
- The KV cache avoids recomputing keys and values for earlier tokens, but it uses memory.
- Example: at 327,680 bytes per token, 64 GB of cache fits about 25 requests of 8,000 tokens. Quadrupling tokens per request cuts concurrency to about 6.
- Reasoning models lengthen traces and raise memory demand. Techniques such as DeepSeek's multi-head latent attention shrink the cache, but **Jevons paradox** means wider use still raises total demand.

## 4. Power Sourcing

### Staging the Build
- Bring compute online in phases. CoreWeave had 50 MW ready on October 27 and 100 MW by November 24.
- Abilene is planned at 1.2 GW; about 75% (roughly 900 MW) was reported delivered by September 2026.
- Run **joint feasibility studies**: two campuses on one substation cannot both assume its full capacity.

### Supply Models
| Model | Description |
|---|---|
| **Grid supply** | Utility is the normal source, backup is separate |
| **Grid parallel** | Local generation plus reserved import for peaks |
| **Export only** | Self-generated, surplus sold to the grid |
| **Behind the meter** | Islanded, no grid connection |

### Gas Turbines
| Type | Efficiency | Role |
|---|---|---|
| **Simple cycle** | About 30 to 40% | Peaking, spins up faster, cheaper |
| **Combined cycle (CCGT)** | Up to about 64% | Base load, recovers waste heat with a steam turbine |

- Break-even idea: a CCGT costs far more to own each year (the video uses $60M vs $8M) but burns less fuel per MWh, so it only pays off when it runs most of the year. The video puts the crossover at about **4,800 of 8,760 hours**; that figure depends heavily on the fuel price assumed, so treat it as illustrative.
- Turbines have multi-year lead times, so operators also repurpose truck, airplane and ship engines.
- Power is a small share of a data center's bill of materials next to GPUs, so a premium is tolerable.
- Abilene built a **14-mile gas lateral** (a pipeline offshoot) to feed on-site turbines.

## 5. Site and Layout

- **Greenfield** is built from scratch (Abilene). **Brownfield** reuses existing structures (Colossus 1 was a former Electrolux factory with only 8 MW).
- A parcel needs land, fiber, power, possibly gas, the building and the equipment.
- Dig sequencing matters: move roads and fiber before excavating, or risk cutting a live hall and losing revenue.
- Some builders use temporary structures and redesign mid-project, so reconfiguration cost is real.

## 6. Power Distribution

### Abilene Phase 2 Example
- **345 kV** AC in, then a step-down transformer to **34.5 kV** (10:1) at the substation.
- **Medium voltage switchgear** protects circuits (breakers, surge handling) and gives each hall an independent feeder.
- Transform again to **480 V AC** at the hall, feed the building bus, then rows, racks and trays.
- Cooling pumps run on the same 480 V network.

### Efficiency
- **PUE** (power usage effectiveness) is total facility power divided by IT power, and the goal is to approach 1. Example: 1,800 / 1,500 = 1.2.

## 7. Keeping Racks Running Through Interruptions

- A modular UPS (Schneider Easy UPS3 example) holds the rectifier, DC link, inverters, battery interface and a **static bypass**.
- The static bypass skips the conversion path if the inverter fails. Risk: if utility power then fails too, the load drops until a generator takes over.
- **Capacitor energy**: E = C x V^2 / 2. A 0.2 F capacitor at 800 V holds 160 coulombs of charge, and the buffer time depends on how far the voltage can sag under load.
- Layers of protection: capacitors (instant), batteries (about 10 ms), generators (minutes).

## 8. Rack to Chip

- Power must go from 345 kV transmission to about **1 V** at the chip. Since P = I x V, current at the chip is massive.
- Each tray holds boards with **voltage regulator modules (VRMs)**, built from chokes (inductors) that smooth current.
- Put VRMs as close to the chip as possible to shorten high-current, low-voltage paths. HBM sits even closer to the GPU.
- Integrated voltage regulators move conversion further onto the package.

## 9. 800 V DC Distribution

### Why DC
- DC needs two conductors versus three for three-phase AC, so about **one third less copper**.
- For 100 kW: 480 V three-phase AC needs 120.3 A per conductor, 800 V DC needs 125 A.
- Resistive loss in the example: **434 W** (AC) versus **312.5 W** (DC), using 10 milliohms per conductor.
- Removing rack PSUs frees space for more compute, supporting racks heading toward 1 MW.

### Three Phases
| Phase | Timing | Change |
|---|---|---|
| **Today** | Now | AC enters the rack, PSUs convert inside |
| **Sidecar** | 2026 to 2028 | A side rack converts AC to 800 V DC, PSU shelves freed |
| **Upstream DC** | 2028 to 2029 | Medium voltage AC converts to 800 V DC in a power room, hall distributes DC |

- The compute rack stays the same in the later phases; it still needs DC-DC conversion down to device voltage.
- Tradeoff: lower voltage is safer, and the DC move needs many new parts.

## 10. Networking and Interconnects

### Scales of Communication
| Scale | Technology | Notes |
|---|---|---|
| **Scale-up** (in rack) | **NVLink** | All-to-all, every GPU one hop from another (72 GPUs in an NVL72) |
| **Scale-out** (across racks) | **InfiniBand** | Needed for pretraining across racks |
| **Cross-site** | Dedicated fiber | Microsoft Fairwater AI WAN links Atlanta and Wisconsin sites |

- Google TPUs use **optical circuit switches** (mirror-based) that reconfigure links around faults; a TPU v4 pod has 4,096 chips.
- Fairwater sites are two floors high for density, which adds floor loading problems with 1.5 ton racks.

### Fabric Details
- A **ConnectX-7** adapter runs 400 Gb/s over PCIe 5.
- **Quantum-2 QM9700** switch: 32 cages x 2 = 64 ports at 400 Gb/s.
- **Spine-leaf**: 32 ports down (four DGX H100 racks, 32 GPUs) and 32 up per leaf. Cross-leaf traffic stays on the leaf.
- Other topologies: **torus** and **dragonfly** (TPUs), plus custom fabrics such as AWS Trainium.
- Network specs use gigabits, which looks eight times faster than gigabytes.
- **Oversubscription** example: 4 x 400 Gb/s ports over 2 uplinks is 2:1, and moving 256 Gb takes at least 0.32 s versus 0.16 s at 1:1.

### Copper vs Optics
| Medium | Reach | Notes |
|---|---|---|
| **Passive copper** | Up to 2 m | Simple, low power, distorts beyond that |
| **Multimode optics** | Up to 50 m | Multiple light signals |
| **Single-mode (DR4)** | Up to 500 m | One beam, stronger signal |

- **Co-packaged optics** place the optical engine beside the switch chip, giving lower power and more bandwidth. **Pluggable optics** convert at the front panel.
- **Hardware-software codesign**: skipping scale-out bandwidth leaves a training-oriented site unable to train quickly.

## 11. Chip and Rack Heat Capture

### Why Liquid Beats Air
- To remove 100 kW with a 10 C rise: about **8,292 L/s of air** versus **2.39 L/s of water**.
- Water is about 1,000 kg/m3 versus 1.2 for air, and has about 4x the specific heat capacity.
- Heat transfer: heat rate = mass flow x specific heat x temperature change.

### Cooling Methods
| Method | How it works | Notes |
|---|---|---|
| **Air cooling** | Fans plus a computer room air handler (CRAH) | Legacy approach |
| **Cold plate** | Copper plates on chips, coolant loop through a **CDU** | Quick disconnects allow single-plate swaps |
| **Rear door heat exchanger** | Liquid radiator at the rack back catches leftover air heat | Pairs with cold plates |
| **Immersion** | Racks in dielectric fluid | Single-phase or two-phase (boiling); less common for AI |

- A CDU (coolant distribution unit) has coolant on both sides: technology coolant to the plates, facility water outside.

### Flow and Thermal Resistance
- Doubling flow halves the temperature rise (9.57 C at 2.5 kg/s becomes about half at 5 kg/s, for 100 kW).
- **Thermal resistance** (C per watt) sets the chip-to-coolant gap. At 0.2 C/W, 100 W needs a 20 C difference.
- Two chips on the same coolant can differ widely (67 C vs 83 C) due to different resistance.
- Pump pressure rises with the square of flow; the system settles where pump and circuit curves meet.

## 12. Heat Rejection and Water

- Flow: collect heat in warm coolant, move it through a CDU to a facility loop, release it outdoors.
- **Air-cooled chillers** (non-evaporative) are used at Abilene. Initial fill and maintenance still use water.
- **Dry coolers** pass heat across a radiator with blown air. **Wet cooling** evaporates water over a fill, which needs **makeup water** and **blowdown** (to remove concentrated minerals and prevent scaling).
- **Dry bulb** is ordinary air temperature; **wet bulb** includes evaporative cooling. They are equal only at 100% humidity, and dry air leaves more room for evaporative cooling.

## 13. Engineering, Procurement and Construction (EPC)

- **Engineering** sizes switchgear, transformers and connections. **Procurement** orders packages and reserves factory capacity. **Construction** builds foundations, brings in skids and connects the plant.
- Case: a 20 MW build whose rack density doubles from 100 kW to 200 kW concentrates the same load in half as many racks, so design changes ripple through the electrical and cooling plan.
- Operators are **verticalizing** to control lead times (Crusoe builds switchboards in its own Tulsa factory).

## 14. Controls, Operations and Reliability

- Monitor **chip-level temperatures**, not just coolant supply temperature.
- Case: row B gets 30 C water at half the flow (100 to 50 kg/s), return water rises from 35 C to 40 C, and a chip reaches 85 C against an 80 C limit.
- Capacity checks: before adding load to a row, confirm the power and cooling headroom both allow it.

## 15. GPU Cloud Economics

- CoreWeave drew 98% of 2025 revenue from **committed contracts**. Key questions: what is sold, who carries risk, how the cluster is financed.
- Two models: **GPU hours and cluster commitment** (customer runs its own stack) versus **selling tokens through a model API**.
- **Backstop example**: NVIDIA agreed to buy unsold CoreWeave capacity through April 2032, helping CoreWeave secure financing for a $6.3 billion cluster. The backstop price sits near break even, so the renter has an incentive to find customers.
- Electricity contracts: **fixed all-in price** (provider absorbs swings) or **pass-through** (customer pays increases).
- Abilene deal chain: **Crusoe** builds the campus, **Oracle** operates it as cloud capacity, **OpenAI** runs the workloads. Financing partners include Blue Owl Funds and Primary Digital Infrastructure, and the structure depends on OpenAI paying continuously.
- Delay case: first two buildings were energized around September 2025, later than announced, and 75% of campus capacity was delivered by September 2026 against a mid-2026 target.

## 16. Putting an AI Factory Together

- Work backward from the hardware: processor demand, then conversion losses, other rack loads and facility support. Example: 72 kW of processors plus 12 kW of other loads gives 90.26 kW at the DC bus and 93.05 kW at the AC bus.
- Then size rack distribution, backup, medium voltage, cooling and the GPU fabric. An inference-optimized site and a pretraining site need different networks.
- **Abilene choices**:
  - 350 MW of on-site gas as **bridge power**, later standby once ERCOT (the Texas grid) supplies the halls and cooling.
  - **Air-cooled chillers** to avoid water use in a dry region. The presenter argues this is partly a hedge, since electricity can be sourced many ways while water is finite.
  - Crusoe's Tulsa factory has produced over 200 switchboards for Abilene.
- Grid queues in many states, including Texas, can take years, so on-site generation is the main near-term route to scale.

## Key Numbers

| Item | Value |
|---|---|
| GB300 rack power shelves | 8 shelves x 6 PSUs, about 264 kW supply vs about 142 kW peak |
| Rack bus voltage | About 50 to 51 V DC |
| Rack weight | About 1.5 tons |
| Abilene voltage chain | 345 kV, 34.5 kV, 480 V AC |
| Abilene campus | 1.2 GW planned, about 75% delivered by Sept 2026 |
| Gas turbine efficiency | Simple cycle 30 to 40%, combined cycle up to about 64% |
| CCGT break-even (illustrative, fuel-price dependent) | About 4,800 of 8,760 hours per year |
| Air vs water for 100 kW, 10 C rise | 8,292 L/s vs 2.39 L/s |
| 800 V DC vs 480 V AC conductor loss | 312.5 W vs 434 W (100 kW, 10 milliohms) |
| Copper link reach | 2 m (multimode fiber 50 m, single-mode 500 m) |
| UPS conversion loss example | 100 kW in, about 95 kW out |
| PUE example | 1,800 / 1,500 = 1.2 |
