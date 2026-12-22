import type { Frame } from "../StepPlayer"

/** `active` is the item being handled, `settled` the ones already in order, `resting` out of play. */
export type SortFrame = Frame & {
  items: number[]
  active: number[]
  settled: number[]
  resting: number[]
}

export type Sort = { title: string; code: string; settledMeans: string; frames: (input: number[]) => SortFrame[] }

const range = (from: number, to: number): number[] =>
  Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i)

/** Collects frames. Copies the list each time, because the sorts below change it as they go. */
function recorder(items: number[]) {
  const frames: SortFrame[] = []
  const add = (
    line: number,
    text: string,
    marks: Partial<Pick<SortFrame, "active" | "settled" | "resting">> = {},
  ): void => {
    frames.push({ line, text, items: [...items], active: [], settled: [], resting: [], ...marks })
  }
  return { frames, add }
}

function insertionFrames(input: number[]): SortFrame[] {
  const a = [...input]
  const { frames, add } = recorder(a)
  add(1, `Start. Treat ${a[0]} as a sorted list of one.`, { settled: [0] })
  for (let i = 1; i < a.length; i++) {
    const key = a[i]
    add(3, `Pick up ${key}. Where does it fit among the sorted ones?`, {
      active: [i],
      settled: range(0, i),
    })
    let j = i
    while (j > 0 && a[j - 1] > key) {
      const bigger = a[j - 1]
      a[j] = bigger
      a[j - 1] = key
      j--
      add(6, `${bigger} is bigger than ${key}, so ${bigger} moves right.`, {
        active: [j],
        settled: range(0, i + 1),
      })
    }
    add(
      8,
      j === 0 ? `Nothing left to check. ${key} goes first.` : `${a[j - 1]} is smaller, so ${key} stops here.`,
      { active: [j], settled: range(0, i + 1) },
    )
  }
  add(9, "Every item has been placed. Done!", { settled: range(0, a.length) })
  return frames
}

function quickFrames(input: number[]): SortFrame[] {
  const a = [...input]
  const { frames, add } = recorder(a)
  const settled = new Set<number>()
  const outside = (lo: number, hi: number): number[] =>
    range(0, a.length).filter((i) => (i < lo || i > hi) && !settled.has(i))

  const sort = (lo: number, hi: number): void => {
    if (lo > hi) return
    if (lo === hi) {
      settled.add(lo)
      add(3, `Only ${a[lo]} is left on this side, so it's already in place.`, {
        active: [lo],
        settled: [...settled],
        resting: outside(lo, hi),
      })
      return
    }
    const marks = (active: number[]) => ({
      active,
      settled: [...settled],
      resting: outside(lo, hi),
    })
    const pivot = a[hi]
    add(4, `Take the last item, ${pivot}, as the pivot.`, marks([hi]))
    let i = lo
    for (let j = lo; j < hi; j++) {
      const item = a[j]
      if (item < pivot) {
        ;[a[i], a[j]] = [a[j], a[i]]
        add(8, `${item} is smaller than ${pivot}, so it goes on the left.`, marks([i, hi]))
        i++
      } else {
        add(7, `${item} is bigger than ${pivot}. Leave it.`, marks([j, hi]))
      }
    }
    ;[a[i], a[hi]] = [a[hi], a[i]]
    settled.add(i)
    add(10, `Put ${pivot} between the two sides. It never has to move again.`, marks([i]))
    sort(lo, i - 1)
    sort(i + 1, hi)
  }

  add(1, "Start. Nothing is in place yet.")
  sort(0, a.length - 1)
  add(12, "Both sides are sorted. Done!", { settled: range(0, a.length) })
  return frames
}

function mergeFrames(input: number[]): SortFrame[] {
  const a = [...input]
  const { frames, add } = recorder(a)
  const show = (items: number[]): string => items.join(", ")

  const sort = (lo: number, hi: number): void => {
    if (hi - lo <= 1) return
    const mid = lo + Math.floor((hi - lo) / 2)
    const resting = range(0, a.length).filter((i) => i < lo || i >= hi)
    add(4, `Split into ${show(a.slice(lo, mid))} and ${show(a.slice(mid, hi))}.`, {
      active: range(lo, mid),
      resting,
    })
    sort(lo, mid)
    sort(mid, hi)

    const left = a.slice(lo, mid)
    const right = a.slice(mid, hi)
    let k = lo
    // The picture shows merged items first, then whatever is still waiting on each side.
    const place = (line: number, text: string): void => {
      const merged = a.slice(lo, k)
      a.splice(lo, hi - lo, ...merged, ...left, ...right)
      add(line, text, { active: [k - 1], settled: range(lo, k), resting })
    }
    const take = (side: number[]): number => {
      const item = side.shift() as number
      a[k] = item
      k++
      return item
    }
    while (left.length && right.length) {
      const [l, r] = [left[0], right[0]]
      if (l <= r) {
        take(left)
        place(12, `Compare the front items, ${l} and ${r}. ${l} is smaller, so take it.`)
      } else {
        take(right)
        place(15, `Compare the front items, ${l} and ${r}. ${r} is smaller, so take it.`)
      }
    }
    const line = left.length ? 17 : 18
    while (left.length || right.length) {
      const item = take(left.length ? left : right)
      place(line, `The other side is empty, so ${item} just follows.`)
    }
  }

  add(1, "Start. One mixed-up list.")
  sort(0, a.length)
  add(19, "Everything is merged. Done!", { settled: range(0, a.length) })
  return frames
}

export const sorts: Record<"insertion" | "merge" | "quick", Sort> = {
  insertion: {
    title: "Insertion Sort, Step by Step",
    settledMeans: "sorted so far",
    frames: insertionFrames,
    code: `def insertion_sort(a):
    for i in range(1, len(a)):
        key = a[i]
        j = i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key
    return a`,
  },
  merge: {
    title: "Merge Sort, Step by Step",
    settledMeans: "merged",
    frames: mergeFrames,
    code: `def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    left = merge_sort(a[:mid])
    right = merge_sort(a[mid:])

    merged = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1
    merged.extend(left[i:])
    merged.extend(right[j:])
    return merged`,
  },
  quick: {
    title: "Quick Sort, Step by Step",
    settledMeans: "in its final place",
    frames: quickFrames,
    code: `def quick_sort(a, lo, hi):
    if lo >= hi:
        return
    pivot = a[hi]
    i = lo
    for j in range(lo, hi):
        if a[j] < pivot:
            a[i], a[j] = a[j], a[i]
            i += 1
    a[i], a[hi] = a[hi], a[i]
    quick_sort(a, lo, i - 1)
    quick_sort(a, i + 1, hi)`,
  },
}
