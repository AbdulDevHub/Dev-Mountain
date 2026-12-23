import { useState, type JSX } from "react"
import CodeBlock from "@theme/CodeBlock"
import { advice, build, kinds } from "./commitRules"
import styles from "./styles.module.css"

/** Say what you did and get a commit message, with one tip at a time. */
export default function CommitBuilder(): JSX.Element {
  const [kind, setKind] = useState(1)
  const [scope, setScope] = useState("")
  const [summary, setSummary] = useState("Stop the menu closing too early")
  const [emoji, setEmoji] = useState(true)
  const message = build(kind, scope, summary, emoji)

  return (
    <section className={styles.panel} aria-label="Write a Commit Message">
      <div className={styles.fields}>
        <label className={styles.field}>
          What Did You Do?
          <select value={kind} onChange={(event) => setKind(Number(event.target.value))}>
            {kinds.map(({ did }, i) => (
              <option key={did} value={i}>
                {did}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          Where? (Optional)
          <input type="text" value={scope} placeholder="menu" onChange={(event) => setScope(event.target.value)} />
        </label>
      </div>
      <label className={styles.field}>
        What Changed?
        <input type="text" value={summary} onChange={(event) => setSummary(event.target.value)} />
      </label>
      <div className={styles.flags}>
        <label>
          <input type="checkbox" checked={emoji} onChange={() => setEmoji(!emoji)} />
          Add the Emoji
        </label>
      </div>
      <CodeBlock language="text">{message}</CodeBlock>
      <p className={styles.verdict} aria-live="polite">
        {advice(message, summary)}
      </p>
    </section>
  )
}
