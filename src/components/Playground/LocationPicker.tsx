import { useState, type JSX } from "react"
import { choose, label, rules } from "./locations"
import styles from "./styles.module.css"

const tries = ["/about", "/api/users", "/api/logo.png", "/health", "/downloads/cat.png"]

/** Type a web address and see which NGINX rule answers it. */
export default function LocationPicker(): JSX.Element {
  const [typed, setTyped] = useState("/api/logo.png")
  const path = `/${typed.trim().replace(/^\/+/, "").split(/[?#]/)[0]}`
  const { index, why } = choose(path)

  return (
    <section className={styles.panel} aria-label="Which Rule Answers?">
      <div className={styles.chips}>
        {tries.map((example) => (
          <button key={example} type="button" aria-pressed={example === path} onClick={() => setTyped(example)}>
            {example}
          </button>
        ))}
      </div>
      <label className={styles.field}>
        Or Type Your Own
        <input
          className={styles.mono}
          type="text"
          value={typed}
          spellCheck={false}
          onChange={(event) => setTyped(event.target.value)}
        />
      </label>
      <ol className={styles.trip}>
        {rules.map((rule, i) => (
          <li key={rule.path} className={i === index ? styles.block : styles.blockOff}>
            <code>{label(rule)}</code>
            <span className={styles.tripNote}>{i === index ? rule.does : "not used"}</span>
          </li>
        ))}
      </ol>
      <p className={styles.verdict} aria-live="polite">
        <strong>{label(rules[index])}</strong> answers {path}. {why}
      </p>
    </section>
  )
}
