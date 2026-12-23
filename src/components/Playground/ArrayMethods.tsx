import { useState, type JSX } from "react"
import CodeBlock from "@theme/CodeBlock"
import { methods, nums } from "./methods"
import styles from "./styles.module.css"

function Row({ label, values, used }: { label: string; values: unknown[]; used?: number[] }): JSX.Element {
  return (
    <div>
      <p className={styles.question}>{label}</p>
      <div className={styles.row}>
        {values.map((value, i) => (
          <span key={i} className={!used || used.includes(i) ? styles.block : styles.blockOff}>
            {String(value)}
            {used && !used.includes(i) && <span className="sr-only"> (not looked at)</span>}
          </span>
        ))}
      </div>
    </div>
  )
}

/** Pick an array method and see what goes in and what comes out. */
export default function ArrayMethods(): JSX.Element {
  const [name, setName] = useState("map")
  const { code, result, used, note } = methods[name]
  return (
    <section className={styles.panel} aria-label="Try each array method">
      <div className={styles.chips}>
        {Object.keys(methods).map((method) => (
          <button
            key={method}
            type="button"
            aria-pressed={method === name}
            onClick={() => setName(method)}
          >
            {method}
          </button>
        ))}
      </div>
      <CodeBlock language="js">{code}</CodeBlock>
      <Row label="nums (Green: Items It Looks At)" values={nums} used={used} />
      <Row
        label={Array.isArray(result) ? "Result: A New List" : "Result: One Value"}
        values={Array.isArray(result) ? result : [result]}
      />
      <p className={styles.verdict} aria-live="polite">
        {note}
      </p>
    </section>
  )
}
