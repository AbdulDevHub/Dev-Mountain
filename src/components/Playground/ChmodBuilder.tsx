import { useState, type JSX } from "react"
import CodeBlock from "@theme/CodeBlock"
import { letters } from "./chmod"
import styles from "./styles.module.css"

const people = ["You (Owner)", "Your Group", "Everyone Else"]
const actions = [
  { name: "Read", worth: 4 },
  { name: "Write", worth: 2 },
  { name: "Run", worth: 1 },
]
const common = [
  { mode: "644", use: "A Normal File" },
  { mode: "755", use: "A Script" },
  { mode: "600", use: "A Secret" },
]

function note(mode: string): string {
  const [owner, group, others] = [...mode].map(Number)
  if (others & 2) return "Careful: anyone on this computer can change it."
  if (!(owner & 4)) return "Even you can't read it. Probably not what you want."
  if (mode === "600") return "Only you can read or change it. Right for an SSH key."
  if (mode === "644") return "Everyone can read it, and only you can change it. Right for most files."
  if (mode === "755") return "Everyone can run it, and only you can change it. Right for scripts and folders."
  if (!group && !others) return "Only you can use it."
  return owner & 1 ? "You can run it like a program." : "You can't run it like a program."
}

/** Tick who can do what and see the chmod number. */
export default function ChmodBuilder(): JSX.Element {
  const [mode, setMode] = useState("644")
  const flip = (person: number, worth: number): void =>
    setMode([...mode].map((digit, i) => (i === person ? Number(digit) ^ worth : digit)).join(""))

  return (
    <section className={styles.panel} aria-label="Who Can Do What?">
      <div className={styles.chips}>
        {common.map(({ mode: preset, use }) => (
          <button key={preset} type="button" aria-pressed={mode === preset} onClick={() => setMode(preset)}>
            {use}
          </button>
        ))}
      </div>
      {people.map((person, i) => (
        <fieldset key={person} className={styles.group}>
          <legend className={styles.question}>
            {person}: {mode[i]}
          </legend>
          <div className={styles.flags}>
            {actions.map(({ name, worth }) => (
              <label key={name}>
                <input
                  type="checkbox"
                  checked={(Number(mode[i]) & worth) > 0}
                  onChange={() => flip(i, worth)}
                />
                {name} ({worth})
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <CodeBlock language="bash">{`chmod ${mode} file      # ls -l shows ${letters(mode)}`}</CodeBlock>
      <p className={styles.verdict} aria-live="polite">
        {note(mode)}
      </p>
    </section>
  )
}
