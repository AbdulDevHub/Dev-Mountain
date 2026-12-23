import { useState, type JSX } from "react"
import CodeBlock from "@theme/CodeBlock"
import { bash, files, lines, pipe, powershell } from "./pipes"
import styles from "./styles.module.css"

function bashNote(on: boolean[]): string {
  const [sorted, counted, ranked, first] = on
  if (counted && !sorted) return "The counts are wrong. uniq only merges repeats that touch, so sort first."
  if (on.every(Boolean)) return "The most visited page, from four tiny commands."
  if (first && !ranked) return "head takes whatever happens to be on top."
  if (counted) return "Now you can see how often each page was visited."
  if (ranked) return "Reordered, but there are no numbers to sort by yet. Add uniq -c first."
  if (sorted) return "The same names now sit together."
  return "The raw list, one visit per line."
}

function powershellNote(on: boolean[]): string {
  const [big, sorted, first] = on
  if (on.every(Boolean)) return "The two biggest files. Every step could still use Length, because it's a real number."
  if (first && !sorted) return "These are the first two by name, not the biggest. Sort first."
  if (sorted) return "Sorted by the real number, not by how it's written."
  if (big) return "Only files over 1 MB are left."
  return "Every file, as things with a Name and a Length (its size in bytes)."
}

/** Switch commands in a pipeline on and off and watch the output change. */
export default function PipeDemo({ shell }: { shell: "bash" | "powershell" }): JSX.Element {
  const isBash = shell === "bash"
  const stages: { code: string; job: string }[] = isBash ? bash : powershell
  const [on, setOn] = useState(stages.map(() => false))
  const start = isBash ? "cat visits.txt" : "Get-ChildItem"
  const code = [start, ...stages.filter((_, i) => on[i]).map((stage) => stage.code)].join(" |\n  ")

  return (
    <section className={styles.panel} aria-label="Build a Pipeline">
      <p className={styles.question}>Add Commands After {start}</p>
      <div className={styles.chips}>
        {stages.map((stage, i) => (
          <button
            key={stage.code}
            type="button"
            aria-pressed={on[i]}
            onClick={() => setOn(on.map((value, at) => (at === i ? !value : value)))}
          >
            {stage.code}
          </button>
        ))}
      </div>
      <ul className={styles.jobs}>
        {stages.map((stage) => (
          <li key={stage.code}>
            <code>{stage.code}</code> {stage.job}
          </li>
        ))}
      </ul>
      <CodeBlock language={shell}>{code}</CodeBlock>
      {isBash ? (
        <pre className={`${styles.output} ${styles.tall}`}>{pipe(lines, bash, on).join("\n")}</pre>
      ) : (
        <div className={styles.tallTable}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Length</th>
              </tr>
            </thead>
            <tbody>
              {pipe(files, powershell, on).map(({ Name, Length }) => (
                <tr key={Name}>
                  <td>{Name}</td>
                  <td>{Length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className={styles.verdict} aria-live="polite">
        {isBash ? bashNote(on) : powershellNote(on)}
      </p>
    </section>
  )
}
