import { useState, type JSX } from "react"
import StepPlayer from "../StepPlayer"
import { algos, type AlgoFrame } from "./algos"
import styles from "./styles.module.css"

function Boxes({ frame }: { frame: AlgoFrame }): JSX.Element {
  return (
    <div>
      <p className={styles.goal}>{frame.goal}</p>
      <div className={styles.boxes}>
        {frame.cells.map((cell, i) => {
          const state = frame.active.includes(i)
            ? styles.active
            : frame.settled.includes(i)
              ? styles.settled
              : frame.resting.includes(i)
                ? styles.resting
                : ""
          return (
            <span key={i} className={styles.column}>
              <span className={`${styles.box} ${state}`}>{cell}</span>
              <span className={styles.label}>{frame.labels[i]}</span>
            </span>
          )
        })}
      </div>
    </div>
  )
}

/** Step through a list algorithm, or a recursive call, with its code beside it. */
export default function AlgoPlayer({ algo }: { algo: keyof typeof algos }): JSX.Element {
  const { title, language, code, examples } = algos[algo]
  const [example, setExample] = useState(0)
  return (
    <StepPlayer
      title={title}
      code={code}
      language={language}
      frames={examples[example]}
      draw={(frame) => <Boxes frame={frame} />}
      extraControl={
        examples.length > 1 && (
          <button type="button" onClick={() => setExample((example + 1) % examples.length)}>
            Another Example
          </button>
        )
      }
    />
  )
}
