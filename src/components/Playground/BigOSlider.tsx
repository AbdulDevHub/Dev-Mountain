import { useState, type JSX } from "react"
import { growthRows, sizes } from "./math"
import styles from "./styles.module.css"

/** Pick how much data there is, and see how long each kind of growth would take. */
export default function BigOSlider(): JSX.Element {
  const [index, setIndex] = useState(3)
  const n = sizes[index]
  const items = `${n.toLocaleString("en-US")} items`
  return (
    <section className={styles.panel} aria-label="How long would it take?">
      <label className={styles.field}>
        <span className={styles.question}>What if I had {items}?</span>
        <input
          type="range"
          min={0}
          max={sizes.length - 1}
          value={index}
          aria-valuetext={items}
          onChange={(event) => setIndex(Number(event.target.value))}
        />
      </label>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Growth</th>
            <th scope="col">Steps</th>
            <th scope="col">Time</th>
          </tr>
        </thead>
        <tbody>
          {growthRows(n).map((row) => (
            <tr key={row.name}>
              <th scope="row">{row.name}</th>
              <td>{row.steps}</td>
              <td className={row.slow ? styles.slow : undefined}>{row.time}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.small}>Assumes 100 million simple steps a second. Real speeds vary.</p>
    </section>
  )
}
