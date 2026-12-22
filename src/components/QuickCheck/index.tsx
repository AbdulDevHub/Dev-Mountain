import type { JSX } from "react"
import styles from "./styles.module.css"

/**
 * Questions to answer from memory. Each answer stays hidden until its question is opened.
 *   <QuickCheck questions={[{ ask: "Why?", answer: "Because." }]} />
 */
export default function QuickCheck({
  questions,
}: {
  questions: { ask: string; answer: string }[]
}): JSX.Element {
  return (
    <div className={styles.check}>
      {questions.map(({ ask, answer }) => (
        <details key={ask} className={styles.item}>
          <summary>
            <span className={styles.ask}>{ask}</span>
            <span className={styles.hint} aria-hidden="true" />
          </summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  )
}
