/** Where each change is. Every change is an edit to its own file, and a commit holds one or more. */
export type Places = { edited: number[]; staged: number[]; commits: number[][]; pushed: number }

export const start: Places = { edited: [], staged: [], commits: [], pushed: 0 }

const LIMIT = 6
const sorted = (list: number[]): number[] => [...list].sort((a, b) => a - b)

function nextFile({ edited, staged, commits }: Places): number | undefined {
  const used = new Set([...edited, ...staged, ...commits.flat()])
  return Array.from({ length: LIMIT }, (_, i) => i + 1).find((n) => !used.has(n))
}

type Step = { places: Places; note: string }

/** What each command does. When it can't do anything, the places stay the same and the note says why. */
export const moves: { code: string; run: (p: Places) => Step }[] = [
  {
    code: "Edit a File",
    run: (p) => {
      const file = nextFile(p)
      if (!file) return { places: p, note: "That's enough files. Press Start Again for a clean slate." }
      return {
        places: { ...p, edited: sorted([...p.edited, file]) },
        note: "You changed a file. Git can see it, but hasn't saved it.",
      }
    },
  },
  {
    code: "git add .",
    run: (p) =>
      p.edited.length
        ? {
            places: { ...p, edited: [], staged: sorted([...p.staged, ...p.edited]) },
            note: "Packed in the box, ready for the next commit.",
          }
        : { places: p, note: "There are no edits to add." },
  },
  {
    code: "git commit",
    run: (p) =>
      p.staged.length
        ? {
            places: { ...p, staged: [], commits: [...p.commits, p.staged] },
            note: "Saved as a commit, but only on your computer.",
          }
        : { places: p, note: "Nothing is ready to commit. Run git add first." },
  },
  {
    code: "git push",
    run: (p) =>
      p.pushed < p.commits.length
        ? { places: { ...p, pushed: p.commits.length }, note: "Your commits are now on GitHub too." }
        : { places: p, note: "GitHub already has every commit you've made." },
  },
  {
    code: "git restore --staged .",
    run: (p) =>
      p.staged.length
        ? {
            places: { ...p, staged: [], edited: sorted([...p.edited, ...p.staged]) },
            note: "Taken back out of the box. Your edits are safe.",
          }
        : { places: p, note: "Nothing is in the box to take out." },
  },
  {
    code: "git reset --soft HEAD~1",
    run: (p) => {
      if (!p.commits.length) return { places: p, note: "There's no commit to undo." }
      if (p.pushed === p.commits.length)
        return { places: p, note: "That commit is on GitHub, so this demo stops here. Use git revert instead." }
      return {
        places: { ...p, commits: p.commits.slice(0, -1), staged: sorted([...p.staged, ...p.commits.at(-1)!]) },
        note: "The commit is undone, and its changes are back in the box.",
      }
    },
  },
]
