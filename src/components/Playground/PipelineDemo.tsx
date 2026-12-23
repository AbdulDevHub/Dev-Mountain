import { useState, type JSX } from "react"
import styles from "./styles.module.css"

const stages = ["Install", "Test", "Build", "Deploy"]

/** Choose a branch and a test result, and see which Jenkins stages run. */
export default function PipelineDemo(): JSX.Element {
  const [main, setMain] = useState(true)
  const [pass, setPass] = useState(true)

  const state = (stage: string): string => {
    if (stage === "Install") return "passed"
    if (stage === "Test") return pass ? "passed" : "failed"
    if (!pass) return "skipped, because Test failed"
    return stage === "Deploy" && !main ? "skipped, because this isn't main" : "passed"
  }
  const look = (result: string): string =>
    result === "passed" ? styles.block : result === "failed" ? styles.blockStop : styles.blockOff

  const after = [
    { name: "post: success", runs: pass, job: "Keeps the built files" },
    { name: "post: failure", runs: !pass, job: "Tells you it broke" },
    { name: "post: cleanup", runs: true, job: "Always tidies up, last of all" },
  ]
  const verdict = !pass
    ? "The build is red. Nothing was built or deployed."
    : main
      ? "The build is green, and the new version is live."
      : "The build is green, but nothing went live. Merge it into main for that."

  return (
    <section className={styles.panel} aria-label="Run a Pipeline">
      <div className={styles.flags}>
        <label>
          <input type="checkbox" checked={main} onChange={() => setMain(!main)} />
          This Is the Main Branch
        </label>
        <label>
          <input type="checkbox" checked={pass} onChange={() => setPass(!pass)} />
          The Tests Pass
        </label>
      </div>
      <ol className={styles.trip}>
        {stages.map((stage) => (
          <li key={stage} className={look(state(stage))}>
            <span>{stage}</span>
            <span className={styles.tripNote}>{state(stage)}</span>
          </li>
        ))}
        {after.map(({ name, runs, job }) => (
          <li key={name} className={runs ? styles.block : styles.blockOff}>
            <span>{name}</span>
            <span className={styles.tripNote}>{runs ? job : "not needed"}</span>
          </li>
        ))}
      </ol>
      <p className={styles.verdict} aria-live="polite">
        {verdict}
      </p>
    </section>
  )
}
