import type { JSX } from "react"
import styles from "./mergeOrRebase.module.css"

type Commit = { id: string; x: number; y: number; kind: "main" | "yours" | "new" | "gone" }

const MAIN = 118
const BRANCH = 44
const main: Commit[] = [
  { id: "A", x: 34, y: MAIN, kind: "main" },
  { id: "B", x: 94, y: MAIN, kind: "main" },
  { id: "C", x: 154, y: MAIN, kind: "main" },
]
const yours: Commit[] = [
  { id: "1", x: 154, y: BRANCH, kind: "yours" },
  { id: "2", x: 214, y: BRANCH, kind: "yours" },
]

function Graph({
  commits,
  links,
  tags,
  label,
}: {
  commits: Commit[]
  /** Pairs of commit positions in `commits` */
  links: [number, number][]
  tags: { text: string; x: number; y: number }[]
  label: string
}): JSX.Element {
  return (
    <svg className={styles.graph} viewBox="0 0 350 164" role="img" aria-label={label}>
      {links.map(([from, to]) => {
        const a = commits[from]
        const b = commits[to]
        const middle = (a.x + b.x) / 2
        return (
          <path
            key={`${from}-${to}`}
            className={b.kind === "gone" ? styles.faded : undefined}
            d={`M${a.x} ${a.y} C${middle} ${a.y} ${middle} ${b.y} ${b.x} ${b.y}`}
          />
        )
      })}
      {commits.map((commit) => (
        <g key={commit.id + commit.kind} className={styles[commit.kind]}>
          <circle cx={commit.x} cy={commit.y} r="17" />
          <text x={commit.x} y={commit.y + 5}>
            {commit.id}
          </text>
        </g>
      ))}
      {tags.map((tag) => (
        <text key={tag.text} className={styles.tag} x={tag.x} y={tag.y}>
          {tag.text}
        </text>
      ))}
    </svg>
  )
}

/** The same two lines of work before, after a merge and after a rebase. */
export default function MergeOrRebase(): JSX.Element {
  return (
    <figure className={styles.figure}>
      <div className={styles.before}>
        <p className={styles.title}>Before</p>
        <Graph
          label="Main has commits A, B and C. Your branch left main at B and has commits 1 and 2."
          commits={[...main, ...yours]}
          links={[[0, 1], [1, 2], [1, 3], [3, 4]]}
          tags={[
            { text: "main", x: 154, y: 156 },
            { text: "new-menu", x: 214, y: 16 },
          ]}
        />
        <p className={styles.note}>
          You made commits 1 and 2 on your branch. Meanwhile, somebody added C to <code>main</code>.
        </p>
      </div>
      <div className={styles.after}>
        <div>
          <p className={styles.title}>Merge Ties the Lines Together</p>
          <Graph
            label="After a merge: main has A, B, C and a new commit M. M joins C with commit 2 of your branch. Commits 1 and 2 have not changed."
            commits={[...main, ...yours, { id: "M", x: 274, y: MAIN, kind: "new" }]}
            links={[[0, 1], [1, 2], [1, 3], [3, 4], [2, 5], [4, 5]]}
            tags={[
              { text: "main", x: 274, y: 156 },
              { text: "new-menu", x: 214, y: 16 },
            ]}
          />
          <p className={styles.note}>
            Your commits stay where they were, and one extra commit, M, joins the two lines. You can still see the fork.
          </p>
          <code className={styles.command}>
            git switch main{"\n"}git merge new-menu
          </code>
        </div>
        <div>
          <p className={styles.title}>Rebase Moves Your Commits</p>
          <Graph
            label="After a rebase: one straight line of A, B, C, then new copies of commits 1 and 2. The old 1 and 2 are left behind. Main still points at C."
            commits={[
              ...main,
              ...yours.map((commit) => ({ ...commit, kind: "gone" as const })),
              { id: "1′", x: 244, y: MAIN, kind: "new" },
              { id: "2′", x: 304, y: MAIN, kind: "new" },
            ]}
            links={[[0, 1], [1, 2], [1, 3], [3, 4], [2, 5], [5, 6]]}
            tags={[
              { text: "main", x: 154, y: 156 },
              { text: "new-menu", x: 304, y: 156 },
              { text: "old commits", x: 184, y: 16 },
            ]}
          />
          <p className={styles.note}>
            Git copies your commits onto the end of <code>main</code>. The copies have new IDs, and the fork is gone.
          </p>
          <code className={styles.command}>
            git switch new-menu{"\n"}git rebase main
          </code>
        </div>
      </div>
      <figcaption className={styles.caption}>
        The same work, joined in two ways. Solid circles are your original commits, a thick ring marks a commit Git has
        just made, and dashed circles are the ones it left behind.
      </figcaption>
    </figure>
  )
}
