import { useState, type JSX } from "react"
import CodeBlock from "@theme/CodeBlock"
import { positions, startTimes, type Position } from "./ease"
import styles from "./styles.module.css"

const meaning: Record<Position, string> = {
  "": "The subtitle waits for the title to finish. This is what happens if you write nothing.",
  "-=0.3": "The subtitle starts 0.3 seconds before the end, so the two overlap. Usually looks best.",
  "<": "The subtitle starts at the same moment as the title.",
  "+=0.2": "There's a 0.2 second pause before the subtitle.",
}

const total = 1.8

/** Three animations in a row. Change where the second one starts and watch the plan move. */
export default function TimelineDemo(): JSX.Element {
  const [position, setPosition] = useState<Position>("")
  const starts = startTimes(position)
  return (
    <section className={styles.panel} aria-label="When Does Each One Start?">
      <div className={styles.chips}>
        {positions.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === position}
            onClick={() => setPosition(option)}
          >
            {option ? `"${option}"` : "Nothing"}
          </button>
        ))}
      </div>
      <div>
        {["title", "subtitle", "button"].map((name, i) => (
          <div key={name} className={styles.lane}>
            <span>{name}</span>
            <div className={styles.laneTrack}>
              <span
                className={i === 1 ? styles.laneOn : styles.laneBar}
                style={{ left: `${(starts[i] / total) * 100}%`, width: `${(0.5 / total) * 100}%` }}
              >
                {starts[i].toFixed(1)}s
              </span>
            </div>
          </div>
        ))}
      </div>
      <p className={styles.verdict} aria-live="polite">
        {meaning[position]}
      </p>
      <CodeBlock language="js">
        {`tl.to(".title", { opacity: 1 })
  .to(".subtitle", { opacity: 1 }${position && `, "${position}"`})
  .to(".button", { opacity: 1 });`}
      </CodeBlock>
    </section>
  )
}
