import { headId, history, reachable, type Repo } from "./engine"

export type Dot = { id: string; x: number; y: number; kind: "here" | "other" | "lost"; message: string }
export type Line = { key: string; d: string; lost: boolean }
/** `stem` is how far the label is from the edge of its circle, down or up */
export type Label = { text: string; x: number; y: number; width: number; kind: "head" | "branch" | "github"; stem: number }
export type Picture = { width: number; height: number; dots: Dot[]; lines: Line[]; labels: Label[] }

const COLUMN = 60
const ROW = 26
const RADIUS = 19
const EDGE = 32
/** From the middle of a circle to the middle of its first label */
const GAP = 38
/** Room for a line to pass between two labels */
const BEND = 40

/** Places the commits: `main` runs along the bottom, and other lines of work sit above it. */
export function draw(repo: Repo): Picture {
  const seen = repo.commits.filter((commit) => !repo.unseen.includes(commit.id))
  const byId = new Map(seen.map((commit) => [commit.id, commit]))
  const column = new Map<string, number>()
  for (const { id, parents } of seen) column.set(id, parents.length ? Math.max(...parents.map((p) => column.get(p)!)) + 1 : 0)

  // Follow each label back until it meets a line that's already drawn
  const lane = new Map<string, number>()
  const taken: [number, number][][] = [[]]
  const place = (tip: string, until: number): void => {
    const chain: string[] = []
    for (let id: string | undefined = tip; id && !lane.has(id); id = byId.get(id)!.parents[0]) chain.unshift(id)
    if (!chain.length) return
    const parent = byId.get(chain[0])!.parents[0]
    // The line in front of the first commit needs the space too
    const from = parent ? column.get(parent)! + 1 : 0
    const to = Math.max(until, column.get(tip)!)
    const free = (l: number): boolean => (taken[l] ?? []).every(([a, b]) => to < a || from > b)
    let row = parent ? lane.get(parent)! : 0
    // Carry straight on from the parent when nothing else does
    if (parent && !free(row)) for (row = 1; !free(row); row++);
    taken[row] = [...(taken[row] ?? []), [from, to]]
    for (const id of chain) lane.set(id, row)
    for (const id of chain) {
      const other = byId.get(id)!.parents[1]
      if (other) place(other, column.get(id)! - 1)
    }
  }
  const tips = [repo.branches.main, ...Object.values(repo.branches), headId(repo), ...Object.values(repo.tracking)]
  for (const tip of tips) if (tip) place(tip, 0)
  for (const commit of [...seen].reverse()) place(commit.id, 0)

  // Labels sit under the bottom line and above the others, moving outwards when they would overlap
  const current = "branch" in repo.head ? repo.head.branch : null
  const wanted = [
    ...Object.entries(repo.branches).map(([name, id]) => ({ text: name, id, kind: name === current ? "head" : "branch" })),
    ...(current ? [] : [{ text: "HEAD", id: headId(repo), kind: "head" }]),
    ...Object.entries(repo.tracking).map(([name, id]) => ({ text: `origin/${name}`, id, kind: "github" })),
  ] as { text: string; id: string; kind: Label["kind"] }[]
  const order = { head: 0, branch: 1, github: 2 }
  wanted.sort((a, b) => order[a.kind] - order[b.kind])
  const sized = wanted.map((label) => ({
    ...label,
    l: lane.get(label.id)!,
    column: column.get(label.id)!,
    width: label.text.length * 8.1 + 22,
  }))

  // A line that changes lanes bends right after the fork, or right before the merge. Columns move apart
  // where it would otherwise run behind a label or through another commit.
  const xs = [EDGE]
  const bendOf = (parent: string, child: string, i: number) => {
    const [low, high] = [lane.get(parent)!, lane.get(child)!].sort((a, b) => a - b)
    const gap = i === 0 ? column.get(parent)! : column.get(child)! - 1
    const inTheWay = [
      ...sized.filter(({ l }) => l > 0 && l >= low && l < high),
      ...seen
        .map(({ id }) => ({ l: lane.get(id)!, column: column.get(id)!, width: RADIUS * 2 }))
        .filter((dot) => dot.l > low && dot.l < high && (dot.column === gap || dot.column === gap + 1)),
    ]
    return { gap, inTheWay }
  }
  const startOf = ({ gap, inTheWay }: ReturnType<typeof bendOf>): number =>
    Math.max(xs[gap], ...inTheWay.filter((b) => b.column <= gap).map((b) => xs[b.column] + b.width / 2 + 6))
  const endOf = ({ gap, inTheWay }: ReturnType<typeof bendOf>): number =>
    Math.min(xs[gap + 1], ...inTheWay.filter((b) => b.column > gap).map((b) => xs[b.column] - b.width / 2 - 6))
  const bends = seen.flatMap((commit) => commit.parents.map((parent, i) => bendOf(parent, commit.id, i)))
  for (let c = 1; c <= Math.max(...column.values()); c++) {
    xs[c] = Math.max(
      xs[c - 1] + COLUMN,
      ...bends.filter(({ gap }) => gap < c).flatMap((bend) => {
        const clear = startOf(bend) + BEND
        return [clear, ...bend.inTheWay.filter((b) => b.column === c).map((b) => clear + b.width / 2 + 6)]
      }),
    )
  }

  const rows: [number, number][][][] = []
  const placed = sized.map((label) => {
    const { l, width } = label
    const x = xs[label.column]
    const used = (rows[l] ??= [])
    let row = 0
    while (used[row]?.some(([a, b]) => x - width / 2 - 6 < b && x + width / 2 + 6 > a)) row++
    ;(used[row] ??= []).push([x - width / 2, x + width / 2])
    return { ...label, row, x }
  })

  // Each line is as tall as its labels need
  const lanes = Math.max(...lane.values()) + 1
  const middle: number[] = []
  let y = 0
  for (let l = lanes - 1; l >= 0; l--) {
    const above = l > 0 ? (rows[l]?.length ?? 0) : 0
    y += (l === lanes - 1 ? 8 : 26) + RADIUS + (above ? GAP - RADIUS + (above - 0.5) * ROW : 0)
    middle[l] = y
    y += RADIUS
  }
  const below = rows[0]?.length ?? 0
  const height = y - RADIUS + (below ? GAP + (below - 0.5) * ROW : RADIUS) + 8

  const at = (id: string): { x: number; y: number } => ({
    x: xs[column.get(id)!],
    y: middle[lane.get(id)!],
  })
  const kept = reachable(repo)
  const here = history(repo, headId(repo))
  const right = Math.max(...placed.map((label) => label.x + label.width / 2), ...seen.map((c) => at(c.id).x + RADIUS))

  // A long label on the first commit may stick out on the left
  const left = Math.min(0, ...placed.map((label) => label.x - label.width / 2 - 4))
  const shift = -left
  return {
    width: right + shift + 8,
    height,
    dots: seen.map((commit) => {
      const spot = at(commit.id)
      return {
        id: commit.id,
        x: spot.x + shift,
        y: spot.y,
        message: commit.message,
        kind: here.has(commit.id) ? "here" : kept.has(commit.id) ? "other" : "lost",
      }
    }),
    lines: seen.flatMap((commit) =>
      commit.parents.map((parent, i) => {
        const a = at(parent)
        const b = at(commit.id)
        const ax = a.x + shift
        const bx = b.x + shift
        const bend = bendOf(parent, commit.id, i)
        const c = startOf(bend) + shift
        const d = endOf(bend) + shift
        const half = (c + d) / 2
        return {
          key: `${parent}-${commit.id}`,
          d: `M${ax} ${a.y} L${c} ${a.y} C${half} ${a.y} ${half} ${b.y} ${d} ${b.y} L${bx} ${b.y}`,
          lost: !kept.has(commit.id),
        }
      }),
    ),
    labels: placed.map(({ text, kind, x, width, l, row }) => {
      const side = l > 0 ? -1 : 1
      const labelY = middle[l] + side * (GAP + row * ROW)
      return {
        text,
        kind,
        x: x + shift,
        y: labelY,
        width,
        stem: middle[l] + side * RADIUS - labelY,
      }
    }),
  }
}

/** The picture in words, for screen readers */
export function describe(repo: Repo): string {
  const names = [
    ...Object.entries(repo.branches).map(([name, id]) => `${name} is at ${id}`),
    ...Object.entries(repo.tracking).map(([name, id]) => `origin/${name} is at ${id}`),
  ]
  const lines = repo.commits
    .filter((commit) => commit.parents.length && !repo.unseen.includes(commit.id))
    .map((commit) => `${commit.id} comes after ${commit.parents.join(" and ")}`)
  const spot = "branch" in repo.head ? `You are on ${repo.head.branch}` : `You are at ${repo.head.commit}, without a branch`
  return `${[spot, ...names].join(". ")}. ${lines.length ? `${lines.join(", ")}.` : ""}`
}
