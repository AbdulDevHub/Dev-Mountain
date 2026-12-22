import type { JSX } from "react"
import styles from "./styles.module.css"

/**
 * Small diagrams for resource pages, drawn with HTML so they follow the theme and stay readable
 * on phones and to screen readers. Import in any .md page:
 *   import { Flow, Bars } from "@site/src/components/Diagrams"
 */

type Step = { title: string; value?: string; note?: string }

/** Steps joined by arrows. `loop` adds a return line from the last step back to the first. */
export function Flow({
  steps,
  caption,
  loop,
}: {
  steps: Step[]
  caption: string
  loop?: string
}): JSX.Element {
  return (
    <figure className={styles.figure}>
      <ol className={styles.flow}>
        {steps.map((step) => (
          <li key={step.title} className={styles.step}>
            {step.value && <span className={styles.value}>{step.value}</span>}
            <span className={styles.stepTitle}>{step.title}</span>
            {step.note && <span className={styles.note}>{step.note}</span>}
          </li>
        ))}
      </ol>
      {loop && (
        <p className={styles.loop}>
          <span>{loop}</span>
        </p>
      )}
      <figcaption className={styles.caption}>{caption}</figcaption>
    </figure>
  )
}

type Bar = { label: string; value: number; display: string }

/** Horizontal bars drawn to scale, for comparing two or more amounts of the same thing. */
export function Bars({ bars, caption }: { bars: Bar[]; caption: string }): JSX.Element {
  const max = Math.max(...bars.map((bar) => bar.value))
  return (
    <figure className={styles.figure}>
      <ul className={styles.bars}>
        {bars.map((bar) => (
          <li key={bar.label} className={styles.bar}>
            <span className={styles.barLabel}>{bar.label}</span>
            <span className={styles.track} aria-hidden="true">
              <span className={styles.fill} style={{ width: `${(bar.value / max) * 100}%` }} />
            </span>
            <span className={styles.barValue}>{bar.display}</span>
          </li>
        ))}
      </ul>
      <figcaption className={styles.caption}>{caption}</figcaption>
    </figure>
  )
}
