import { useMemo, useState, type JSX } from "react"
import StepPlayer from "../StepPlayer"
import { sorts, type SortFrame } from "./sorts"
import styles from "./styles.module.css"

const start = [5, 2, 9, 1, 7, 4]

/** Six different numbers from 1 to 9, so each bar can be followed as it moves. */
function newNumbers(): number[] {
  const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9]
  return start.map(() => pool.splice(Math.floor(Math.random() * pool.length), 1)[0])
}

function SortBars({ frame }: { frame: SortFrame }): JSX.Element {
  // Fixed DOM order by value, so a bar slides to its new spot instead of being redrawn there.
  const values = [...frame.items].sort((a, b) => a - b)
  return (
    <div className={styles.bars} role="img" aria-label={`List: ${frame.items.join(", ")}`}>
      {values.map((value) => {
        const at = frame.items.indexOf(value)
        const state = frame.active.includes(at)
          ? styles.active
          : frame.settled.includes(at)
            ? styles.settled
            : frame.resting.includes(at)
              ? styles.resting
              : ""
        return (
          <span
            key={value}
            className={`${styles.bar} ${state}`}
            style={{
              width: `${100 / values.length}%`,
              transform: `translateX(${at * 100}%)`,
            }}
          >
            <span className={styles.fill} style={{ height: `${value * 11}%` }}>
              {value}
            </span>
          </span>
        )
      })}
    </div>
  )
}

/** Step through a sort one move at a time, with its code beside it. */
export default function SortPlayer({ sort }: { sort: keyof typeof sorts }): JSX.Element {
  const { title, code, settledMeans, frames: makeFrames } = sorts[sort]
  const [items, setItems] = useState(start)
  const frames = useMemo(() => makeFrames(items), [items, makeFrames])
  return (
    <StepPlayer
      title={title}
      code={code}
      language="python"
      frames={frames}
      draw={(frame) => <SortBars frame={frame} />}
      legend={
        <>
          <span className={`${styles.swatch} ${styles.active}`} /> being handled{" "}
          <span className={`${styles.swatch} ${styles.settled}`} /> {settledMeans}
        </>
      }
      extraControl={
        <button type="button" onClick={() => setItems(newNumbers())}>
          New Numbers
        </button>
      }
    />
  )
}
