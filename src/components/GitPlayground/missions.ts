import { emptyRepo, history, run, teammatePushes, type Repo } from "./engine"

export type Mission = {
  name: string
  goal: string
  start: Repo
  /** Commands worth a button, whether they help or not */
  buttons: string[]
  /** One way to do it */
  answer: string[]
  done: (repo: Repo) => boolean
  won: string
}

/** GitHub's labels only get in the way until a mission needs them */
const alone: Repo = { ...emptyRepo, remote: {}, tracking: {}, upstream: [] }

function after(repo: Repo, lines: string[]): Repo {
  return lines.reduce((now, line) => (line === "teammate" ? teammatePushes(now) : run(now, line)).repo, repo)
}

const commitsOf = (repo: Repo, id: string | undefined): Repo["commits"] => {
  if (!id) return []
  const past = history(repo, id)
  return repo.commits.filter((commit) => past.has(commit.id))
}
/** Copies count too, because a rebase or a cherry-pick keeps the change */
const hasChange = (repo: Repo, id: string | undefined, name: string): boolean =>
  commitsOf(repo, id).some((commit) => commit.change === `+${name}`)

// main: C1, C2, C5. new-menu: C1, C2, C3, C4.
const split = after(alone, [
  'git commit -m "Add opening hours"',
  "git switch -c new-menu",
  'git commit -m "Add menu"',
  'git commit -m "Add prices"',
  "git switch main",
  'git commit -m "Fix typo"',
  "git switch new-menu",
])

export const missions = {
  save: {
    name: "Save Two Commits",
    goal: "Make two commits, and watch what the main label does each time.",
    start: alone,
    buttons: ["git commit"],
    answer: ["git commit", "git commit"],
    done: (repo) => commitsOf(repo, repo.branches.main).length >= 3,
    won: "Each commit remembers the one before it, and main always points at the newest. A branch really is only that: a label that moves along when you commit.",
  },
  branch: {
    name: "Try an Idea",
    goal: "Make a branch called new-menu and commit on it, while main stays where it is.",
    start: after(alone, ['git commit -m "Add opening hours"']),
    buttons: ["git switch -c new-menu", "git commit", "git switch main"],
    answer: ["git switch -c new-menu", "git commit"],
    done: (repo) => repo.branches.main === "C2" && commitsOf(repo, repo.branches["new-menu"]).length > 2,
    won: "main stayed put, because only the branch you're on moves. If the idea turns out badly, you can walk away from it and main never knew.",
  },
  merge: {
    name: "Merge It",
    goal: "Bring new-menu into main with a merge. Git always changes the branch you're on, so go to main first.",
    start: split,
    buttons: ["git switch main", "git merge new-menu", "git switch new-menu", "git merge main"],
    answer: ["git switch main", "git merge new-menu"],
    done: (repo) => {
      const past = history(repo, repo.branches.main ?? "C1")
      const tip = repo.commits.find((commit) => commit.id === repo.branches.main)
      return tip?.parents.length === 2 && past.has("C4") && past.has("C5")
    },
    won: "C3, C4 and C5 are exactly as they were, and one new commit ties the two lines together. You can still see that the work happened side by side.",
  },
  rebase: {
    name: "Rebase It",
    goal: "Start from the same place, but end up with one straight line and no merge commit, with main at the end of it.",
    start: split,
    buttons: ["git rebase main", "git switch main", "git merge new-menu", "git switch new-menu"],
    answer: ["git rebase main", "git switch main", "git merge new-menu"],
    // C5 has to be the original: rebasing main instead would copy it, and other people use main
    done: (repo) => {
      const line = commitsOf(repo, repo.branches.main)
      return (
        repo.branches.main === repo.branches["new-menu"] &&
        line.every((commit) => commit.parents.length < 2) &&
        line.some((commit) => commit.id === "C5") &&
        ["C3", "C4"].every((name) => hasChange(repo, repo.branches.main, name))
      )
    },
    won: "It's one straight line now. C3 and C4 were left behind, and copies with new IDs took their place. main only had to slide forward to catch up, so there's no extra commit.",
  },
  wrong: {
    name: "Wrong Branch",
    goal: "You committed C3 to main, but it should have been on a new branch. Put main back at C2, and keep C3 on new-menu.",
    start: after(alone, ['git commit -m "Add opening hours"', 'git commit -m "Try a new menu"']),
    buttons: ["git branch new-menu", "git reset --hard HEAD~1", "git switch new-menu"],
    answer: ["git branch new-menu", "git reset --hard HEAD~1", "git switch new-menu"],
    done: (repo) =>
      repo.branches.main === "C2" && hasChange(repo, repo.branches["new-menu"], "C3"),
    won: "The new label kept hold of C3, so main could step back without losing it. The order matters less than you'd think, because even a commit without a label can be found again.",
  },
  rejected: {
    name: "Rejected Push",
    goal: "Get your commit C2 onto GitHub. A teammate pushed while you were working, so the first try won't go through.",
    start: after(emptyRepo, ['git commit -m "Add menu"', "teammate"]),
    buttons: ["git push", "git pull", "git pull --rebase", "git pull --no-rebase"],
    answer: ["git pull --rebase", "git push"],
    done: (repo) => hasChange(repo, repo.remote.main, "C2") && hasChange(repo, repo.remote.main, "C3"),
    won: "GitHub has both commits now. A rejected push only means that you're missing something, so bring it in and push again. Forcing it would have wiped out your teammate's work.",
  },
  undo: {
    name: "Undo a Push",
    goal: "C2 broke the site, and it's already on GitHub. Undo it there without changing the history that others have.",
    start: after(emptyRepo, ['git commit -m "Change the header"', 'git commit -m "Add menu"', "git push"]),
    buttons: ["git revert C2", "git push", "git log"],
    answer: ["git revert C2", "git push"],
    done: (repo) => {
      const tip = repo.commits.find((commit) => commit.id === repo.remote.main)
      return !!tip && !tip.files.includes("C2") && tip.files.includes("C3") && history(repo, tip.id).has("C2")
    },
    won: "The new commit takes C2's change out again and leaves C3 alone. Everybody else only has to pull, because nothing they had was rewritten.",
  },
  lost: {
    name: "Lost Commit",
    goal: "A reset left C3 without a label, so it's gone from your history. Bring it back.",
    start: after(alone, ['git commit -m "Add opening hours"', 'git commit -m "Add menu"', "git reset --hard HEAD~1"]),
    buttons: ["git branch rescue C3", "git cherry-pick C3", "git merge C3"],
    answer: ["git branch rescue C3"],
    done: (repo) => Object.values(repo.branches).some((id) => hasChange(repo, id, "C3")),
    won: "The work is on a branch again, so it's safe. In a real project you'd find the ID with git reflog, which lists everywhere you've been. Git keeps lost commits for at least a couple of weeks.",
  },
} satisfies Record<string, Mission>
