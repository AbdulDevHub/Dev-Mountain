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
