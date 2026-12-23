/** The practice line. The cursor sits on the "i" of "big". */
export const line = 'say "hello big world" now'
export const cursor = 12

export const verbs = [
  { key: "d", name: "Delete" },
  { key: "c", name: "Change" },
  { key: "y", name: "Copy" },
] as const
export type Verb = (typeof verbs)[number]["key"]

/** `from` and `to` are the characters each target covers (`to` is not included). */
export const targets = [
  { key: "w", name: "To the Next Word", from: 12, to: 15 },
  { key: "iw", name: "This Whole Word", from: 11, to: 14 },
  { key: 'i"', name: "Inside the Quotes", from: 5, to: 20 },
  { key: "$", name: "To the End of the Line", from: 12, to: line.length },
  { key: "line", name: "The Whole Line", from: 0, to: line.length },
] as const
export type Target = (typeof targets)[number]

export function press(verb: Verb, target: Target): { keys: string; from: number; to: number; after: string } {
  const whole = target.key === "line"
  const { from } = target
  // "cw" is a special case in Vim: it stops at the end of the word and leaves the space.
  const to = verb === "c" && target.key === "w" ? 14 : target.to
  return {
    keys: verb + (whole ? verb : target.key),
    from,
    to,
    after: verb === "y" ? line : line.slice(0, from) + line.slice(to),
  }
}
