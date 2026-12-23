import { useState, type JSX } from "react"
import CodeBlock from "@theme/CodeBlock"
import styles from "./styles.module.css"

const typed = [
  { label: "A Real Email", value: "sam@example.com" },
  { label: "A Trick", value: "' OR '1'='1" },
]

/** See why gluing input into a SQL query is dangerous, and how a placeholder fixes it. */
export default function InjectionDemo(): JSX.Element {
  const [trick, setTrick] = useState(1)
  const [safe, setSafe] = useState(false)
  const { value } = typed[trick]
  const leaked = trick === 1 && !safe

  const code = safe
    ? `SELECT * FROM users WHERE email = ?\n-- and separately, the value: ${value}`
    : `SELECT * FROM users WHERE email = '${value}'`
  const result = leaked
    ? "Every user comes back. The trick became part of the command, and '1'='1' is always true."
    : trick === 1
      ? "Nobody comes back. The database looks for someone whose email is exactly that odd text."
      : "Only Sam comes back, as it should."

  return (
    <section className={styles.panel} aria-label="Try SQL Injection">
      <p className={styles.question}>What does the visitor type?</p>
      <div className={styles.chips}>
        {typed.map(({ label }, i) => (
          <button key={label} type="button" aria-pressed={i === trick} onClick={() => setTrick(i)}>
            {label}
          </button>
        ))}
      </div>
      <div className={styles.flags}>
        <label>
          <input type="checkbox" checked={safe} onChange={() => setSafe(!safe)} />
          Use a Placeholder
        </label>
      </div>
      <CodeBlock language="sql">{code}</CodeBlock>
      <p className={`${styles.verdict} ${leaked ? styles.slow : ""}`} aria-live="polite">
        {result}
      </p>
    </section>
  )
}
