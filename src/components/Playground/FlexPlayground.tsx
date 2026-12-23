import { useState, type CSSProperties, type JSX } from "react"
import CodeBlock from "@theme/CodeBlock"
import styles from "./styles.module.css"

// Each CSS value with the Tailwind class that does the same thing.
const options = {
  "flex-direction": { row: "flex-row", column: "flex-col" },
  "justify-content": {
    "flex-start": "justify-start",
    center: "justify-center",
    "flex-end": "justify-end",
    "space-between": "justify-between",
    "space-evenly": "justify-evenly",
  },
  "align-items": {
    stretch: "items-stretch",
    "flex-start": "items-start",
    center: "items-center",
    "flex-end": "items-end",
  },
  gap: { "0": "gap-0", "8px": "gap-2", "24px": "gap-6" },
} as const

type Property = keyof typeof options
const properties = Object.keys(options) as Property[]
const start: Record<Property, string> = {
  "flex-direction": "row",
  "justify-content": "center",
  "align-items": "center",
  gap: "8px",
}

const className = (property: Property, value: string): string =>
  (options[property] as Record<string, string>)[value]

/** Change the flexbox settings and watch the boxes move. `tailwind` shows class names instead of CSS. */
export default function FlexPlayground({ tailwind = false }: { tailwind?: boolean }): JSX.Element {
  const [picked, setPicked] = useState(start)
  const isColumn = picked["flex-direction"] === "column"
  const code = tailwind
    ? `<div class="flex ${properties.map((p) => className(p, picked[p])).join(" ")}">`
    : `.parent {\n  display: flex;\n${properties.map((p) => `  ${p}: ${picked[p]};`).join("\n")}\n}`
  const layout: CSSProperties = {
    flexDirection: picked["flex-direction"] as CSSProperties["flexDirection"],
    justifyContent: picked["justify-content"],
    alignItems: picked["align-items"],
    gap: picked.gap,
  }
  return (
    <section className={styles.panel} aria-label="Flexbox playground">
      <div className={`${styles.fields} ${styles.compact}`}>
        {properties.map((property) => (
          <label key={property} className={styles.field}>
            <span className={styles.question}>{property}</span>
            <select
              value={picked[property]}
              onChange={(event) => setPicked({ ...picked, [property]: event.target.value })}
            >
              {Object.keys(options[property]).map((value) => (
                <option key={value} value={value}>
                  {tailwind ? className(property, value) : value}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <div className={styles.stage} style={layout}>
        {["One", "Two", "Three", "Four"].map((name) => (
          <span key={name} className={styles.block}>
            {name}
          </span>
        ))}
      </div>
      <p aria-live="polite">
        The main direction runs <strong>{isColumn ? "down" : "across"}</strong>, so justify moves
        the boxes {isColumn ? "up and down" : "left and right"}, and align moves them{" "}
        {isColumn ? "left and right" : "up and down"}.
      </p>
      <CodeBlock language={tailwind ? "html" : "css"}>{code}</CodeBlock>
    </section>
  )
}
