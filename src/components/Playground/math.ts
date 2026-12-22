export const sizes = [10, 20, 50, 100, 1_000, 10_000, 100_000, 1_000_000]

const stepsPerSecond = 1e8
const year = 365 * 24 * 3600

/** Turns a number of seconds, given as a power of ten so it can be huge, into plain words. */
function timeText(log10Seconds: number): string {
  if (log10Seconds > Math.log10(1.4e10 * year)) return "Longer than the universe has existed"
  const seconds = 10 ** log10Seconds
  const units: [number, string][] = [
    [year, "year"],
    [24 * 3600, "day"],
    [3600, "hour"],
    [60, "minute"],
    [1, "second"],
  ]
  if (seconds < 0.1) return "Instant"
  if (seconds < 1) return "Under a second"
  const [size, unit] = units.find(([unitSize]) => seconds >= unitSize) ?? [1, "second"]
  const amount = Math.round(seconds / size)
  return `About ${amount.toLocaleString("en-US")} ${unit}${amount === 1 ? "" : "s"}`
}

export type GrowthRow = { name: string; steps: string; time: string; slow: boolean }

export function growthRows(n: number): GrowthRow[] {
  // Work with powers of ten, because 2ⁿ gets far too big for a normal number.
  const row = (name: string, log10Steps: number): GrowthRow => {
    const log10Seconds = log10Steps - Math.log10(stepsPerSecond)
    return {
      name,
      steps:
        log10Steps < 15
          ? Math.round(10 ** log10Steps).toLocaleString("en-US")
          : `A number with ${(Math.floor(log10Steps) + 1).toLocaleString("en-US")} digits`,
      time: timeText(log10Seconds),
      slow: log10Seconds >= 1,
    }
  }
  const log2 = Math.log2(n)
  return [
    row("O(1)", 0),
    row("O(log n)", Math.log10(Math.ceil(log2))),
    row("O(n)", Math.log10(n)),
    row("O(n log n)", Math.log10(n * Math.ceil(log2))),
    row("O(n²)", 2 * Math.log10(n)),
    row("O(2ⁿ)", n * Math.log10(2)),
  ]
}

export type Fit = { verdict: string; why: string; level: "good" | "ok" | "warn" | "bad" }

/** Rough guide for a laptop with no separate graphics card. Matches the tiers on the Ollama page. */
export function modelFit(ram: number, size: number): Fit {
  // Memory the rest of the computer needs: about 7.5 GB, or a bit under half on a small laptop.
  const most = ram - Math.min(7.5, ram * 0.47)
  if (size > most)
    return { verdict: "Don't", why: "It won't leave enough memory, so everything freezes.", level: "bad" }
  if (size > most - 1.5)
    return { verdict: "Tight", why: "Close your browser first, and expect it to be slow.", level: "warn" }
  if (size >= 7)
    return { verdict: "Fits, but slow", why: "There's room, but a big model writes slowly without a graphics card.", level: "warn" }
  if (size >= 5) return { verdict: "Fine", why: "A short wait, then steady.", level: "ok" }
  return { verdict: "Fast", why: "Plenty of room, and small enough to answer quickly.", level: "good" }
}
