import { useState, type JSX } from "react"
import { moves, start } from "./gitMoves"
import styles from "./styles.module.css"

const files = (list: number[]): string => list.map((n) => `file${n}`).join(", ")

/** Run Git commands and watch changes move from your files to GitHub. */
export default function GitTrip(): JSX.Element {
  const [places, setPlaces] = useState(start)
  const [note, setNote] = useState("Start by pressing Edit a File.")
  const { edited, staged, commits, pushed } = places
  const columns = [
    { name: "Your Files", hint: "Edits not saved in Git", items: edited.length ? [files(edited)] : [] },
    { name: "Staged", hint: "Packed for the next commit", items: staged.length ? [files(staged)] : [] },
    { name: "Your Commits", hint: "Saved on this computer", items: commits.map(files) },
    { name: "GitHub", hint: "Saved online", items: commits.slice(0, pushed).map(files) },
  ]

  return (
    <section className={styles.panel} aria-label="Move a Change to GitHub">
      <div className={styles.chips}>
        {moves.map(({ code, run }) => (
          <button
            key={code}
            type="button"
            onClick={() => {
              const step = run(places)
              setPlaces(step.places)
              setNote(step.note)
            }}
          >
            {code}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setPlaces(start)
            setNote("Start by pressing Edit a File.")
          }}
        >
          Start Again
        </button>
      </div>
      <p className={styles.verdict} aria-live="polite">
        {note}
      </p>
      <ol className={styles.places}>
        {columns.map(({ name, hint, items }) => (
          <li key={name}>
            <strong>{name}</strong>
            <span className={styles.small}>{hint}</span>
            {items.length ? items.map((item) => <code key={item}>{item}</code>) : <span>Empty</span>}
          </li>
        ))}
      </ol>
    </section>
  )
}
