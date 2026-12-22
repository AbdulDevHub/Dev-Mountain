import type { JSX } from "react"
import styles from "./styles.module.css"

/**
 * Small diagrams for resource pages, drawn with HTML so they follow the theme and stay readable
 * on phones and to screen readers. Import in any .md page:
 *   import { Flow, Bars, Choose, Tiers, Compare, WordMap } from "@site/src/components/Diagrams"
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

/** "Which one do I pick?" rows: a situation on the left, the answer on the right. */
export function Choose({
  rows,
  caption,
}: {
  rows: { when: string; pick: string; why?: string }[]
  caption: string
}): JSX.Element {
  return (
    <figure className={styles.figure}>
      <ul className={styles.choose}>
        {rows.map((row) => (
          <li key={row.when} className={styles.choice}>
            <span>{row.when}</span>
            <span className={styles.pick}>
              <span className={styles.stepTitle}>{row.pick}</span>
              {row.why && <span className={styles.note}>{row.why}</span>}
            </span>
          </li>
        ))}
      </ul>
      <figcaption className={styles.caption}>{caption}</figcaption>
    </figure>
  )
}

type Level = "good" | "ok" | "warn" | "bad"

/** Neighbouring ranges from good to bad. The title carries the verdict, so colour is never alone. */
export function Tiers({
  tiers,
  caption,
}: {
  tiers: { range: string; title: string; note?: string; level: Level }[]
  caption: string
}): JSX.Element {
  return (
    <figure className={styles.figure}>
      <ol className={styles.tiers}>
        {tiers.map((tier) => (
          <li key={tier.range} className={`${styles.tier} ${styles[tier.level]}`}>
            <span className={styles.value}>{tier.range}</span>
            <span className={styles.stepTitle}>{tier.title}</span>
            {tier.note && <span className={styles.note}>{tier.note}</span>}
          </li>
        ))}
      </ol>
      <figcaption className={styles.caption}>{caption}</figcaption>
    </figure>
  )
}

/** Two or more versions side by side, such as a weak prompt and a better one. */
export function Compare({
  items,
  caption,
}: {
  items: { title: string; text: string; note?: string; level: Level }[]
  caption: string
}): JSX.Element {
  return (
    <figure className={styles.figure}>
      <ul className={styles.compare}>
        {items.map((item) => (
          <li key={item.title} className={`${styles.tier} ${styles[item.level]}`}>
            <span className={styles.stepTitle}>{item.title}</span>
            <span className={styles.sample}>{item.text}</span>
            {item.note && <span className={styles.note}>{item.note}</span>}
          </li>
        ))}
      </ul>
      <figcaption className={styles.caption}>{caption}</figcaption>
    </figure>
  )
}

/** Words placed on a 420 x 220 map, to show that similar meanings sit close together. */
export function WordMap({
  groups,
  caption,
}: {
  groups: { cx: number; cy: number; words: string[] }[]
  caption: string
}): JSX.Element {
  return (
    <figure className={styles.figure}>
      <svg
        className={styles.map}
        viewBox="0 0 420 220"
        role="img"
        aria-label={groups.map((group) => group.words.join(", ")).join(" | ")}
      >
        {groups.map((group) => (
          <g key={group.words[0]}>
            <ellipse cx={group.cx} cy={group.cy} rx="88" ry={16 + group.words.length * 14} />
            {group.words.map((word, i) => (
              <text
                key={word}
                x={group.cx}
                y={group.cy + 5 + (i - (group.words.length - 1) / 2) * 23}
                textAnchor="middle"
              >
                {word}
              </text>
            ))}
          </g>
        ))}
      </svg>
      <figcaption className={styles.caption}>{caption}</figcaption>
    </figure>
  )
}
