import { useState, type JSX } from "react"
import CodeBlock from "@theme/CodeBlock"
import styles from "./styles.module.css"

const actions = [
  { name: "Shut Down", code: "shutdown /s", timed: true },
  { name: "Restart", code: "shutdown /r", timed: true },
  { name: "Hibernate", code: "shutdown /h", timed: false },
  { name: "Sleep", code: "rundll32.exe powrprof.dll,SetSuspendState 0,1,0", timed: false },
  { name: "Lock", code: "rundll32.exe user32.dll,LockWorkStation", timed: false },
]

const waits = [
  { name: "Now", seconds: 0 },
  { name: "In 30 Minutes", seconds: 1800 },
  { name: "In 1 Hour", seconds: 3600 },
  { name: "In 2 Hours", seconds: 7200 },
]

/** Pick what the computer should do and when, and get the command. It only shows text. */
export default function PowerCommand(): JSX.Element {
  const [action, setAction] = useState(0)
  const [wait, setWait] = useState(2)
  const { code, timed, name } = actions[action]
  const { seconds } = waits[wait]

  let command = code
  let result = "It happens straight away, so save your work first."
  if (timed) {
    command = `${code} /t ${seconds}`
    if (seconds) result = "To cancel, run shutdown /a. When time is up, apps are closed without asking, so save first."
  } else if (seconds) {
    command = `timeout /t ${seconds} /nobreak && ${code}`
    result = "Keep the window open: it's doing the waiting. To cancel, press Ctrl+C."
  } else if (name === "Lock") result = "Nothing is closed. You just need your password to get back in."
  if (name === "Sleep") result += " If hibernation is on, this may hibernate instead."

  const choices = (
    label: string,
    names: string[],
    picked: number,
    pick: (i: number) => void
  ): JSX.Element => (
    <fieldset className={styles.group}>
      <legend className={styles.question}>{label}</legend>
      <div className={styles.chips}>
        {names.map((text, i) => (
          <button key={text} type="button" aria-pressed={i === picked} onClick={() => pick(i)}>
            {text}
          </button>
        ))}
      </div>
    </fieldset>
  )

  return (
    <section className={styles.panel} aria-label="Get the Command">
      {choices("What?", actions.map((item) => item.name), action, setAction)}
      {choices("When?", waits.map((item) => item.name), wait, setWait)}
      <CodeBlock language="batch">{command}</CodeBlock>
      <p className={styles.verdict} aria-live="polite">
        {result}
      </p>
    </section>
  )
}
