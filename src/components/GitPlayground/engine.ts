/**
 * A tiny Git, for the playground on the Git & GitHub page. It keeps the parts that explain Git: commits,
 * branch labels, HEAD, and a copy on GitHub. Every commit changes a file of its own, so nothing ever conflicts.
 * `node scripts/check_git_playground.mjs` runs random commands here and in real Git, and compares the results.
 */

/** `change` is "+C2" (adds C2's work) or "-C2" (takes it out). `files` is all the work included so far. */
export type Commit = { id: string; parents: string[]; message: string; change: string; files: string[] }

export type Repo = {
  commits: Commit[]
  branches: Record<string, string>
  /** The branch you're on, or a commit when HEAD is detached */
  head: { branch: string } | { commit: string }
  /** What GitHub really has */
  remote: Record<string, string>
  /** origin/main and friends: what GitHub had when you last looked */
  tracking: Record<string, string>
  /** Branches that know where to push */
  upstream: string[]
  /** Commits made by a teammate that you haven't fetched */
  unseen: string[]
  next: number
}

export type Result = { repo: Repo; ok: boolean; note: string; output?: string[] }

const LIMIT = 20

export const emptyRepo: Repo = {
  commits: [{ id: "C1", parents: [], message: "Start the project", change: "+C1", files: ["C1"] }],
  branches: { main: "C1" },
  head: { branch: "main" },
  remote: { main: "C1" },
  tracking: { main: "C1" },
  upstream: ["main"],
  unseen: [],
  next: 2,
}

export const headId = (repo: Repo): string => ("branch" in repo.head ? repo.branches[repo.head.branch] : repo.head.commit)
/** Looks a name up safely: "constructor" is a word people can type, not a branch */
const get = (labels: Record<string, string>, name: string): string | undefined =>
  Object.hasOwn(labels, name) ? labels[name] : undefined
const find = (repo: Repo, id: string): Commit => repo.commits.find((commit) => commit.id === id)!

/** The commit and everything that came before it */
export function history(repo: Repo, id: string): Set<string> {
  const seen = new Set<string>()
  const todo = [id]
  while (todo.length) {
    const next = todo.pop()!
    if (seen.has(next)) continue
    seen.add(next)
    todo.push(...find(repo, next).parents)
  }
  return seen
}

/** Commits that some label still leads to. The rest are lost, unless you remember their ID. */
export function reachable(repo: Repo): Set<string> {
  const tips = [headId(repo), ...Object.values(repo.branches), ...Object.values(repo.tracking)]
  return new Set(tips.flatMap((tip) => [...history(repo, tip)]))
}

const plural = (count: number, word: string): string => `${count} ${word}${count === 1 ? "" : "s"}`
const list = (ids: string[]): string =>
  ids.length < 2 ? (ids[0] ?? "") : `${ids.slice(0, -1).join(", ")} and ${ids[ids.length - 1]}`

/** Puts a change on top of some files, or says that it makes no difference */
function apply(files: string[], change: string): string[] | null {
  const file = change.slice(1)
  const has = files.includes(file)
  if (change[0] === "+") return has ? null : [...files, file]
  return has ? files.filter((name) => name !== file) : null
}

/** Moves whatever you're on: the branch label, or HEAD itself when it's detached */
function moveHead(repo: Repo, id: string): Repo {
  return "branch" in repo.head
    ? { ...repo, branches: { ...repo.branches, [repo.head.branch]: id } }
    : { ...repo, head: { commit: id } }
}

function add(repo: Repo, commit: Commit): Repo {
  return { ...repo, commits: [...repo.commits, commit] }
}

function addNew(repo: Repo, parents: string[], message: string, change: string, files: string[]): [Repo, string] {
  const id = `C${repo.next}`
  return [{ ...add(repo, { id, parents, message, change, files }), next: repo.next + 1 }, id]
}

/** The same change on a new parent. Real Git gives it a new ID, shown here as C2'. */
function addCopy(repo: Repo, original: Commit, parent: string, files: string[]): [Repo, string] {
  let id = `${original.id}'`
  while (repo.commits.some((commit) => commit.id === id)) id += "'"
  return [add(repo, { ...original, id, parents: [parent], files }), id]
}

/** The newest commits that both sides have */
function sharedBases(repo: Repo, a: string, b: string): string[] {
  const other = history(repo, b)
  const shared = [...history(repo, a)].filter((id) => other.has(id))
  return shared.filter((id) => !shared.some((later) => later !== id && history(repo, later).has(id)))
}

function mergedFiles(repo: Repo, a: string, b: string): string[] {
  const bases = sharedBases(repo, a, b)
  const base = new Set(find(repo, bases[0]).files)
  const mine = new Set(find(repo, a).files)
  const theirs = new Set(find(repo, b).files)
  return [...new Set([...mine, ...theirs])].filter((file) => {
    if (mine.has(file) === theirs.has(file)) return true
    return mine.has(file) !== base.has(file) ? mine.has(file) : theirs.has(file)
  })
}

const where = (repo: Repo): string => ("branch" in repo.head ? repo.head.branch : "HEAD")

function resolve(repo: Repo, name: string): string | null {
  const match = /^(.+?)((?:~\d*|\^)*)$/.exec(name.replaceAll("′", "'"))
  if (!match) return null
  const [, base, steps] = match
  let id: string | undefined
  if (base === "HEAD" || base === "@") id = headId(repo)
  else if (get(repo.branches, base)) id = get(repo.branches, base)
  else if (base.startsWith("origin/")) id = get(repo.tracking, base.slice(7))
  else id = repo.commits.find((c) => c.id.toLowerCase() === base.toLowerCase() && !repo.unseen.includes(c.id))?.id
  for (const step of steps.match(/~\d*|\^/g) ?? []) {
    const count = step === "^" || step === "~" ? 1 : Number(step.slice(1))
    for (let i = 0; i < count && id; i++) id = find(repo, id).parents[0]
  }
  return id ?? null
}

function mergeInto(repo: Repo, target: string, name: string): Result {
  const here = headId(repo)
  const branch = where(repo)
  if (history(repo, here).has(target))
    return { repo, ok: true, note: `Already up to date, because ${branch} has everything in ${name}.` }
  if (history(repo, target).has(here))
    return {
      repo: moveHead(repo, target),
      ok: true,
      note: `Fast-forward. ${branch} had nothing new of its own, so Git only had to slide its label along to ${target}. No extra commit was needed.`,
    }
  const [next, id] = addNew(repo, [here, target], `Merge ${name}`, "", mergedFiles(repo, here, target))
  return {
    repo: moveHead(next, id),
    ok: true,
    note: `Merged. ${id} is an extra commit with two parents, and it ties ${name} into ${branch}. All the older commits stayed as they were.`,
  }
}

function rebaseOnto(repo: Repo, target: string, name: string): Result {
  const here = headId(repo)
  const branch = where(repo)
  const theirs = history(repo, target)
  const mine = history(repo, here)
  const range = repo.commits.filter((commit) => mine.has(commit.id) && !theirs.has(commit.id))
  const hasMerge = range.some((commit) => commit.parents.length > 1)
  if (mine.has(target) && !hasMerge)
    return { repo, ok: true, note: `Nothing to do, because ${branch} already sits on top of ${name}.` }
  if (!range.length)
    return {
      repo: moveHead(repo, target),
      ok: true,
      note: `${branch} had nothing new of its own, so Git only slid its label along to ${target}.`,
    }

  // Parents come first, whatever order the commits were made in
  const singles = range
    .filter((commit) => commit.parents.length === 1)
    .sort((a, b) => history(repo, a.id).size - history(repo, b.id).size)
  if (singles.some((commit, i) => i > 0 && !history(repo, commit.id).has(singles[i - 1].id)))
    return {
      repo,
      ok: false,
      note: "This branch joins several lines of work, and flattening those is more than this playground can do. Press Undo, or merge instead.",
    }

  const already = new Set(repo.commits.filter((c) => theirs.has(c.id) && !mine.has(c.id)).map((c) => c.change))
  let next = repo
  let tip = target
  const copied: string[] = []
  const skipped: string[] = []
  for (const commit of singles) {
    if (commit.parents[0] === tip) {
      tip = commit.id
      continue
    }
    const files = already.has(commit.change) ? null : apply(find(next, tip).files, commit.change)
    if (!files) {
      skipped.push(commit.id)
      continue
    }
    const [grown, id] = addCopy(next, commit, tip, files)
    next = grown
    tip = id
    copied.push(commit.id)
  }
  const parts = [
    copied.length
      ? `Rebased. Git copied ${list(copied)} onto the end of ${name}, and the ${copied.length === 1 ? "copy has a new ID" : "copies have new IDs"}. The dashed ${copied.length === 1 ? "original is" : "originals are"} left behind.`
      : `Rebased. ${branch} now sits on ${name}, with nothing to copy.`,
    skipped.length ? `It skipped ${list(skipped)}, because ${name} already has that change.` : "",
  ]
  return { repo: moveHead(next, tip), ok: true, note: parts.filter(Boolean).join(" ") }
}

function fetchAll(repo: Repo): Repo {
  return { ...repo, tracking: { ...repo.tracking, ...repo.remote }, unseen: [] }
}

/** Somebody else pushes a commit to main on GitHub. You can't see it until you fetch. */
export function teammatePushes(repo: Repo): Result {
  if (repo.commits.length >= LIMIT) return full(repo)
  const tip = repo.remote.main
  const [next, id] = addNew(repo, [tip], "Teammate's work", `+C${repo.next}`, [
    ...find(repo, tip).files,
    `C${repo.next}`,
  ])
  return {
    repo: { ...next, remote: { ...next.remote, main: id }, unseen: [...next.unseen, id] },
    ok: true,
    note: "A teammate pushed a commit to main on GitHub. You can't see it here yet, because Git only looks when you fetch or pull.",
  }
}

const full = (repo: Repo): Result => ({
  repo,
  ok: false,
  note: "That's as many commits as fit in here. Press Start Again for a clean slate.",
})

const HELP = "This playground knows commit, branch, switch, merge, rebase, reset, revert, cherry-pick, push, fetch, pull, log and status."

type Command = (repo: Repo, args: string[]) => Result

const no = (repo: Repo, note: string): Result => ({ repo, ok: false, note })
const unknownName = (repo: Repo, name: string): Result =>
  no(repo, `Git can't find anything called ${name}. Use a branch name, or a commit such as ${headId(repo)}.`)

function makeBranch(repo: Repo, name: string | undefined, start: string | undefined): Result | Repo {
  if (!name) return no(repo, "The branch needs a name, such as git switch -c new-menu.")
  if (!/^[a-z0-9][\w./-]*$/i.test(name) || name.length > 18 || name.startsWith("origin/") || /^(HEAD|c\d+)$/i.test(name))
    return no(repo, `Pick another name than ${name}. Short words with dashes work well, such as new-menu.`)
  if (get(repo.branches, name)) return no(repo, `There's already a branch called ${name}. Move to it with git switch ${name}.`)
  if (Object.keys(repo.branches).length >= 5) return no(repo, "Five branches is as many as fit in here.")
  const from = resolve(repo, start ?? "HEAD")
  if (!from) return unknownName(repo, start!)
  return { ...repo, branches: { ...repo.branches, [name]: from } }
}

function leaveNote(repo: Repo, next: Repo): string {
  const kept = reachable(next)
  const lost = [...history(repo, headId(repo))].filter((id) => !kept.has(id))
  return lost.length
    ? ` Careful: no label leads to ${list(lost)} any more. To get it back, make a branch there with git branch rescue ${headId(repo)}.`
    : ""
}

function switchTo(repo: Repo, name: string): Result {
  if (get(repo.branches, name)) {
    if ("branch" in repo.head && repo.head.branch === name) return { repo, ok: true, note: `You're already on ${name}.` }
    const next = { ...repo, head: { branch: name } }
    return {
      repo: next,
      ok: true,
      note: `You're on ${name} now. Your files change to match it, and your next commit will go here.${leaveNote(repo, next)}`,
    }
  }
  return unknownName(repo, name)
}

function detach(repo: Repo, name: string | undefined): Result {
  const id = resolve(repo, name ?? "HEAD")
  if (!id) return unknownName(repo, name!)
  const next = { ...repo, head: { commit: id } }
  return {
    repo: next,
    ok: true,
    note: `You're looking at ${id} directly, without a branch. Git calls this a detached HEAD. It's fine for looking around, but make a branch before you commit.${leaveNote(repo, next)}`,
  }
}

const commands: Record<string, Command> = {
  commit(repo, args) {
    if (args.includes("--amend"))
      return no(repo, "Amending isn't in this playground. In a real project, git commit --amend replaces your last commit with a corrected copy, which is handy as long as you haven't pushed it.")
    if (repo.commits.length >= LIMIT) return full(repo)
    const flag = args.findIndex((arg) => /^-a?m$/.test(arg))
    if (flag >= 0 && !args[flag + 1]) return no(repo, 'Write the message in quotes, such as git commit -m "Add menu".')
    const parent = headId(repo)
    const change = `C${repo.next}`
    const message = flag >= 0 ? args[flag + 1] : `Work ${repo.next}`
    const [next, id] = addNew(repo, [parent], message, `+${change}`, [...find(repo, parent).files, change])
    return {
      repo: moveHead(next, id),
      ok: true,
      note:
        "branch" in repo.head
          ? `Saved as ${id}. It remembers that it came after ${parent}, and the ${repo.head.branch} label moved along with you.`
          : `Saved as ${id}, but you're not on a branch, so no label moved along. Keep it with git switch -c and a name.`,
    }
  },

  branch(repo, args) {
    const [first, second] = args
    if (!first || first === "-a")
      return {
        repo,
        ok: true,
        note: "These are your branches, and the star marks the one you're on.",
        output: [
          ...Object.keys(repo.branches).map((name) => `${name === where(repo) ? "*" : " "} ${name}`),
          ...(first ? Object.keys(repo.tracking).map((name) => `  remotes/origin/${name}`) : []),
        ],
      }
    if (first === "-d" || first === "-D" || first === "--delete") {
      if (!second || !get(repo.branches, second)) return no(repo, `There's no branch called ${second ?? "that"}.`)
      if (second === where(repo)) return no(repo, `You're standing on ${second}. Move to another branch first.`)
      const tip = repo.branches[second]
      const upstream = repo.upstream.includes(second) ? repo.tracking[second] : undefined
      const merged = history(repo, upstream ?? headId(repo)).has(tip)
      if (first !== "-D" && !merged)
        return no(repo, `${second} has work that isn't merged yet, so Git won't delete it. If you're sure, use git branch -D ${second}.`)
      const branches = { ...repo.branches }
      delete branches[second]
      return {
        repo: { ...repo, branches, upstream: repo.upstream.filter((name) => name !== second) },
        ok: true,
        note: `The ${second} label is gone. A branch is only a label, so the commits themselves weren't deleted${merged ? "" : ", but nothing leads to them now"}.`,
      }
    }
    if (first.startsWith("-")) return no(repo, HELP)
    const made = makeBranch(repo, first, second)
    if ("ok" in made) return made
    return { repo: made, ok: true, note: `There's a new label called ${first}. You're still on ${where(repo)}, so move to it with git switch ${first}.` }
  },

  switch(repo, args) {
    const [first, second, third] = args
    if (first === "-c" || first === "--create") {
      const made = makeBranch(repo, second, third)
      if ("ok" in made) return made
      return {
        repo: { ...made, head: { branch: second } },
        ok: true,
        note: `Made a new label called ${second} and moved you onto it. No files were copied, which is why branches are instant.`,
      }
    }
    if (first === "--detach" || first === "-d") return detach(repo, second)
    if (!first) return no(repo, "Say which branch to move to, such as git switch main.")
    if (!get(repo.branches, first) && resolve(repo, first))
      return no(repo, `${first} isn't a branch. To look at it anyway, use git switch --detach ${first}.`)
    return switchTo(repo, first)
  },

  checkout(repo, args) {
    if (args[0] === "-b") return commands.switch(repo, ["-c", ...args.slice(1)])
    if (!args[0]) return no(repo, "Say which branch to move to, such as git switch main.")
    return get(repo.branches, args[0]) ? switchTo(repo, args[0]) : detach(repo, args[0])
  },

  merge(repo, args) {
    if (args[0] === "--abort" || args[0] === "--continue") return no(repo, "There's no merge in progress.")
    if (!args[0]) return no(repo, "Say what to bring in, such as git merge new-menu.")
    if (args[0].startsWith("-")) return no(repo, "This playground only knows the plain git merge with a branch name.")
    if (repo.commits.length >= LIMIT) return full(repo)
    const target = resolve(repo, args[0])
    return target ? mergeInto(repo, target, args[0]) : unknownName(repo, args[0])
  },

  rebase(repo, args) {
    if (args[0] === "--abort" || args[0] === "--continue") return no(repo, "There's no rebase in progress.")
    if (!args[0]) return no(repo, "Say what the new base is, such as git rebase main.")
    if (args[0].startsWith("-")) return no(repo, "This playground only knows the plain git rebase with a branch name.")
    if (repo.commits.length >= LIMIT) return full(repo)
    const target = resolve(repo, args[0])
    return target ? rebaseOnto(repo, target, args[0]) : unknownName(repo, args[0])
  },

  reset(repo, args) {
    const name = args.find((arg) => !arg.startsWith("-")) ?? "HEAD"
    if (!args.includes("--hard"))
      return no(repo, "Without --hard, the label moves the same way but your changes stay in your files. This playground doesn't show files, so use git reset --hard here.")
    const id = resolve(repo, name)
    if (!id) return no(repo, `Git can't go to ${name}. There may be no commit that far back.`)
    const next = moveHead(repo, id)
    const kept = reachable(next)
    const lost = [...history(repo, headId(repo))].filter((commit) => !kept.has(commit)).reverse()
    return {
      repo: next,
      ok: true,
      note:
        id === headId(repo)
          ? `${where(repo)} stays at ${id}. In a real project, this also throws away edits you haven't committed.`
          : `${where(repo)} points at ${id} now.${lost.length ? ` Nothing leads to ${list(lost)} any more, but Git keeps lost commits for a while, and git reflog can find them.` : ""}`,
    }
  },

  revert(repo, args) {
    const name = args.find((arg) => !arg.startsWith("-"))
    if (!name) return no(repo, "Say which commit to undo, such as git revert HEAD.")
    if (repo.commits.length >= LIMIT) return full(repo)
    const id = resolve(repo, name)
    if (!id) return unknownName(repo, name)
    const commit = find(repo, id)
    if (commit.parents.length > 1)
      return no(repo, `${id} is a merge with two parents, so Git wants to know which side to keep. That's more than this playground can do.`)
    const change = `${commit.change[0] === "+" ? "-" : "+"}${commit.change.slice(1)}`
    const files = apply(find(repo, headId(repo)).files, change)
    if (!files) return no(repo, `There's nothing to undo, because the change from ${id} isn't in here any more.`)
    const message =
      commit.message.startsWith('Revert "') && !commit.message.startsWith('Revert "Revert "')
        ? `Reapply "${commit.message.slice(8)}`
        : `Revert "${commit.message}"`
    const [next, made] = addNew(repo, [headId(repo)], message, change, files)
    return {
      repo: moveHead(next, made),
      ok: true,
      note: `${made} is a new commit that does the opposite of ${id}. Nothing was removed from the history, so this is safe even after a push.`,
    }
  },

  "cherry-pick"(repo, args) {
    if (!args[0] || args[0].startsWith("-")) return no(repo, "Say which commit to copy, such as git cherry-pick C2.")
    if (repo.commits.length >= LIMIT) return full(repo)
    const id = resolve(repo, args[0])
    if (!id) return unknownName(repo, args[0])
    const commit = find(repo, id)
    if (commit.parents.length > 1) return no(repo, `${id} is a merge, and those can't be copied without extra options.`)
    const files = apply(find(repo, headId(repo)).files, commit.change)
    if (!files) return no(repo, `${where(repo)} already has the change from ${id}, so there's nothing to copy.`)
    const [next, made] = addCopy(repo, commit, headId(repo), files)
    return { repo: moveHead(next, made), ok: true, note: `Copied ${id} here as ${made}. The original stays where it was.` }
  },

  push(repo, args) {
    const flags = args.filter((arg) => arg.startsWith("-"))
    const [server, named] = args.filter((arg) => !arg.startsWith("-"))
    const known = ["-u", "--set-upstream", "--force-with-lease", "--force", "-f"]
    if ((server && server !== "origin") || flags.some((flag) => !known.includes(flag)))
      return no(repo, "In here, push with git push, or git push -u origin and the branch name.")
    if (!named && !("branch" in repo.head)) return no(repo, "You're not on a branch, so Git doesn't know what to push.")
    const name = named ?? where(repo)
    if (!get(repo.branches, name)) return unknownName(repo, name)
    const sets = flags.includes("-u") || flags.includes("--set-upstream")
    if (!named && !repo.upstream.includes(name))
      return no(repo, `GitHub has no ${name} branch linked to yours yet. The first time, say where it goes: git push -u origin ${name}.`)
    const mine = repo.branches[name]
    const theirs = get(repo.remote, name)
    const done = {
      ...repo,
      remote: { ...repo.remote, [name]: mine },
      tracking: { ...repo.tracking, [name]: mine },
      upstream: sets && !repo.upstream.includes(name) ? [...repo.upstream, name] : repo.upstream,
    }
    if (theirs === mine) return { repo: done, ok: true, note: `GitHub already has everything on ${name}.` }
    if (!theirs || history(repo, mine).has(theirs)) {
      const had = theirs ? history(repo, theirs) : new Set(Object.values(repo.remote).flatMap((id) => [...history(repo, id)]))
      const sent = [...history(repo, mine)].filter((id) => !had.has(id)).length
      return {
        repo: done,
        ok: true,
        note: `GitHub's ${name} now matches yours${sent ? `, after ${plural(sent, "new commit")} went up` : ""}. The origin/${name} label shows where GitHub is.`,
      }
    }
    const lease = flags.includes("--force-with-lease")
    if (flags.includes("--force") || flags.includes("-f") || (lease && repo.tracking[name] === theirs))
      return {
        repo: done,
        ok: true,
        note: `GitHub's ${name} was replaced with yours. Only do this on a branch that nobody else uses, because their copy no longer matches.`,
      }
    if (lease)
      return no(repo, "Stopped. Somebody pushed since you last looked, and forcing would wipe out their work. Run git fetch first and look at what's new.")
    return no(
      repo,
      `Rejected, because GitHub's ${name} has commits that yours doesn't. Bring them in first with git pull --rebase, then push again.`,
    )
  },

  fetch(repo) {
    const next = fetchAll(repo)
    const moved = Object.keys(next.tracking).filter((name) => next.tracking[name] !== repo.tracking[name])
    return {
      repo: next,
      ok: true,
      note: moved.length
        ? `Downloaded what's new, and moved ${list(moved.map((name) => `origin/${name}`))}. Your own branches haven't changed.`
        : "Nothing new on GitHub.",
    }
  },

  pull(repo, args) {
    // Even when it can't go on, Git has already downloaded what's new
    const next = fetchAll(repo)
    if (!("branch" in repo.head)) return no(next, "You're not on a branch, so there's nothing to pull into.")
    const name = repo.head.branch
    if (!repo.upstream.includes(name)) return no(next, `${name} isn't linked to a branch on GitHub, so there's nothing to pull.`)
    const rebase = args.includes("--rebase") || args.includes("-r")
    const merge = args.includes("--no-rebase")
    const target = next.tracking[name]
    const here = headId(next)
    const split = !history(next, here).has(target) && !history(next, target).has(here)
    if (split && !rebase && !merge)
      return {
        repo: next,
        ok: false,
        note: "You and GitHub both have new commits, so Git asks how to combine them. Use git pull --rebase to put yours on top, or git pull --no-rebase to merge.",
      }
    if (repo.commits.length >= LIMIT) return full(repo)
    return rebase ? rebaseOnto(next, target, `origin/${name}`) : mergeInto(next, target, `origin/${name}`)
  },

  log(repo) {
    const past = history(repo, headId(repo))
    const lines = repo.commits.filter((commit) => past.has(commit.id)).reverse()
    return {
      repo,
      ok: true,
      note: "This is the history of where you are now, with the newest commit first. In the picture, these are the solid circles.",
      output: lines.map((commit) => `${commit.id} ${commit.message}`),
    }
  },

  status(repo) {
    if (!("branch" in repo.head)) return { repo, ok: true, note: `HEAD detached at ${repo.head.commit}. You're not on a branch.` }
    const name = repo.head.branch
    if (!repo.upstream.includes(name)) return { repo, ok: true, note: `You're on ${name}. It isn't linked to GitHub yet.` }
    const mine = history(repo, headId(repo))
    const theirs = history(repo, repo.tracking[name])
    const ahead = [...mine].filter((id) => !theirs.has(id)).length
    const behind = [...theirs].filter((id) => !mine.has(id)).length
    const text =
      ahead && behind
        ? `You and origin/${name} have split: ${plural(ahead, "commit")} on your side, and ${behind} on GitHub's.`
        : ahead
          ? `You're ${plural(ahead, "commit")} ahead of origin/${name}. Use git push to send ${ahead === 1 ? "it" : "them"}.`
          : behind
            ? `You're ${plural(behind, "commit")} behind origin/${name}. Use git pull to catch up.`
            : `You're up to date with origin/${name}, as far as Git knows. It only checks GitHub when you fetch.`
    return { repo, ok: true, note: `You're on ${name}. ${text}` }
  },

  add: (repo) => ({
    repo,
    ok: true,
    note: "In here, your files are always edited and staged for you, so you can go straight to git commit.",
  }),
}

/** Runs one line, such as `git switch -c new-menu`. When it fails, the repo stays the same and the note says why. */
export function run(repo: Repo, line: string): Result {
  const words = (line.trim().match(/"[^"]*"|'[^']*'(?=\s|$)|\S+/g) ?? []).map((word) =>
    word.length > 1 && (word[0] === '"' || word[0] === "'") && word.endsWith(word[0]) ? word.slice(1, -1) : word,
  )
  const [program, name, ...args] = words
  if (!program) return no(repo, "Type a Git command, or press one of the buttons.")
  if (program !== "git") return no(repo, `Commands here start with git. ${HELP}`)
  if (!name || name === "help") return { repo, ok: true, note: HELP }
  const command = Object.hasOwn(commands, name) ? commands[name] : undefined
  if (command) return command(repo, args)
  if (name === "reflog")
    return no(repo, "In real Git, reflog lists everywhere you've been. In here the lost commits stay in the picture, so read the ID straight from the dashed circle.")
  return no(repo, `git ${name} isn't in this playground. ${HELP}`)
}
