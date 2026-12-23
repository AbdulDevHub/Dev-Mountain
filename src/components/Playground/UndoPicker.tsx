import { useState, type JSX } from "react"
import CodeBlock from "@theme/CodeBlock"
import styles from "./styles.module.css"

type Answer = { code: string; note: string }

const stages: { name: string; keep: Answer; drop: Answer }[] = [
  {
    name: "Edited a File",
    keep: { code: "git stash", note: "Puts your edits aside. Bring them back with git stash pop." },
    drop: { code: "git restore file-name", note: "Careful: those edits are gone for good." },
  },
  {
    name: "Ran git add",
    keep: { code: "git restore --staged file-name", note: "The file is no longer staged. Your edits are safe." },
    drop: {
      code: "git restore --staged --worktree file-name",
      note: "Careful: the file goes back to your last commit, and the edits are gone.",
    },
  },
  {
    name: "Committed",
    keep: { code: "git reset --soft HEAD~1", note: "The commit is undone, and its changes are staged again." },
    drop: {
      code: "git reset --hard HEAD~1",
      note: "Careful: this also wipes any edits you haven't committed. The commit itself can be found again with git reflog.",
    },
  },
  {
    name: "Pushed",
    keep: { code: "git revert HEAD", note: "Adds a new commit that undoes the last one. Then git push. To get the work back later, revert that new commit." },
    drop: { code: "git revert HEAD", note: "Adds a new commit that undoes the last one. Then git push. Anyone who can see the repo can still see the old commit." },
  },
]

/** Pick how far a change got and whether to keep it, and get the command. It only shows text. */
export default function UndoPicker(): JSX.Element {
  const [stage, setStage] = useState(2)
  const [keep, setKeep] = useState(true)
  const { code, note } = stages[stage][keep ? "keep" : "drop"]

  return (
    <section className={styles.panel} aria-label="Undo It">
      <fieldset className={styles.group}>
        <legend className={styles.question}>What Did You Just Do?</legend>
        <div className={styles.chips}>
          {stages.map(({ name }, i) => (
            <button key={name} type="button" aria-pressed={stage === i} onClick={() => setStage(i)}>
              {name}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className={styles.group}>
        <legend className={styles.question}>What About the Work?</legend>
        <div className={styles.chips}>
          <button type="button" aria-pressed={keep} onClick={() => setKeep(true)}>
            Keep It
          </button>
          <button type="button" aria-pressed={!keep} onClick={() => setKeep(false)}>
            Throw It Away
          </button>
        </div>
      </fieldset>
      <CodeBlock language="bash">{code}</CodeBlock>
      <p className={styles.verdict} aria-live="polite">
        {note}
      </p>
    </section>
  )
}
