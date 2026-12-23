import { useState, type JSX } from "react"
import { bugs, catches, tests } from "./shipping"
import styles from "./styles.module.css"

/** Choose which tests to write and see which bugs they catch. */
export default function BugHunt(): JSX.Element {
  const [on, setOn] = useState([true, true, false, false])
  const found = bugs.map(({ run }) => tests.find(({ total }, i) => on[i] && catches(total, run)))
  const missed = found.filter((test) => !test).length

  let result = `${missed} ${missed === 1 ? "bug gets" : "bugs get"} through. Your tests would still be green.`
  if (missed === 0) result = "Every bug is caught. The edges (exactly 100, and below zero) did what the ordinary orders couldn't."
  else if (missed === bugs.length) result = "Nothing is caught. With no tests, you find out from a customer."

  return (
    <section className={styles.panel} aria-label="Catch the Bugs">
      <p>
        <strong>The rule:</strong> delivery costs $10, and it's free from $100. A negative total is refused.
      </p>
      <p className={styles.question}>Tests You Write</p>
      <div className={styles.chips}>
        {tests.map(({ label }, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={on[i]}
            onClick={() => setOn(on.map((value, at) => (at === i ? !value : value)))}
          >
            {label}
          </button>
        ))}
      </div>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Bug in the Code</th>
            <th scope="col">Caught?</th>
          </tr>
        </thead>
        <tbody>
          {bugs.map(({ name }, i) => (
            <tr key={name}>
              <td>{name}</td>
              <td>{found[i] ? `Yes, by "${found[i].label}"` : <span className={styles.slow}>No</span>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.verdict} aria-live="polite">
        {result}
      </p>
    </section>
  )
}
