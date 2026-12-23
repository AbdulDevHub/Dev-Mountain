/** Column, row (0 is the bottom line) and the commits it comes after. Numbers are your commits, letters are not. */
type Spot = [column: number, row: number, ...parents: string[]]

export type Picture = {
  commits: Record<string, Spot>
  /** Which commit each label points at */
  labels: Record<string, string>
  /** The branch you're on */
  here: string
  /** Commits that Git left behind */
  lost: string[]
}

export type Film = {
  title: string
  start: Omit<Picture, "lost">
  /** Each step says what changes in the picture */
  steps: ({ run: string; say: string } & Partial<Picture>)[]
}

const fork: Film["start"] = {
  commits: { A: [0, 0], B: [1, 0, "A"], C: [2, 0, "B"], 1: [2, 1, "B"], 2: [3, 1, "1"] },
  labels: { main: "C", "new-menu": "2" },
  here: "new-menu",
}

export const films = {
  branch: {
    title: "Try an Idea on a Branch",
    start: { commits: { A: [0, 0], B: [1, 0, "A"] }, labels: { main: "B" }, here: "main" },
    steps: [
      { run: "git switch -c new-menu", say: "Makes a second label and moves you onto it.", labels: { "new-menu": "B" }, here: "new-menu" },
      { run: "git commit", say: "Your label moves forward, and main stays put.", commits: { 1: [2, 0, "B"] }, labels: { "new-menu": "1" } },
      { run: "git commit", say: "new-menu moves forward again.", commits: { 2: [3, 0, "1"] }, labels: { "new-menu": "2" } },
      { run: "git switch main", say: "Your files go back to how they were at B. Your two commits are safe on new-menu.", here: "main" },
    ],
  },
  merge: {
    title: "Merge",
    start: fork,
    steps: [
      { run: "git switch main", say: "Go to the branch that should get the work.", here: "main" },
      { run: "git merge new-menu", say: "One extra commit, M, ties the lines together. 1 and 2 haven't changed.", commits: { M: [4, 0, "C", "2"] }, labels: { main: "M" } },
    ],
  },
  rebase: {
    title: "Rebase",
    start: fork,
    steps: [
      { run: "git rebase main", say: "You're on new-menu, so this copies 1 and 2 onto the end of main. The copies have new IDs.", commits: { "1′": [3, 0, "C"], "2′": [4, 0, "1′"] }, labels: { "new-menu": "2′" }, lost: ["1", "2"] },
      { run: "git switch main", say: "Go to main, which hasn't moved yet.", here: "main" },
      { run: "git merge new-menu", say: "main only has to slide forward, which is called a fast-forward.", labels: { main: "2′" } },
    ],
  },
  wrong: {
    title: "I Committed to the Wrong Branch",
    start: { commits: { A: [0, 0], B: [1, 0, "A"], 1: [2, 0, "B"] }, labels: { main: "1" }, here: "main" },
    steps: [
      { run: "git branch new-menu", say: "Puts a second label on your commit, so it can't get lost.", labels: { "new-menu": "1" } },
      { run: "git reset --hard HEAD~1", say: "Moves main back by one commit.", labels: { main: "B" } },
      { run: "git switch new-menu", say: "Carry on where the work belongs.", here: "new-menu" },
    ],
  },
  rejected: {
    title: "My Push Was Rejected",
    start: { commits: { A: [0, 0], 1: [1, 0, "A"] }, labels: { main: "1", "origin/main": "A" }, here: "main" },
    steps: [
      { run: "git push", say: "Rejected. A teammate pushed something you don't have." },
      { run: "git pull --rebase", say: "Brings in their commit, B, and puts a copy of yours after it.", commits: { 1: [1, 1, "A"], B: [1, 0, "A"], "1′": [2, 0, "B"] }, labels: { "origin/main": "B", main: "1′" }, lost: ["1"] },
      { run: "git push", say: "Now GitHub takes it, and nobody's work is lost.", labels: { "origin/main": "1′" } },
    ],
  },
} satisfies Record<string, Film>
