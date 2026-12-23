/** Each command takes what the last one gave and passes on its own result. */
type Stage<T> = { code: string; job: string; run: (items: T[]) => T[] }
export type File = { Name: string; Length: number }

const byText = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0)
const leading = (line: string): number => parseInt(line, 10) || 0

export const lines = ["home", "about", "home", "shop", "about", "home"]

export const bash: Stage<string>[] = [
  { code: "sort", job: "Puts the same names next to each other", run: (all) => [...all].sort(byText) },
  {
    code: "uniq -c",
    job: "Merges repeats that touch, and counts them",
    run: (all) => {
      const groups: { line: string; count: number }[] = []
      for (const line of all) {
        const last = groups[groups.length - 1]
        if (last?.line === line) last.count++
        else groups.push({ line, count: 1 })
      }
      return groups.map(({ line, count }) => `${String(count).padStart(7)} ${line}`)
    },
  },
  {
    code: "sort -rn",
    job: "Biggest number first",
    run: (all) => [...all].sort((a, b) => leading(b) - leading(a) || byText(b, a)),
  },
  { code: "head -n 1", job: "Keeps only the first line", run: (all) => all.slice(0, 1) },
]

export const files: File[] = [
  { Name: "notes.txt", Length: 4200 },
  { Name: "photo.jpg", Length: 2400000 },
  { Name: "song.mp3", Length: 5100000 },
  { Name: "todo.txt", Length: 900 },
  { Name: "video.mp4", Length: 88000000 },
]

export const powershell: Stage<File>[] = [
  {
    code: "Where-Object Length -gt 1MB",
    job: "Keeps only the big files",
    run: (all) => all.filter(({ Length }) => Length > 1048576),
  },
  {
    code: "Sort-Object Length -Descending",
    job: "Biggest first",
    run: (all) => [...all].sort((a, b) => b.Length - a.Length),
  },
  { code: "Select-Object -First 2", job: "Keeps the first two", run: (all) => all.slice(0, 2) },
]

export function pipe<T>(start: T[], stages: Stage<T>[], on: boolean[]): T[] {
  return stages.reduce((items, stage, i) => (on[i] ? stage.run(items) : items), start)
}
