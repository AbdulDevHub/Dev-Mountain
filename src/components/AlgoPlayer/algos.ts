import type { Frame } from "../StepPlayer"

/** `labels` names boxes by position, such as "left". `resting` boxes have been ruled out. */
export type AlgoFrame = Frame & {
  goal: string
  cells: (string | number)[]
  active: number[]
  settled: number[]
  resting: number[]
  labels: Record<number, string>
}

export type Algo = { title: string; language: string; code: string; examples: AlgoFrame[][] }

const range = (from: number, to: number): number[] =>
  Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i)

const without = (length: number, lo: number, hi: number): number[] =>
  range(0, length).filter((i) => i < lo || i > hi)

function binarySearch(cells: number[], target: number): AlgoFrame[] {
  const frames: AlgoFrame[] = []
  let lo = 0
  let hi = cells.length - 1
  const add = (line: number, text: string, mid?: number, found = false): void => {
    const labels: Record<number, string> = {}
    if (lo <= hi) {
      labels[lo] = lo === hi ? "lo, hi" : "lo"
      if (lo !== hi) labels[hi] = "hi"
      if (mid !== undefined) labels[mid] = labels[mid] ? `${labels[mid]}, mid` : "mid"
    }
    frames.push({
      goal: `Looking for ${target}`,
      line,
      text,
      cells,
      labels: found && mid !== undefined ? { [mid]: "found" } : labels,
      active: mid === undefined ? [] : [mid],
      settled: [],
      resting: without(cells.length, lo, hi),
    })
  }
  add(2, "Start with the whole list. It must be sorted.")
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2)
    const item = cells[mid]
    add(4, `Look in the middle: ${item}.`, mid)
    if (item === target) {
      add(6, `That's it. Found ${target}!`, mid, true)
      return frames
    }
    if (item < target) {
      lo = mid + 1
      add(8, `${item} is too small, so drop it and everything to its left.`)
    } else {
      hi = mid - 1
      add(10, `${item} is too big, so drop it and everything to its right.`)
    }
  }
  add(11, `Nothing is left, so ${target} isn't in the list.`)
  return frames
}

function findPair(cells: number[], target: number): AlgoFrame[] {
  const frames: AlgoFrame[] = []
  let left = 0
  let right = cells.length - 1
  const add = (line: number, text: string): void => {
    frames.push({
      goal: `Find two numbers that add up to ${target}`,
      line,
      text,
      cells,
      labels: left === right ? { [left]: "left, right" } : { [left]: "left", [right]: "right" },
      active: left === right ? [] : [left, right],
      settled: [],
      resting: without(cells.length, left, right),
    })
  }
  add(2, "Put one finger on each end. The list must be sorted.")
  while (left < right) {
    const [a, b] = [cells[left], cells[right]]
    const sum = `${a} + ${b} = ${a + b}`
    if (a + b === target) {
      add(6, `${sum}. Found it!`)
      return frames
    }
    if (a + b < target) {
      add(7, `${sum}. Too small, so we need a bigger number.`)
      left++
      add(8, "Move the left finger in.")
    } else {
      add(9, `${sum}. Too big, so we need a smaller number.`)
      right--
      add(10, "Move the right finger in.")
    }
  }
  add(11, `The fingers met, so no pair adds up to ${target}.`)
  return frames
}

function longestUnique(word: string): AlgoFrame[] {
  const cells = [...word]
  const frames: AlgoFrame[] = []
  let left = 0
  let best = 0
  // `end` is one past the last letter inside the window.
  const add = (line: number, text: string, end: number, active: number[] = []): void => {
    frames.push({
      goal: `Longest run with no repeated letter. Best so far: ${best}`,
      line,
      text,
      cells,
      labels: {},
      active,
      settled: range(left, end),
      resting: range(0, left),
    })
  }
  add(3, "The window starts empty.", 0)
  cells.forEach((letter, right) => {
    while (cells.slice(left, right).includes(letter)) {
      add(5, `The window already has "${letter}", so it has to shrink first.`, right, [right])
      const dropped = cells[left]
      left++
      add(7, `Drop "${dropped}" from the left.`, right, [right])
    }
    const size = right - left + 1
    const isBest = size > best
    best = Math.max(best, size)
    add(9, `Add "${letter}". The window is now ${size} long${isBest ? ", the best so far" : ""}.`, right + 1, [right])
  })
  add(10, `Done. The longest run is ${best}.`, cells.length)
  return frames
}

function factorial(n: number): AlgoFrame[] {
  const frames: AlgoFrame[] = []
  const add = (line: number, text: string, depth: number): void => {
    const cells = range(0, depth).map((i) => `f(${n - i})`)
    frames.push({
      goal: `factorial(${n}). Each box is a call that's still waiting`,
      line,
      text,
      cells,
      labels: { [depth - 1]: "now" },
      active: [depth - 1],
      settled: [],
      resting: [],
    })
  }
  for (let k = n; k > 1; k--) add(3, `f(${k}) needs f(${k - 1}) first, so it waits.`, n - k + 1)
  add(2, "f(1) is the base case. It knows the answer: 1.", n)
  let answer = 1
  for (let k = 2; k <= n; k++) {
    const before = answer
    answer *= k
    add(3, `f(${k}) wakes up: ${k} x ${before} = ${answer}.${k === n ? " Done!" : ""}`, n - k + 1)
  }
  return frames
}

function pointers(): AlgoFrame[] {
  const frames: AlgoFrame[] = []
  const boxes: Record<string, string | number> = { x: "?", y: "?", p: "?" }
  const names = ["x", "y", "p"]
  // `changed` is the box being written; `target` is the box p points to.
  const add = (line: number, text: string, changed: string, target?: string): void => {
    frames.push({
      goal: "Three boxes in memory, each with its own address",
      line,
      text,
      cells: names.map((name) => boxes[name]),
      active: [names.indexOf(changed)],
      settled: target && target !== changed ? [names.indexOf(target)] : [],
      resting: [],
      labels: { 0: "x at 100", 1: "y at 104", 2: "p at 200" },
    })
  }
  boxes.x = 42
  add(1, "x is a box at address 100. It holds 42.", "x")
  boxes.y = 7
  add(2, "y is another box, at address 104. It holds 7.", "y")
  boxes.p = 100
  add(3, "p holds x's address, 100. So p points to x.", "p", "x")
  boxes.x = 50
  add(4, "*p means \"the box p points to\". That's x, so x becomes 50.", "x", "x")
  boxes.p = 104
  add(5, "No star, so p itself changes. Now it points to y.", "p", "y")
  boxes.y = 8
  add(6, "The same *p now changes y. x is left alone.", "y", "y")
  return frames
}

const sorted = [2, 5, 8, 12, 16, 23, 38]
const pairs = [1, 2, 4, 6, 11]

export const algos: Record<"binarySearch" | "twoPointers" | "slidingWindow" | "callStack" | "pointers", Algo> = {
  binarySearch: {
    title: "Binary Search, Step by Step",
    language: "python",
    examples: [23, 2, 16, 9].map((target) => binarySearch(sorted, target)),
    code: `def binary_search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
  },
  twoPointers: {
    title: "Two Pointers, Step by Step",
    language: "python",
    examples: [8, 13, 6, 9].map((target) => findPair(pairs, target)),
    code: `def find_pair(nums, target):
    left, right = 0, len(nums) - 1
    while left < right:
        total = nums[left] + nums[right]
        if total == target:
            return [left, right]
        if total < target:
            left += 1
        else:
            right -= 1
    return []`,
  },
  slidingWindow: {
    title: "Sliding Window, Step by Step",
    language: "python",
    examples: ["abcab", "pwwkew", "banana"].map(longestUnique),
    code: `def longest_unique(text):
    inside = set()
    left = best = 0
    for right, letter in enumerate(text):
        while letter in inside:
            inside.remove(text[left])
            left += 1
        inside.add(letter)
        best = max(best, right - left + 1)
    return best`,
  },
  pointers: {
    title: "Pointers, Step by Step",
    language: "c",
    examples: [pointers()],
    code: `int x = 42;
int y = 7;
int *p = &x;
*p = 50;
p = &y;
*p = 8;`,
  },
  callStack: {
    title: "The Call Stack, Step by Step",
    language: "java",
    examples: [4, 5, 3].map(factorial),
    code: `int factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}`,
  },
}
