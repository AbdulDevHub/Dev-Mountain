import { useState, type JSX } from "react"
import CodeBlock from "@theme/CodeBlock"
import styles from "./styles.module.css"

const versions = {
  value: `setCount(count + 1);\nsetCount(count + 1);\nsetCount(count + 1);`,
  updater: `setCount((c) => c + 1);\nsetCount((c) => c + 1);\nsetCount((c) => c + 1);`,
}

/** The same three updates written two ways, really running, to show why the function form is safer. */
export default function StateDemo(): JSX.Element {
  const [count, setCount] = useState(0)
  const [before, setBefore] = useState<number | null>(null)
  const [version, setVersion] = useState<keyof typeof versions>("value")

  const run = (): void => {
    setBefore(count)
    if (version === "value") {
      setCount(count + 1)
      setCount(count + 1)
      setCount(count + 1)
    } else {
      setCount((c) => c + 1)
      setCount((c) => c + 1)
      setCount((c) => c + 1)
    }
  }
  const pick = (next: keyof typeof versions): void => {
    setVersion(next)
    setCount(0)
    setBefore(null)
  }

  return (
    <section className={styles.panel} aria-label="Three updates in a row">
      <div className={styles.chips}>
        <button type="button" aria-pressed={version === "value"} onClick={() => pick("value")}>
          Pass a Value
        </button>
        <button type="button" aria-pressed={version === "updater"} onClick={() => pick("updater")}>
          Pass a Function
        </button>
      </div>
      <CodeBlock language="jsx">{versions[version]}</CodeBlock>
      <div className={styles.chips}>
        <button type="button" onClick={run}>
          Run These Three Lines
        </button>
      </div>
      <p className={styles.verdict} aria-live="polite">
        <strong>count is {count}.</strong>{" "}
        {before !== null &&
          (version === "value"
            ? `It only went up by 1. All three lines saw count as ${before}, so all three said "make it ${before + 1}".`
            : "It went up by 3. Each line was handed the newest number.")}
      </p>
    </section>
  )
}
