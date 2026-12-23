/**
 * Checks the Git playground (src/components/GitPlayground/engine.ts) against real Git.
 *
 *     node scripts/check_git_playground.mjs [rounds] [seed]
 *
 * Each round runs random commands in both, then compares which ones worked and where every branch ended up.
 * It only touches a new folder in the system's temp folder. Resetting is left out, because it discards work.
 * Needs Node 22.18 or later, and Git.
 */
import { execFile } from "node:child_process"
import { createHash } from "node:crypto"
import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { emptyRepo, headId, run, teammatePushes } from "../src/components/GitPlayground/engine.ts"

const rounds = Number(process.argv[2] ?? 40)
const firstSeed = Number(process.argv[3] ?? 1)
const STEPS = 16

function random(seed) {
  let a = seed * 2654435761
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const hash = (text) => createHash("sha1").update(text).digest("hex")
/** A commit's identity: its message, and the identity of its parents. Merges only count their parents. */
const identity = (message, parents) => hash(`${parents.length > 1 ? "merge" : message}(${parents.join()})`)

function pickCommand(repo, chance) {
  const pick = (options) => options[Math.floor(chance() * options.length)]
  const names = Object.keys(repo.branches)
  const branch = () => pick(names)
  // Real commits have other IDs, so name them from a branch
  const commit = () => `${pick([...names, "HEAD"])}${pick(["", "~1", "~2", "^"])}`
  const target = () => pick([branch(), branch(), "origin/main"])
  const fresh = ["red", "blue", "green"].find((name) => !repo.branches[name]) ?? "red"
  return pick([
    ...Array(6).fill(`git commit -m "C${repo.next}"`),
    ...Array(2).fill(`git switch -c ${fresh}`),
    `git branch ${fresh} ${commit()}`,
    ...Array(4).fill(`git switch ${branch()}`),
    `git switch --detach ${commit()}`,
    `git branch -d ${branch()}`,
    ...Array(3).fill(`git merge ${target()}`),
    ...Array(3).fill(`git rebase ${target()}`),
    `git revert ${commit()}`,
    ...Array(2).fill(`git cherry-pick ${commit()}`),
    ...Array(2).fill("git push"),
    `git push -u origin ${branch()}`,
    "git push --force-with-lease",
    "git fetch",
    "git pull",
    "git pull --no-rebase",
    "git pull --rebase",
    "teammate",
  ])
}

async function round(seed, root) {
  const folder = path.join(root, String(seed))
  const me = path.join(folder, "me")
  let clock = 1_700_000_000
  const git = (cwd, args) =>
    new Promise((done) => {
      const date = `${clock} +0000`
      const env = {
        ...process.env,
        GIT_CONFIG_GLOBAL: path.join(root, "config"),
        GIT_CONFIG_NOSYSTEM: "1",
        GIT_EDITOR: "true",
        GIT_AUTHOR_DATE: date,
        GIT_COMMITTER_DATE: date,
      }
      execFile("git", args, { cwd, env }, (error, out, err) => done({ ok: !error, out: String(out), err: String(err) }))
    })
  const save = async (cwd, file) => {
    await fs.writeFile(path.join(cwd, file), file)
    await git(cwd, ["add", "."])
    return git(cwd, ["commit", "-m", file])
  }

  await fs.mkdir(folder)
  await git(folder, ["init", "--bare", "-b", "main", "hub.git"])
  await git(folder, ["clone", "hub.git", "me"])
  await save(me, "C1")
  await git(me, ["push", "-u", "origin", "main"])

  const chance = random(seed)
  let repo = { ...emptyRepo, commits: [{ ...emptyRepo.commits[0], message: "C1" }] }

  async function compare() {
    const known = new Map()
    for (const commit of repo.commits)
      known.set(commit.id, identity(commit.message, commit.parents.map((id) => known.get(id))))
    const mine = { HEAD: known.get(headId(repo)) }
    for (const [name, id] of Object.entries(repo.branches)) mine[`refs/heads/${name}`] = known.get(id)
    for (const [name, id] of Object.entries(repo.tracking)) mine[`refs/remotes/origin/${name}`] = known.get(id)

    const log = await git(me, ["log", "--all", "HEAD", "--topo-order", "--reverse", "--decorate=full", "--format=%H|%P|%s|%D"])
    const real = new Map()
    const theirs = {}
    for (const row of log.out.trim().split("\n")) {
      const [id, parents, message, labels] = row.split("|")
      real.set(id, identity(message, parents ? parents.split(" ").map((parent) => real.get(parent)) : []))
      for (const name of labels.split(/, | -> /)) if (name && !name.endsWith("/HEAD")) theirs[name] = real.get(id)
    }
    const names = new Set([...Object.keys(mine), ...Object.keys(theirs)])
    const wrong = [...names].filter((name) => mine[name] !== theirs[name])
    return wrong.length ? `different: ${wrong.join(", ")}\n${log.out}` : null
  }

  const done = []
  for (let i = 0; i < STEPS; i++) {
    clock += 60
    const line = pickCommand(repo, chance)
    if (line === "teammate") {
      const id = `C${repo.next}`
      const result = teammatePushes(repo)
      if (!result.ok) break
      repo = { ...result.repo, commits: result.repo.commits.map((c) => (c.id === id ? { ...c, message: id } : c)) }
      const mate = path.join(folder, `mate${i}`)
      await git(folder, ["clone", "hub.git", mate])
      await save(mate, id)
      const pushed = await git(mate, ["push"])
      if (!pushed.ok) return `seed ${seed}: the teammate could not push\n${pushed.err}`
      done.push(line)
      continue
    }
    const result = run(repo, line)
    // The playground says no to a few things on purpose
    if (/more than this playground|as fit in here/.test(result.note)) continue
    repo = result.repo
    done.push(line)
    const args = line.replaceAll('"', "").split(" ").slice(1)
    const real = args[0] === "commit" ? await save(me, args[2]) : await git(me, args)
    if (!real.ok && /^(cherry-pick|revert|rebase|merge|pull)$/.test(args[0])) await git(me, [args[0] === "pull" ? "rebase" : args[0], "--abort"])
    if (real.ok !== result.ok)
      return `seed ${seed}: ${done.join(" ; ")}\n  playground ${result.ok ? "worked" : "refused"}: ${result.note}\n  git: ${real.out}${real.err}`
    const problem = await compare()
    if (problem) return `seed ${seed}: ${done.join(" ; ")}\n  ${problem}`
  }
  return null
}

const root = await fs.mkdtemp(path.join(os.tmpdir(), "git-playground-"))
await fs.writeFile(
  path.join(root, "config"),
  "[user]\nname = Test\nemail = test@example.com\n[init]\ndefaultBranch = main\n[core]\nautocrlf = false\n[gc]\nauto = 0\n",
)
const seeds = Array.from({ length: rounds }, (_, i) => firstSeed + i)
const problems = []
const started = Date.now()
await Promise.all(
  Array.from({ length: Math.min(10, Math.max(2, os.availableParallelism() - 2)) }, async () => {
    while (seeds.length) {
      const problem = await round(seeds.shift(), root)
      if (problem) problems.push(problem)
    }
  }),
)
await fs.rm(root, { recursive: true, force: true })
console.log(problems.slice(0, 4).join("\n\n"))
console.log(`${rounds - problems.length} of ${rounds} rounds match real Git (${Math.round((Date.now() - started) / 1000)} s)`)
process.exit(problems.length ? 1 : 0)
