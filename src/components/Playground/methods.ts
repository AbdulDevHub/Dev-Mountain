export const nums = [4, 1, 5, 2]

type Method = { code: string; result: unknown; used: number[]; note: string }

/** `used` lists the positions it looks at. Results come from really running the code. */
export const methods: Record<string, Method> = {
  map: {
    code: "nums.map(n => n * 10)",
    result: nums.map((n) => n * 10),
    used: [0, 1, 2, 3],
    note: "Changes every item. The new list is always the same length.",
  },
  filter: {
    code: "nums.filter(n => n > 3)",
    result: nums.filter((n) => n > 3),
    used: [0, 1, 2, 3],
    note: "Keeps the items that pass the test.",
  },
  find: {
    code: "nums.find(n => n > 3)",
    result: nums.find((n) => n > 3),
    used: [0],
    note: "The first item that passes, then it stops. Gives undefined if none do.",
  },
  some: {
    code: "nums.some(n => n > 4)",
    result: nums.some((n) => n > 4),
    used: [0, 1, 2],
    note: "Does at least one pass? It stops at the first yes, which is 5.",
  },
  every: {
    code: "nums.every(n => n > 3)",
    result: nums.every((n) => n > 3),
    used: [0, 1],
    note: "Do they all pass? It stops at the first no, which is 1.",
  },
  reduce: {
    code: "nums.reduce((total, n) => total + n, 0)",
    result: nums.reduce((total, n) => total + n, 0),
    used: [0, 1, 2, 3],
    note: "Rolls everything into one value: 0, then 4, 5, 10 and 12.",
  },
  toSorted: {
    code: "nums.toSorted((a, b) => a - b)",
    result: [...nums].sort((a, b) => a - b),
    used: [0, 1, 2, 3],
    note: "A new list, smallest first. Plain sort() would change nums itself.",
  },
}
