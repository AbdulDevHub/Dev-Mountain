/** The rule: $10 delivery, free from $100, and a negative total is refused. */
type Shipping = (total: number) => number

const check = (total: number): void => {
  if (total < 0) throw new Error("Bad total")
}

export const correct: Shipping = (total) => {
  check(total)
  return total >= 100 ? 0 : 10
}

export const bugs: { name: string; run: Shipping }[] = [
  { name: "Delivery is always free", run: (total) => (check(total), 0) },
  { name: "Delivery is never free", run: (total) => (check(total), 10) },
  { name: "Wrote > instead of >=", run: (total) => (check(total), total > 100 ? 0 : 10) },
  { name: "Forgot to refuse negative totals", run: (total) => (total >= 100 ? 0 : 10) },
]

export const tests = [
  { label: "$50 pays $10", total: 50 },
  { label: "$150 is free", total: 150 },
  { label: "$100 is free", total: 100 },
  { label: "-$5 is refused", total: -5 },
]

const outcome = (run: Shipping, total: number): number | "refused" => {
  try {
    return run(total)
  } catch {
    return "refused"
  }
}

/** Does this test give a different answer on the broken code? */
export const catches = (total: number, run: Shipping): boolean =>
  outcome(run, total) !== outcome(correct, total)
