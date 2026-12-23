import { useId, useState, type JSX } from "react"
import clsx from "clsx"
import styles from "./styles.module.css"

const before = "Soup       $6\n"
const after = "Cake       $5\n"
const ours = "Tea        $4\n"
const theirs = "Green tea  $3\n"
const conflict = `${before}<<<<<<< HEAD\n${ours}=======\n${theirs}>>>>>>> new-menu\n${after}`
const intro = "Git stopped the merge, because both branches changed the same line. The file is waiting for you to decide."

const hasMarkers = (text: string): boolean => /^(<{7}|={7}|>{7})/m.test(text)

/** Did both changes survive: the new price and the new name? */
function verdict(text: string): string {
  if (hasMarkers(text))
    return "The merge is finished, but the marker lines are still in the file. Git doesn't check for them, so your menu now shows them to customers. Press Start Again and take them out."
  const teas = text.split("\n").filter((line) => /tea/i.test(line))
  const name = teas.some((line) => /green tea/i.test(line))
  const price = teas.some((line) => /\$4\b/.test(line))
  if (teas.length === 1 && name && price)
    return "Merged, and both changes survived: the tea has its new name and its new price. That's what solving a conflict means."
  if (teas.length > 1) return "Merged, but the menu now lists tea twice. Keeping both versions is often not what you want."
  if (name) return "Merged, but the new price from main is gone, because you kept the line that still said $3."
  if (price) return "Merged, but the new name from the branch is gone. Somebody will wonder where the green tea went."
  return "Merged. Git accepts whatever you leave in the file, so it's up to you to check that it's right."
}

/** A merge conflict to solve: edit the file, then finish the merge as in real Git. */
export default function ConflictDemo(): JSX.Element {
  const [text, setText] = useState(conflict)
  /** What git add last picked up. Git commits this, not what's in the editor. */
  const [staged, setStaged] = useState<string | null>(null)
  const [over, setOver] = useState(false)
  const [note, setNote] = useState(intro)
  const fileId = useId()

  const edit = (next: string, message: string): void => {
    setText(next)
    setNote(
      staged !== null && next !== staged
        ? "You changed the file after git add, so run git add again. Otherwise Git saves the older version."
        : message,
    )
  }

  const add = (): void => {
    setStaged(text)
    setNote(
      hasMarkers(text)
        ? "Git believes you, even though the marker lines are still there. Look at the file once more before you go on."
        : "You told Git that this file is solved. Now finish the merge.",
    )
  }

  const finish = (): void => {
    if (staged === null) return setNote("Git says no, because it still counts menu.txt as unsolved. Run git add menu.txt first.")
    setOver(true)
    return setNote(
      staged === text
        ? verdict(text)
        : `${verdict(staged)} Your later edits aren't part of the merge, because you didn't run git add again.`,
    )
  }

  const abort = (): void => {
    setText(`${before}${ours}${after}`)
    setOver(true)
    setNote("The merge is called off, and main is back to how it was. Nothing is lost, and you can try again whenever you like.")
  }

  const startAgain = (): void => {
    setText(conflict)
    setStaged(null)
    setOver(false)
    setNote(intro)
  }

  // aria-disabled keeps the keyboard focus where it is when the merge ends
  const step = (label: string, onClick: () => void): JSX.Element => (
    <button type="button" aria-disabled={over} onClick={over ? undefined : onClick}>
      {label}
    </button>
  )

  return (
    <section className={styles.panel} aria-label="Solve a Merge Conflict">
      <p>
        <strong>Goal:</strong> The tea used to be <code>Tea $3</code>. On <code>main</code>, somebody raised the price to
        $4. On <code>new-menu</code>, you renamed it to Green tea. Keep both changes.
      </p>
      <div className={styles.field}>
        <label className={styles.question} htmlFor={fileId}>
          menu.txt
        </label>
        <textarea
          id={fileId}
          className={clsx(styles.mono, styles.file)}
          rows={8}
          value={text}
          readOnly={over}
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
          onChange={(event) =>
            edit(
              event.target.value,
              hasMarkers(event.target.value)
                ? "Keep going until the file looks the way you want, and take out the three marker lines."
                : "The markers are gone. When the file looks right, run git add.",
            )
          }
        />
      </div>
      <div className={styles.chips} role="group" aria-label="Buttons from VS Code">
        {step("Accept Current Change", () =>
          edit(`${before}${ours}${after}`, "That kept main's line, so the price is right but the new name is missing. You can still edit the file."),
        )}
        {step("Accept Incoming Change", () =>
          edit(`${before}${theirs}${after}`, "That kept new-menu's line, so the name is right but the price is old. You can still edit the file."),
        )}
        {step("Accept Both Changes", () =>
          edit(`${before}${ours}${theirs}${after}`, "That kept both lines, so the menu lists tea twice. You can still edit the file."),
        )}
      </div>
      <div className={clsx(styles.chips, styles.codeChips)} role="group" aria-label="Git commands">
        {step("git add menu.txt", add)}
        {step("git merge --continue", finish)}
        {step("git merge --abort", abort)}
        <button type="button" className={styles.plainChip} onClick={startAgain}>
          Start Again
        </button>
      </div>
      <p className={styles.verdict} aria-live="polite">
        {note}
      </p>
    </section>
  )
}
