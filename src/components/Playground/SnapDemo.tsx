import { useState, type JSX } from "react"
import styles from "./styles.module.css"

const modes = [
  { label: "Off", value: "none", note: "It stops wherever you let go." },
  { label: "Mandatory", value: "y mandatory", note: "It always lands on a page, even when you stop halfway." },
  { label: "Proximity", value: "y proximity", note: "It lands on a page only when you stop near one." },
]

/** Scroll a small box with snapping off, mandatory or proximity. */
export default function SnapDemo(): JSX.Element {
  const [mode, setMode] = useState(1)
  return (
    <section className={styles.panel} aria-label="Try Snap Scrolling">
      <div className={styles.chips}>
        {modes.map(({ label }, i) => (
          <button key={label} type="button" aria-pressed={i === mode} onClick={() => setMode(i)}>
            {label}
          </button>
        ))}
      </div>
      <div
        className={styles.snapBox}
        style={{ scrollSnapType: modes[mode].value }}
        tabIndex={0}
        role="region"
        aria-label="Scroll here"
      >
        {[1, 2, 3, 4].map((page) => (
          <div key={page} className={styles.snapPage}>
            Page {page}
          </div>
        ))}
      </div>
      <p className={styles.verdict} aria-live="polite">
        {modes[mode].note} Use the mouse wheel over the box, or click it and press the arrow keys.
      </p>
    </section>
  )
}
