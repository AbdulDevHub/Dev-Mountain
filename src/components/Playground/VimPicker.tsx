import { useState, type JSX } from "react"
import { cursor, line, press, targets, verbs, type Verb } from "./vimEdits"
import styles from "./styles.module.css"

const results: Record<Verb, string> = {
  d: "The marked part is gone. Press p to paste it somewhere else.",
  c: "The marked part is gone, and you can type the new text straight away.",
  y: "Nothing changes on screen. The marked part is copied, ready to paste with p.",
}

/** Pick a verb and a target, and see what the Vim keys do to a line. */
export default function VimPicker(): JSX.Element {
  const [verb, setVerb] = useState<Verb>("d")
  const [pick, setPick] = useState(1)
  const { keys, from, to, after } = press(verb, targets[pick])
  const removedLine = verb === "d" && targets[pick].key === "line"

  return (
    <section className={styles.panel} aria-label="Build a Vim Edit">
      <fieldset className={styles.group}>
        <legend className={styles.question}>Do What?</legend>
        <div className={styles.chips}>
          {verbs.map(({ key, name }) => (
            <button key={key} type="button" aria-pressed={verb === key} onClick={() => setVerb(key)}>
              {name}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className={styles.group}>
        <legend className={styles.question}>To What?</legend>
        <div className={styles.chips}>
          {targets.map(({ key, name }, i) => (
            <button key={key} type="button" aria-pressed={pick === i} onClick={() => setPick(i)}>
              {name}
            </button>
          ))}
        </div>
      </fieldset>
      <div aria-live="polite">
        <p>
          Press <kbd>{keys}</kbd> with the cursor on the &quot;{line[cursor]}&quot; of &quot;big&quot;:
        </p>
        <pre className={styles.output}>
          {line.slice(0, from)}
          <mark>{line.slice(from, to)}</mark>
          {line.slice(to)}
        </pre>
        <p>You get:</p>
        <pre className={styles.output}>{after || (removedLine ? "(the line is gone)" : "(an empty line)")}</pre>
        <p className={styles.verdict}>{results[verb]}</p>
      </div>
    </section>
  )
}
