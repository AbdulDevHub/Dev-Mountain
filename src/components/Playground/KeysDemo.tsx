import { useState, type JSX } from "react"
import styles from "./styles.module.css"

function List({ title, items, byIndex }: { title: string; items: string[]; byIndex: boolean }): JSX.Element {
  return (
    <fieldset className={styles.group}>
      <legend className={styles.question}>{title}</legend>
      {items.map((item, index) => (
        <label key={byIndex ? index : item} className={styles.keyRow}>
          <span>{item}</span>
          <input type="text" defaultValue={`${item} note`} />
        </label>
      ))}
    </fieldset>
  )
}

const start = ["Milk", "Bread", "Eggs"]

/** The same list with two kinds of key. Adding to the top shows which one loses track. */
export default function KeysDemo(): JSX.Element {
  const [added, setAdded] = useState(false)
  // A new round rebuilds both lists, which also clears anything typed.
  const [round, setRound] = useState(0)
  const items = added ? ["Tea", ...start] : start
  return (
    <section className={styles.panel} aria-label="Why keys matter">
      <div className={styles.chips}>
        <button type="button" disabled={added} onClick={() => setAdded(true)}>
          Add Tea to the Top
        </button>
        <button
          type="button"
          onClick={() => {
            setAdded(false)
            setRound(round + 1)
          }}
        >
          Start Again
        </button>
      </div>
      <div key={round} className={styles.fields}>
        <List title="key={index}" items={items} byIndex />
        <List title="key={item.id}" items={items} byIndex={false} />
      </div>
      <p className={styles.verdict} aria-live="polite">
        {added
          ? "With key={index}, Tea took Milk's note, Milk took Bread's and Bread took Eggs'. With key={item.id}, each note stayed with its item."
          : "Each item has its own note. Now add something to the top."}
      </p>
    </section>
  )
}
