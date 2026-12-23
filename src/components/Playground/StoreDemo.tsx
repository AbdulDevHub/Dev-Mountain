import { useEffect, useRef, useState, type JSX } from "react"
import CodeBlock from "@theme/CodeBlock"
import styles from "./styles.module.css"

type Action = { type: string; payload?: number }
type Entry = { action: Action; value: number }

function reducer(value: number, action: Action): number {
  if (action.type === "counter/increment") return value + 1
  if (action.type === "counter/addBy") return value + (action.payload ?? 0)
  return 0
}

const first: Entry = { action: { type: "@@INIT" }, value: 0 }

const show = ({ type, payload }: Action): string =>
  payload === undefined ? `{ type: "${type}" }` : `{ type: "${type}", payload: ${payload} }`

/** A tiny store: send actions, read the log, and jump back to any moment. */
export default function StoreDemo(): JSX.Element {
  const [log, setLog] = useState([first])
  const [at, setAt] = useState(0)

  const history = useRef<HTMLDivElement>(null)

  // Keep the newest entry in view inside its own box, without moving the page.
  useEffect(() => {
    if (history.current) history.current.scrollTop = history.current.scrollHeight
  }, [log])

  // Sending an action after jumping back drops everything that came later.
  const dispatch = (action: Action): void => {
    const past = log.slice(0, at + 1)
    setLog([...past, { action, value: reducer(log[at].value, action) }])
    setAt(at + 1)
  }

  return (
    <section className={styles.panel} aria-label="A tiny store">
      <div className={styles.chips}>
        <button type="button" onClick={() => dispatch({ type: "counter/increment" })}>
          dispatch(increment())
        </button>
        <button type="button" onClick={() => dispatch({ type: "counter/addBy", payload: 5 })}>
          dispatch(addBy(5))
        </button>
        <button type="button" onClick={() => dispatch({ type: "counter/reset" })}>
          dispatch(reset())
        </button>
      </div>
      <div aria-live="polite">
        <CodeBlock language="js">{`action: ${show(log[at].action)}\nstate:  { counter: { value: ${log[at].value} } }`}</CodeBlock>
      </div>
      <div>
        <p className={styles.question}>History: Pick One to Go Back to It</p>
        <div ref={history} className={`${styles.chips} ${styles.history}`}>
          {log.map(({ action, value }, i) => (
            <button key={i} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>
              {i}. {action.type.replace("counter/", "")}: {value}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
