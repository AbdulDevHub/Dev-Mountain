import { useState, type JSX } from "react"
import { modelFit } from "./math"
import styles from "./styles.module.css"

/** Will an AI model of this size run well on a laptop with this much memory? */
export default function ModelFit(): JSX.Element {
  const [ram, setRam] = useState(16)
  const [size, setSize] = useState(4.7)
  const { verdict, why, level } = modelFit(ram, size)
  return (
    <section className={styles.panel} aria-label="Will This Model Fit?">
      <div className={styles.fields}>
        <label className={styles.field}>
          <span className={styles.question}>My Laptop's RAM</span>
          <select value={ram} onChange={(event) => setRam(Number(event.target.value))}>
            {[8, 16, 24, 32, 64].map((option) => (
              <option key={option} value={option}>
                {option} GB
              </option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          <span className={styles.question}>Model Size: {size.toFixed(1)} GB</span>
          <input
            type="range"
            min={0.5}
            max={40}
            step={0.1}
            value={size}
            aria-valuetext={`${size.toFixed(1)} GB`}
            onChange={(event) => setSize(Number(event.target.value))}
          />
        </label>
      </div>
      <div className={styles.meter} aria-hidden="true">
        <span
          className={`${styles.meterFill} ${styles[level]}`}
          style={{ width: `${Math.min(100, (size / ram) * 100)}%` }}
        />
      </div>
      <p className={styles.verdict} aria-live="polite">
        <strong>{verdict}.</strong> {why}
      </p>
      <p className={styles.small}>
        A rough guide for a laptop with no separate graphics card. The bar shows how much of your
        RAM the model takes.
      </p>
    </section>
  )
}
