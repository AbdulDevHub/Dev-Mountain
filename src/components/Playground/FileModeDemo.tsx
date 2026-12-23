import { useState, type JSX } from "react"
import CodeBlock from "@theme/CodeBlock"
import { meaning, modeText, switches } from "./fileMode"
import styles from "./styles.module.css"

const examples = [
  { label: "A Normal File", folder: false, on: [true, false, false, false] },
  { label: "Downloads", folder: true, on: [false, true, false, false] },
  { label: "A Hidden File", folder: false, on: [true, false, true, false] },
]

/** Flip Windows file switches and see PowerShell's Mode column. */
export default function FileModeDemo(): JSX.Element {
  const [folder, setFolder] = useState(false)
  const [on, setOn] = useState([true, false, false, false])
  const mode = modeText(folder, on)

  return (
    <section className={styles.panel} aria-label="Read the Mode Column">
      <div className={styles.chips}>
        {examples.map((example) => (
          <button
            key={example.label}
            type="button"
            aria-pressed={modeText(example.folder, example.on) === mode}
            onClick={() => {
              setFolder(example.folder)
              setOn(example.on)
            }}
          >
            {example.label}
          </button>
        ))}
      </div>
      <div className={styles.flags}>
        <label>
          <input type="checkbox" checked={folder} onChange={() => setFolder(!folder)} />
          Folder (d)
        </label>
        {switches.map(({ name, letter }, i) => (
          <label key={name}>
            <input
              type="checkbox"
              checked={on[i]}
              onChange={() => setOn(on.map((value, j) => (j === i ? !value : value)))}
            />
            {name} ({letter})
          </label>
        ))}
      </div>
      <CodeBlock language="text">{`Mode    Name\n----    ----\n${mode}   ${folder ? "my-folder" : "my-file.txt"}`}</CodeBlock>
      <p className={styles.verdict} aria-live="polite">
        {meaning(folder, on)}
      </p>
    </section>
  )
}
